CREATE TABLE crm_task_discussion (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES crm_service_tasks(id),
  author_id TEXT NOT NULL REFERENCES crm_employees(id),
  parent_id TEXT REFERENCES crm_task_discussion(id),
  body TEXT NOT NULL,
  drive_url TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX crm_task_discussion_task_time ON crm_task_discussion(task_id, created_at);

CREATE TABLE crm_task_inbox (
  id INTEGER PRIMARY KEY,
  recipient_id TEXT NOT NULL REFERENCES crm_employees(id),
  task_id TEXT NOT NULL REFERENCES crm_service_tasks(id),
  event TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  read_at TEXT
);
CREATE INDEX crm_task_inbox_recipient ON crm_task_inbox(recipient_id, read_at, id);

CREATE TRIGGER crm_task_assigned AFTER INSERT ON crm_service_tasks
BEGIN
  INSERT INTO crm_task_inbox(recipient_id, task_id, event) VALUES (NEW.assignee_id, NEW.id, 'Assigned');
END;

CREATE TRIGGER crm_task_progress AFTER UPDATE OF status ON crm_service_tasks
WHEN NEW.status <> OLD.status
BEGIN
  INSERT INTO crm_task_inbox(recipient_id, task_id, event)
  SELECT NEW.assignee_id, NEW.id, 'Status updated'
  UNION SELECT NEW.created_by, NEW.id, 'Status updated';
END;

CREATE TRIGGER crm_task_discussion_activity AFTER INSERT ON crm_task_discussion
BEGIN
  INSERT INTO crm_task_inbox(recipient_id, task_id, event)
  SELECT assignee_id, id, 'Comment added' FROM crm_service_tasks WHERE id = NEW.task_id AND assignee_id <> NEW.author_id
  UNION SELECT created_by, id, 'Comment added' FROM crm_service_tasks WHERE id = NEW.task_id AND created_by <> NEW.author_id;
END;
