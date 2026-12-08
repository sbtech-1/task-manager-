CREATE TABLE crm_payments (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES crm_clients(id),
  service TEXT NOT NULL,
  amount_minor INTEGER NOT NULL CHECK (amount_minor > 0),
  paid_on TEXT NOT NULL,
  reference TEXT NOT NULL COLLATE NOCASE,
  recorded_by TEXT NOT NULL REFERENCES crm_employees(id),
  UNIQUE(client_id, service, reference)
);
CREATE INDEX crm_payments_client ON crm_payments(client_id);
CREATE TABLE crm_invoices (
  id TEXT PRIMARY KEY,
  payment_id TEXT NOT NULL UNIQUE REFERENCES crm_payments(id),
  customer_name TEXT NOT NULL,
  issued_at TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES crm_employees(id)
);
CREATE TABLE crm_activations (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES crm_clients(id),
  service TEXT NOT NULL,
  invoice_id TEXT NOT NULL REFERENCES crm_invoices(id),
  activated_at TEXT NOT NULL,
  activated_by TEXT NOT NULL REFERENCES crm_employees(id),
  UNIQUE(client_id, service)
);
