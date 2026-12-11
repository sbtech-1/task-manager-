import worker from "../.open-next/worker.js";
export * from "../.open-next/worker.js";

export default {
  ...worker,
  async scheduled(_event, env) {
    await env.CRM_DB.prepare(`
      INSERT OR IGNORE INTO crm_task_inbox (recipient_id, task_id, event)
      SELECT t.assignee_id, t.id,
        CASE WHEN t.due_on < date('now', '+05:30') OR
          (t.due_on = date('now', '+05:30') AND t.due_time <> '' AND t.due_time < strftime('%H:%M','now','+05:30'))
          THEN 'Task overdue' ELSE 'Deadline approaching' END
      FROM crm_service_tasks t JOIN crm_employees e ON e.id = t.assignee_id
      JOIN crm_roles r ON r.id = e.role_id
      WHERE e.status = 'Active' AND e.locked = 0
        AND EXISTS (SELECT 1 FROM json_each(r.permissions) WHERE value = 'Tasks:View')
        AND t.status <> 'Complete' AND t.due_on <= date('now','+05:30')
    `).run();
  },
};
