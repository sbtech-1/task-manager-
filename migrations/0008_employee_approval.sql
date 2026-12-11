ALTER TABLE crm_employees ADD COLUMN setup_approved_by TEXT REFERENCES crm_employees(id);
ALTER TABLE crm_employees ADD COLUMN setup_requested_by TEXT REFERENCES crm_employees(id);

UPDATE crm_roles
SET permissions = json_insert(permissions, '$[#]', 'Employees:Create')
WHERE id = 'Manager'
  AND NOT EXISTS (SELECT 1 FROM json_each(permissions) WHERE value = 'Employees:Create');

UPDATE crm_roles
SET permissions = json_insert(permissions, '$[#]', 'Employees:View')
WHERE id = 'Manager'
  AND NOT EXISTS (SELECT 1 FROM json_each(permissions) WHERE value = 'Employees:View');
