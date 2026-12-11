CREATE TABLE crm_authenticator_counters (
  employee_id TEXT PRIMARY KEY REFERENCES crm_employees(id),
  accepted_counter INTEGER NOT NULL
);

ALTER TABLE crm_sessions ADD COLUMN authenticator_verified INTEGER NOT NULL DEFAULT 0
  CHECK (authenticator_verified IN (0, 1));
