ALTER TABLE crm_employees ADD COLUMN access_changed_by TEXT REFERENCES crm_employees(id);

CREATE TABLE crm_employee_access_audit (
  id INTEGER PRIMARY KEY,
  employee_id TEXT NOT NULL REFERENCES crm_employees(id),
  actor_id TEXT NOT NULL REFERENCES crm_employees(id),
  action TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX crm_employee_access_audit_employee ON crm_employee_access_audit(employee_id, id);

CREATE TRIGGER crm_employee_audit_creation AFTER INSERT ON crm_employees
WHEN NEW.access_changed_by IS NOT NULL
BEGIN
  INSERT INTO crm_employee_access_audit(employee_id, actor_id, action)
  VALUES (NEW.id, NEW.access_changed_by, 'Account prepared');
END;

CREATE TRIGGER crm_employee_audit_access AFTER UPDATE OF access_changed_by ON crm_employees
WHEN NEW.access_changed_by IS NOT NULL
BEGIN
  INSERT INTO crm_employee_access_audit(employee_id, actor_id, action)
  SELECT NEW.id, NEW.access_changed_by, 'Account activated' WHERE OLD.status <> 'Active' AND NEW.status = 'Active'
  UNION ALL SELECT NEW.id, NEW.access_changed_by, 'Account deactivated' WHERE OLD.status = 'Active' AND NEW.status <> 'Active'
  UNION ALL SELECT NEW.id, NEW.access_changed_by, 'Temporary password issued'
    WHERE NEW.password_hash <> OLD.password_hash AND NEW.password_change_required = 1;
END;
