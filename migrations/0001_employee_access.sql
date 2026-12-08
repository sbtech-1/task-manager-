CREATE TABLE crm_roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  permissions TEXT NOT NULL CHECK (json_valid(permissions))
);

CREATE TABLE crm_employees (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role_id TEXT NOT NULL REFERENCES crm_roles(id),
  status TEXT NOT NULL CHECK (status IN ('Active', 'Inactive', 'Invited')),
  locked INTEGER NOT NULL DEFAULT 0 CHECK (locked IN (0, 1)),
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL
);

CREATE TABLE crm_sessions (
  token_hash TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL REFERENCES crm_employees(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

CREATE INDEX crm_sessions_expiry ON crm_sessions(expires_at);
