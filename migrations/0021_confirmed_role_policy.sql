INSERT INTO crm_roles (id, name, permissions, description)
SELECT 'SalesManager', 'Sales Manager',
  '["Dashboard:View","Leads:View","Leads:Create","Leads:Edit","Leads:Assign","Projects:View","Tasks:View","Tasks:Create","Tasks:Assign","Employees:Create"]',
  'Lead management and Sales handoffs.'
WHERE NOT EXISTS (SELECT 1 FROM crm_roles WHERE lower(name) = 'sales manager');

INSERT INTO crm_roles (id, name, permissions, description)
SELECT 'ServiceManager', 'Service Manager',
  '["Dashboard:View","Onboarding:View","Onboarding:Create","Onboarding:Edit","Projects:View","Projects:Create","Projects:Edit","Tasks:View","Tasks:Create","Tasks:Edit","Tasks:Assign","Employees:Create"]',
  'Client onboarding and project delivery.'
WHERE NOT EXISTS (SELECT 1 FROM crm_roles WHERE lower(name) = 'service manager');

UPDATE crm_roles SET permissions = (
  SELECT json_group_array(value) FROM (
    SELECT value FROM json_each(crm_roles.permissions)
    WHERE crm_roles.id = 'Admin' OR (value NOT LIKE 'Billing:%' AND value NOT LIKE 'Account Activation:%')
    UNION SELECT 'Onboarding:View'
    UNION SELECT 'Onboarding:Create'
  )
) WHERE
  NOT EXISTS (SELECT 1 FROM json_each(permissions) WHERE value = 'Onboarding:View')
  OR NOT EXISTS (SELECT 1 FROM json_each(permissions) WHERE value = 'Onboarding:Create')
  OR (id <> 'Admin' AND EXISTS (SELECT 1 FROM json_each(permissions)
    WHERE value LIKE 'Billing:%' OR value LIKE 'Account Activation:%'));

CREATE TRIGGER crm_preserve_active_admin
BEFORE UPDATE OF role_id,status,locked ON crm_employees
WHEN OLD.role_id = 'Admin' AND OLD.status = 'Active' AND OLD.locked = 0
  AND (NEW.role_id <> 'Admin' OR NEW.status <> 'Active' OR NEW.locked <> 0)
  AND NOT EXISTS (SELECT 1 FROM crm_employees WHERE id <> OLD.id AND role_id = 'Admin' AND status = 'Active' AND locked = 0)
BEGIN
  SELECT RAISE(ABORT, 'Keep at least one active administrator');
END;

CREATE TRIGGER crm_employee_audit_role
AFTER UPDATE OF role_id ON crm_employees
WHEN NEW.role_id <> OLD.role_id AND NEW.access_changed_by IS NOT NULL
BEGIN
  INSERT INTO crm_employee_access_audit(employee_id, actor_id, action)
  VALUES (NEW.id, NEW.access_changed_by, 'Role changed from ' ||
    (SELECT name FROM crm_roles WHERE id = OLD.role_id) || ' to ' ||
    (SELECT name FROM crm_roles WHERE id = NEW.role_id));
END;
