CREATE TABLE crm_password_links (
  token_hash TEXT PRIMARY KEY CHECK (length(token_hash) = 64),
  employee_id TEXT NOT NULL REFERENCES crm_employees(id) ON DELETE CASCADE,
  session_version INTEGER NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('setup', 'reset')),
  expires_at INTEGER NOT NULL
);

CREATE INDEX crm_password_links_expiry ON crm_password_links(expires_at);

CREATE TRIGGER crm_employee_id_immutable
BEFORE UPDATE OF employee_id ON crm_employees
WHEN NEW.employee_id <> OLD.employee_id
BEGIN
  SELECT RAISE(ABORT, 'Employee ID is permanent');
END;

CREATE TRIGGER crm_employee_access_changed
AFTER UPDATE OF role_id, status, locked, profile ON crm_employees
WHEN NEW.session_version = OLD.session_version AND (
  NEW.role_id <> OLD.role_id OR NEW.status <> OLD.status OR NEW.locked <> OLD.locked
  OR json_extract(NEW.profile, '$.email') IS NOT json_extract(OLD.profile, '$.email')
  OR json_extract(NEW.profile, '$.departments') IS NOT json_extract(OLD.profile, '$.departments')
)
BEGIN
  UPDATE crm_employees SET session_version = session_version + 1 WHERE id = NEW.id;
END;

CREATE TRIGGER crm_role_permissions_changed
AFTER UPDATE OF permissions ON crm_roles
WHEN NEW.permissions <> OLD.permissions
BEGIN
  UPDATE crm_employees SET session_version = session_version + 1 WHERE role_id = NEW.id;
END;
