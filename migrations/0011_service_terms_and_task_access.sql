CREATE TABLE crm_service_terms (
  client_id TEXT NOT NULL REFERENCES crm_clients(id),
  service TEXT NOT NULL,
  total_minor INTEGER NOT NULL CHECK (total_minor > 0),
  due_on TEXT NOT NULL,
  early_work_reason TEXT,
  early_work_approved_by TEXT REFERENCES crm_employees(id),
  CHECK ((early_work_reason IS NULL) = (early_work_approved_by IS NULL)),
  PRIMARY KEY (client_id, service)
);

CREATE INDEX crm_payments_client_service ON crm_payments(client_id, service);

CREATE VIEW crm_service_balances AS
SELECT t.*, COALESCE(SUM(p.amount_minor), 0) AS received_minor,
  MAX(t.total_minor - COALESCE(SUM(p.amount_minor), 0), 0) AS outstanding_minor,
  CASE WHEN COALESCE(SUM(p.amount_minor), 0) >= t.total_minor THEN 'Paid'
       WHEN COUNT(p.id) > 0 THEN 'Partially paid'
       ELSE 'Unpaid' END AS payment_status
FROM crm_service_terms t
LEFT JOIN crm_payments p ON p.client_id = t.client_id AND p.service = t.service
GROUP BY t.client_id, t.service;

UPDATE crm_roles SET permissions = json_insert(permissions, '$[#]', 'Tasks:Create')
WHERE id IN ('Manager', 'User')
  AND NOT EXISTS (SELECT 1 FROM json_each(permissions) WHERE value = 'Tasks:Create');

UPDATE crm_roles SET permissions = json_insert(permissions, '$[#]', 'Tasks:Assign')
WHERE id IN ('Manager', 'User')
  AND NOT EXISTS (SELECT 1 FROM json_each(permissions) WHERE value = 'Tasks:Assign');
