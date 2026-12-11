import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { deliveryPriorities, deliveryStatuses, type DeliveryDirectory, type TaskComment } from "@/lib/delivery";
import { employeeDatabase, readEmployeeSession, sessionCookie } from "@/lib/server/employee-session";
import { hasSameOrigin } from "@/lib/server/request-origin";

const uuid = z.string().uuid();
const taskDriveLink = z.literal("").or(z.string().url().max(2048).refine(value => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password &&
    ["drive.google.com", "docs.google.com"].includes(url.hostname);
})).default("");
const change = z.discriminatedUnion("action", [
  z.object({ action: z.literal("project"), activationId: uuid }),
  z.object({ action: z.literal("project-link"), projectId: uuid, driveUrl: taskDriveLink }),
  z.object({ action: z.literal("team"), projectId: uuid, employeeId: uuid }),
  z.object({ action: z.literal("task"), projectId: uuid, assigneeId: uuid, title: z.string().trim().min(2).max(140), dueOn: z.string().date(),
    description: z.string().trim().max(4000).default(""), notes: z.string().trim().max(4000).default(""),
    priority: z.enum(deliveryPriorities).default("Medium"), status: z.enum(deliveryStatuses).default("To Do"),
    dueTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$|^$/).default(""), driveUrl: taskDriveLink }),
  z.object({ action: z.literal("status"), taskId: uuid, status: z.enum(deliveryStatuses), previous: z.enum(deliveryStatuses) }),
  z.object({ action: z.literal("reassign"), taskId: uuid, assigneeId: uuid }),
  z.object({ action: z.literal("comment"), taskId: uuid, body: z.string().trim().min(1).max(4000),
    parentId: uuid.or(z.literal("")).default(""),
    driveUrl: taskDriveLink }),
]);
const json = (value: unknown, status = 200) => NextResponse.json(value, { status, headers: { "Cache-Control": "no-store" } });
const forbidden = () => json({ error: "Your role does not allow this action." }, 403);
const projects = `FROM crm_service_projects p JOIN crm_service_activations a ON a.id = p.activation_id
  JOIN crm_clients c ON c.id = a.client_id`;
const scope = `(? = 1 OR c.owner_id = ? OR p.created_by = ?
  OR EXISTS (SELECT 1 FROM crm_service_tasks own WHERE own.project_id = p.id AND own.assignee_id = ?)
  OR EXISTS (SELECT 1 FROM crm_service_project_team member WHERE member.project_id = p.id AND member.employee_id = ?))`;
const noRows = { results: [] };
const taskScope = "(t.assignee_id = ? OR t.created_by = ? OR (? = 1 AND (? = 1 OR c.owner_id = ? OR p.created_by = ?)))";

async function handle(request: NextRequest) {
  const read = request.method === "GET";
  if (!read && !hasSameOrigin(request)) return forbidden();
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return json({ error: "Sign in to continue." }, 401);
  try {
    const db = await employeeDatabase();
    const actor = await readEmployeeSession(db, token);
    if (!actor) return json({ error: "Sign in to continue." }, 401);
    const can = (permission: Parameters<typeof readEmployeeSession>[2]) =>
      permission !== undefined && actor.role.permissions.includes(permission);
    const admin = Number(actor.role.id === "Admin");
    const scoped = [admin, actor.id, actor.id, actor.id, actor.id] as const;
    const taskAccess = [actor.id, actor.id, Number(can("Projects:View")), admin, actor.id, actor.id] as const;
    if (read) {
      if (!can("Projects:View") && !can("Tasks:View")) return forbidden();
      const mine = request.nextUrl.searchParams.get("view") === "mine";
      const discussion = request.nextUrl.searchParams.get("taskId");
      if (discussion !== null) {
        if (!can("Tasks:View") || !uuid.safeParse(discussion).success) return forbidden();
        const task = await db.prepare(`SELECT t.id ${projects} JOIN crm_service_tasks t ON t.project_id = p.id
          WHERE t.id = ? AND ${taskScope}`).bind(discussion, ...taskAccess).first();
        if (!task) return json({ error: "Task is unavailable." }, 404);
        if (request.nextUrl.searchParams.get("view") === "history") {
          const history = await db.prepare(`
            SELECT DISTINCT event, created_at AS createdAt FROM crm_task_inbox
            WHERE task_id = ? ORDER BY created_at DESC LIMIT 100
          `).bind(discussion).all();
          return json(history.results);
        }
        const comments = await db.prepare(`
          SELECT d.id, d.parent_id AS parentId, d.body, d.drive_url AS driveUrl, e.name AS author
          FROM crm_task_discussion d JOIN crm_employees e ON e.id = d.author_id
          WHERE d.task_id = ? ORDER BY d.created_at, d.id LIMIT 200
        `).bind(discussion).all<TaskComment>();
        return json(comments.results);
      }
      const [visibleProjects, tasks, employees, unplanned] = await Promise.all([
        can("Projects:View") ? db.prepare(`
          SELECT p.id, c.name AS clientName, a.service, json_extract(c.record, '$.bundle.endDate') AS deadline,
            CASE WHEN EXISTS (SELECT 1 FROM crm_service_tasks WHERE project_id = p.id)
              AND NOT EXISTS (SELECT 1 FROM crm_service_tasks WHERE project_id = p.id AND status <> 'Complete')
              THEN 'Complete' ELSE 'Active' END AS status, p.drive_url AS driveUrl,
            (? = 1 OR c.owner_id = ? OR p.created_by = ?) AS canManage,
            (SELECT json_group_array(json_object('id', e.id, 'name', e.name))
              FROM crm_service_project_team m JOIN crm_employees e ON e.id = m.employee_id
              WHERE m.project_id = p.id AND e.status = 'Active' AND e.locked = 0) AS team
          ${projects} WHERE ${scope}
          ORDER BY c.name, a.service
        `).bind(admin, actor.id, actor.id, ...scoped).all<Omit<DeliveryDirectory["projects"][number], "team"> & { team: string }>() : noRows,
        can("Tasks:View") ? db.prepare(`
          SELECT t.id, t.project_id AS projectId, t.title, e.name AS assigneeName, creator.name AS creatorName,
            t.due_on AS dueOn, t.due_time AS dueTime, t.status, a.service, c.name AS clientName,
            t.description, t.notes, t.priority, t.drive_url AS driveUrl, t.created_at AS createdAt,
            t.assignee_id = ? AS assignedToMe, t.created_by = ? AS createdByMe
          ${projects} JOIN crm_service_tasks t ON t.project_id = p.id
          JOIN crm_employees e ON e.id = t.assignee_id
          JOIN crm_employees creator ON creator.id = t.created_by
          WHERE ${taskScope} AND (? = 0 OR t.assignee_id = ? OR t.created_by = ?)
          ORDER BY t.due_on, t.title
        `).bind(actor.id, actor.id, ...taskAccess, Number(mine), actor.id, actor.id).all<DeliveryDirectory["tasks"][number]>() : noRows,
        can("Projects:View") && can("Tasks:Create") && can("Tasks:Assign") ? db.prepare(`
          SELECT e.id, e.name, e.employee_id AS employeeId, r.name AS role FROM crm_employees e JOIN crm_roles r ON r.id = e.role_id
          WHERE e.status = 'Active' AND e.locked = 0
            AND EXISTS (SELECT 1 FROM json_each(r.permissions) WHERE value = 'Tasks:View')
          ORDER BY e.name
        `).bind().all<DeliveryDirectory["employees"][number]>() : noRows,
        !mine && can("Projects:View") && can("Projects:Create") ? db.prepare(`
          SELECT a.id AS activationId, c.name AS clientName, a.service
          FROM crm_service_activations a JOIN crm_clients c ON c.id = a.client_id
          WHERE (? = 1 OR c.owner_id = ?)
            AND NOT EXISTS (SELECT 1 FROM crm_service_projects p WHERE p.activation_id = a.id)
          ORDER BY c.name,a.service
        `).bind(admin, actor.id).all<DeliveryDirectory["unplanned"][number]>() : noRows,
      ]);
      return json({ projects: visibleProjects.results.map(project => ({ ...project, team: JSON.parse(project.team) })),
        tasks: tasks.results, employees: employees.results, unplanned: unplanned.results });
    }
    const parsed = change.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return json({ error: "Check the task details and due date." }, 400);
    const data = parsed.data;
    if (data.action === "team") {
      if (!can("Projects:View") || !can("Projects:Edit") || !can("Tasks:Assign")) return forbidden();
      const member = await db.prepare(`
        INSERT INTO crm_service_project_team (project_id, employee_id, added_by)
        SELECT p.id, e.id, ? ${projects}
        JOIN crm_employees e ON e.id = ? JOIN crm_roles r ON r.id = e.role_id
        WHERE p.id = ? AND (? = 1 OR c.owner_id = ? OR p.created_by = ?)
          AND e.status = 'Active' AND e.locked = 0
          AND EXISTS (SELECT 1 FROM json_each(r.permissions) WHERE value = 'Projects:View')
        ON CONFLICT(project_id, employee_id) DO NOTHING RETURNING employee_id
      `).bind(actor.id, data.employeeId, data.projectId, admin, actor.id, actor.id).first();
      return member ? json(member, 201) : json({ error: "Project or eligible teammate is unavailable, or already assigned." }, 409);
    }
    if (data.action === "project-link") {
      if (!can("Projects:View") || !can("Projects:Edit")) return forbidden();
      const saved = await db.prepare(`
        UPDATE crm_service_projects SET drive_url = NULLIF(?, '') WHERE id = ? AND EXISTS (
          SELECT 1 ${projects} WHERE p.id = crm_service_projects.id AND (? = 1 OR c.owner_id = ? OR p.created_by = ?)
        ) RETURNING id
      `).bind(data.driveUrl, data.projectId, admin, actor.id, actor.id).first();
      return saved ? json(saved) : json({ error: "Project is unavailable." }, 404);
    }
    if (data.action === "project") {
      if (!can("Projects:View") || !can("Projects:Create")) return forbidden();
      const project = await db.prepare(`
        INSERT INTO crm_service_projects (id, activation_id, created_by)
        SELECT ?, a.id, ? FROM crm_service_activations a JOIN crm_clients c ON c.id = a.client_id
        WHERE a.id = ? AND (? = 1 OR c.owner_id = ?)
        ON CONFLICT(activation_id) DO UPDATE SET activation_id = excluded.activation_id RETURNING id
      `).bind(crypto.randomUUID(), actor.id, data.activationId, admin, actor.id).first();
      return project ? json(project, 201) : json({ error: "Active service not found." }, 404);
    }
    if (data.action === "task") {
      if (!can("Projects:View") || !can("Tasks:View") || !can("Tasks:Create") || !can("Tasks:Assign")) return forbidden();
      const task = await db.prepare(`
        INSERT INTO crm_service_tasks (id, project_id, title, assignee_id, due_on, created_by, description, notes, priority, due_time, status, drive_url, created_at)
        SELECT ?, p.id, ?, e.id, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now') ${projects}
        JOIN crm_employees e ON e.id = ? JOIN crm_roles r ON r.id = e.role_id
        WHERE p.id = ? AND ${scope}
          AND e.status = 'Active' AND e.locked = 0
          AND EXISTS (SELECT 1 FROM json_each(r.permissions) WHERE value = 'Tasks:View')
        RETURNING id
      `).bind(crypto.randomUUID(), data.title, data.dueOn, actor.id,
        data.description, data.notes, data.priority, data.dueTime, data.status, data.driveUrl, data.assigneeId,
        data.projectId, ...scoped).first();
      return task ? json(task, 201) : json({ error: "Project or eligible employee not found." }, 404);
    }
    if (!can("Tasks:View")) return forbidden();
    if (data.action === "reassign") {
      if (!can("Tasks:Assign") || !can("Projects:View")) return forbidden();
      const updated = await db.prepare(`
        UPDATE crm_service_tasks AS t SET assignee_id = ?, updated_by = ?
        WHERE id = ? AND EXISTS (
          SELECT 1 ${projects} WHERE p.id = t.project_id AND (? = 1 OR t.created_by = ? OR c.owner_id = ? OR p.created_by = ?)
        ) AND EXISTS (
          SELECT 1 FROM crm_employees e JOIN crm_roles r ON r.id = e.role_id WHERE e.id = ?
          AND e.status = 'Active' AND e.locked = 0
          AND EXISTS (SELECT 1 FROM json_each(r.permissions) WHERE value = 'Tasks:View')
        ) RETURNING id
      `).bind(data.assigneeId, actor.id, data.taskId, admin, actor.id, actor.id, actor.id, data.assigneeId).first();
      return updated ? json(updated) : json({ error: "Task or eligible assignee is unavailable." }, 404);
    }
    if (data.action === "comment") {
      const saved = await db.prepare(`
        INSERT INTO crm_task_discussion(id, task_id, author_id, parent_id, body, drive_url)
        SELECT ?,t.id,?,NULLIF(?, ''),?,NULLIF(?, '') ${projects}
        JOIN crm_service_tasks t ON t.project_id = p.id
        WHERE t.id = ? AND ${taskScope}
          AND (? = '' OR EXISTS (SELECT 1 FROM crm_task_discussion WHERE id = ? AND task_id = t.id))
        RETURNING id
      `).bind(crypto.randomUUID(), actor.id, data.parentId, data.body, data.driveUrl,
        data.taskId, ...taskAccess, data.parentId, data.parentId).first();
      return saved ? json(saved, 201) : json({ error: "Task or reply is unavailable." }, 404);
    }
    const updated = await db.prepare(`
      UPDATE crm_service_tasks AS t SET status = ?, updated_by = ?
      WHERE id = ? AND status = ? AND (
        assignee_id = ? OR (? = 1 AND EXISTS (
          SELECT 1 ${projects} WHERE p.id = t.project_id AND (? = 1 OR c.owner_id = ? OR p.created_by = ?)
        ))
      ) RETURNING id
    `).bind(data.status, actor.id, data.taskId, data.previous, actor.id, Number(can("Tasks:Edit")), admin, actor.id, actor.id).first();
    return updated ? json(updated) : json({ error: "Task changed or is unavailable. Refresh and try again." }, 409);
  } catch {
    return json({ error: "Projects and tasks are temporarily unavailable." }, 503);
  }
}

export const GET = handle;
export const POST = handle;
