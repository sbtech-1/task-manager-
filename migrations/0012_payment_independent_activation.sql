CREATE TABLE crm_service_activations (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES crm_clients(id),
  service TEXT NOT NULL,
  invoice_id TEXT REFERENCES crm_invoices(id),
  activated_at TEXT NOT NULL,
  activated_by TEXT NOT NULL REFERENCES crm_employees(id),
  early_work_reason TEXT,
  early_work_approved_by TEXT REFERENCES crm_employees(id),
  CHECK ((early_work_reason IS NULL) = (early_work_approved_by IS NULL)),
  UNIQUE(client_id, service)
);
INSERT INTO crm_service_activations (id, client_id, service, invoice_id, activated_at, activated_by)
SELECT id, client_id, service, invoice_id, activated_at, activated_by FROM crm_activations;

CREATE TABLE crm_service_projects (
  id TEXT PRIMARY KEY,
  activation_id TEXT NOT NULL UNIQUE REFERENCES crm_service_activations(id),
  created_by TEXT NOT NULL REFERENCES crm_employees(id)
);
INSERT INTO crm_service_projects SELECT * FROM crm_delivery_projects;

CREATE TABLE crm_service_tasks (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES crm_service_projects(id),
  title TEXT NOT NULL,
  assignee_id TEXT NOT NULL REFERENCES crm_employees(id),
  due_on TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'To Do' CHECK (status IN ('To Do','In Progress','Review','Complete')),
  created_by TEXT NOT NULL REFERENCES crm_employees(id)
);
INSERT INTO crm_service_tasks SELECT * FROM crm_delivery_tasks;
CREATE INDEX crm_service_task_assignee ON crm_service_tasks(assignee_id, due_on);
CREATE INDEX crm_service_task_project ON crm_service_tasks(project_id);
