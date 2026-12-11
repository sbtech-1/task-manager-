import { NextRequest, NextResponse } from "next/server";
import { canAccessBilling, canViewWorkspaceReports } from "@/lib/access";
import type { TaskReportRow, WorkspaceReport } from "@/lib/reports";
import { employeeDatabase, readEmployeeSession, sessionCookie } from "@/lib/server/employee-session";

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, private" } });

const taskGroups = {
  Project: { id: "p.id", name: "c.name || ' · ' || a.service" },
  Client: { id: "c.id", name: "c.name" },
  Employee: { id: "e.id", name: "e.name || ' (' || e.employee_id || ')'" },
};

export async function GET(request: NextRequest) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return json({ error: "Sign in to continue." }, 401);
  try {
    const db = await employeeDatabase();
    const actor = await readEmployeeSession(db, token);
    if (!actor) return json({ error: "Sign in to continue." }, 401);
    if (!canViewWorkspaceReports(actor.role)) return json({ error: "Reports access is restricted." }, 403);

    const group = request.nextUrl.searchParams.get("group");
    const { id, name } = group === "Client" ? taskGroups.Client :
      group === "Employee" ? taskGroups.Employee : taskGroups.Project;
    const billingAllowed = canAccessBilling(actor.role.id) && actor.role.permissions.includes("Billing:View");
    const [leads, totals, tasks, billing] = await Promise.all([
      db.prepare("SELECT status, COUNT(*) AS count FROM crm_leads GROUP BY status ORDER BY status")
        .bind().all<WorkspaceReport["leads"][number]>(),
      db.prepare(`SELECT
        (SELECT COUNT(*) FROM crm_clients) AS clients,
        (SELECT COUNT(*) FROM crm_service_projects) AS projects,
        (SELECT COUNT(*) FROM crm_service_tasks) AS tasks`).bind().first<WorkspaceReport["totals"]>(),
      db.prepare(`SELECT ${id} AS id, ${name} AS name, COUNT(*) AS total,
        SUM(t.status = 'To Do') AS todo, SUM(t.status = 'In Progress') AS progress,
        SUM(t.status = 'Review') AS review, SUM(t.status = 'Complete') AS complete,
        SUM(t.status <> 'Complete' AND (
          t.due_on < date('now', '+05:30') OR (
            t.due_on = date('now', '+05:30') AND t.due_time <> ''
            AND t.due_time < strftime('%H:%M', 'now', '+05:30')
          )
        )) AS overdue
        FROM crm_service_tasks t
        JOIN crm_employees e ON e.id = t.assignee_id
        JOIN crm_service_projects p ON p.id = t.project_id
        JOIN crm_service_activations a ON a.id = p.activation_id
        JOIN crm_clients c ON c.id = a.client_id
        GROUP BY ${id} ORDER BY name, ${id}`).bind().all<TaskReportRow>(),
      billingAllowed ? db.prepare(`SELECT
        (SELECT COALESCE(SUM(amount_minor), 0) FROM crm_payments) AS received,
        (SELECT COALESCE(SUM(outstanding_minor), 0) FROM crm_service_balances) AS outstanding,
        (SELECT COALESCE(SUM(outstanding_minor), 0) FROM crm_service_balances
          WHERE due_on < date('now', '+05:30')) AS overdue,
        (SELECT COUNT(*) FROM crm_payments) AS payments,
        (SELECT COUNT(*) FROM crm_invoices) AS invoices`).bind().first<NonNullable<WorkspaceReport["billing"]>>() : null,
    ]);
    if (!totals) return json({ error: "Reports are temporarily unavailable." }, 503);
    return json({ leads: leads.results, totals, tasks: tasks.results, billing } satisfies WorkspaceReport);
  } catch {
    return json({ error: "Reports are temporarily unavailable." }, 503);
  }
}
