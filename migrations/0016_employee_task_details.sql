ALTER TABLE crm_service_tasks ADD COLUMN description TEXT NOT NULL DEFAULT '';
ALTER TABLE crm_service_tasks ADD COLUMN notes TEXT NOT NULL DEFAULT '';
ALTER TABLE crm_service_tasks ADD COLUMN priority TEXT NOT NULL DEFAULT 'Medium'
  CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent'));
ALTER TABLE crm_service_tasks ADD COLUMN due_time TEXT NOT NULL DEFAULT '';
ALTER TABLE crm_service_tasks ADD COLUMN drive_url TEXT NOT NULL DEFAULT '';

CREATE UNIQUE INDEX crm_task_deadline_once ON crm_task_inbox(recipient_id, task_id, event)
WHERE event IN ('Deadline approaching', 'Task overdue');

CREATE TRIGGER crm_task_reassigned AFTER UPDATE OF assignee_id ON crm_service_tasks
WHEN NEW.assignee_id <> OLD.assignee_id
BEGIN
  INSERT INTO crm_task_inbox(recipient_id, task_id, event)
  VALUES (NEW.assignee_id, NEW.id, 'Reassigned');
END;
