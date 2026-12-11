ALTER TABLE crm_service_tasks ADD COLUMN created_at TEXT;
ALTER TABLE crm_service_tasks ADD COLUMN updated_by TEXT REFERENCES crm_employees(id);
ALTER TABLE crm_task_inbox ADD COLUMN sender_id TEXT REFERENCES crm_employees(id);
ALTER TABLE crm_service_projects ADD COLUMN drive_url TEXT;
DROP TRIGGER crm_task_assigned;
CREATE TRIGGER crm_task_assigned AFTER INSERT ON crm_service_tasks
BEGIN
  INSERT INTO crm_task_inbox(recipient_id, task_id, event, sender_id)
  VALUES (NEW.assignee_id, NEW.id, 'Assigned', NEW.created_by);
END;
DROP TRIGGER crm_task_progress;
CREATE TRIGGER crm_task_progress AFTER UPDATE OF status ON crm_service_tasks
WHEN NEW.status <> OLD.status
BEGIN
  INSERT INTO crm_task_inbox(recipient_id, task_id, event, sender_id)
  SELECT NEW.assignee_id, NEW.id, 'Status updated', NEW.updated_by
  UNION SELECT NEW.created_by, NEW.id, 'Status updated', NEW.updated_by;
END;
DROP TRIGGER crm_task_reassigned;
CREATE TRIGGER crm_task_reassigned AFTER UPDATE OF assignee_id ON crm_service_tasks
WHEN NEW.assignee_id <> OLD.assignee_id
BEGIN
  INSERT INTO crm_task_inbox(recipient_id, task_id, event, sender_id)
  VALUES (NEW.assignee_id, NEW.id, 'Reassigned', NEW.updated_by);
END;
DROP TRIGGER crm_task_discussion_activity;
CREATE TRIGGER crm_task_discussion_activity AFTER INSERT ON crm_task_discussion
BEGIN
  INSERT INTO crm_task_inbox(recipient_id, task_id, event, sender_id)
  SELECT assignee_id, id, CASE WHEN NEW.parent_id IS NULL THEN 'Comment added' ELSE 'Reply added' END, NEW.author_id
    FROM crm_service_tasks WHERE id = NEW.task_id AND assignee_id <> NEW.author_id
  UNION SELECT created_by, id, CASE WHEN NEW.parent_id IS NULL THEN 'Comment added' ELSE 'Reply added' END, NEW.author_id
    FROM crm_service_tasks WHERE id = NEW.task_id AND created_by <> NEW.author_id;
END;
