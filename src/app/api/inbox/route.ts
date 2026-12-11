import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { employeeDatabase, readEmployeeSession, sessionCookie } from "@/lib/server/employee-session";
import { hasSameOrigin } from "@/lib/server/request-origin";
import { workplaceTime } from "@/lib/delivery";

const json = (payload: unknown, status = 200) =>
  NextResponse.json(payload, { status, headers: { "Cache-Control": "no-store" } });
const selection = z.object({ id: z.number().int().positive().optional() });

async function handle(request: NextRequest) {
  const write = request.method === "POST";
  if (write && !hasSameOrigin(request)) return json({ error: "Request origin is invalid." }, 403);
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return json({ error: "Sign in to continue." }, 401);
  try {
    const db = await employeeDatabase();
    const actor = await readEmployeeSession(db, token, "Tasks:View");
    if (!actor) return json({ error: "Task notifications are unavailable." }, 403);
    if (write) {
      const input = selection.safeParse(await request.json().catch(() => null));
      if (!input.success) return json({ error: "Choose a notification." }, 400);
      const id = input.data.id ?? 0;
      await db.prepare(`
        UPDATE crm_task_inbox SET read_at = datetime('now')
        WHERE recipient_id = ? AND read_at IS NULL AND (? = 0 OR id = ?)
      `).bind(actor.id, id, id).run();
      return json({ updated: true });
    }
    const clock = workplaceTime();
    if (request.nextUrl.searchParams.get("view") !== "unread-count") {
      await db.prepare(`
        INSERT OR IGNORE INTO crm_task_inbox (recipient_id, task_id, event)
        SELECT assignee_id, id, CASE WHEN due_on < ? OR (due_on = ? AND due_time <> '' AND due_time < ?)
          THEN 'Task overdue' ELSE 'Deadline approaching' END
        FROM crm_service_tasks WHERE assignee_id = ? AND status <> 'Complete' AND due_on <= ?
      `).bind(clock.day, clock.day, clock.time, actor.id, clock.day).run();
    }
    if (request.nextUrl.searchParams.get("view") === "unread-count") {
      const total = await db.prepare(`
        SELECT COUNT(*) AS count FROM crm_task_inbox n JOIN crm_service_tasks t ON t.id = n.task_id
        WHERE n.recipient_id = ? AND n.read_at IS NULL AND (t.assignee_id = ? OR t.created_by = ?)
      `).bind(actor.id, actor.id, actor.id).first<{ count: number }>();
      return json({ count: total?.count ?? 0 });
    }
    const items = await db.prepare(`
      SELECT n.id, n.task_id AS taskId, t.title, n.event, n.created_at AS createdAt, n.read_at IS NOT NULL AS read,
        COALESCE(sender.name, CASE WHEN n.event = 'Assigned' THEN creator.name END) AS sender
      FROM crm_task_inbox n JOIN crm_service_tasks t ON t.id = n.task_id
      LEFT JOIN crm_employees sender ON sender.id = n.sender_id
      LEFT JOIN crm_employees creator ON creator.id = t.created_by
      WHERE n.recipient_id = ? AND (t.assignee_id = ? OR t.created_by = ?)
      ORDER BY n.id DESC LIMIT 100
    `).bind(actor.id, actor.id, actor.id).all();
    return json(items.results);
  } catch {
    return json({ error: "Inbox is temporarily unavailable." }, 503);
  }
}

export const GET = handle;
export const POST = handle;
