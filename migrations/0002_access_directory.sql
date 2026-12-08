ALTER TABLE crm_roles ADD COLUMN description TEXT NOT NULL DEFAULT '';
ALTER TABLE crm_employees ADD COLUMN profile TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(profile));
CREATE UNIQUE INDEX crm_role_names ON crm_roles(lower(name));
CREATE UNIQUE INDEX crm_employee_emails ON crm_employees(lower(json_extract(profile, '$.email')));

ALTER TABLE crm_employees ADD COLUMN session_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE crm_sessions ADD COLUMN session_version INTEGER NOT NULL DEFAULT 0;

CREATE TABLE crm_login_limits (
  bucket TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL
);
CREATE INDEX crm_login_limits_expiry ON crm_login_limits(expires_at);
