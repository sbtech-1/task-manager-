CREATE TABLE crm_delivery_projects (
  id TEXT PRIMARY KEY,
  activation_id TEXT NOT NULL UNIQUE REFERENCES crm_activations(id),
  created_by TEXT NOT NULL REFERENCES crm_employees(id)
);
CREATE TABLE crm_delivery_tasks (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES crm_delivery_projects(id),
  title TEXT NOT NULL,
  assignee_id TEXT NOT NULL REFERENCES crm_employees(id),
  due_on TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'To Do' CHECK (status IN ('To Do','In Progress','Review','Complete')),
  created_by TEXT NOT NULL REFERENCES crm_employees(id)
);
CREATE INDEX crm_delivery_task_assignee ON crm_delivery_tasks(assignee_id, due_on);
CREATE INDEX crm_delivery_task_project ON crm_delivery_tasks(project_id);
