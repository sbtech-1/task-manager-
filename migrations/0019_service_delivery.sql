CREATE TABLE crm_service_project_team (
  project_id TEXT NOT NULL REFERENCES crm_service_projects(id),
  employee_id TEXT NOT NULL REFERENCES crm_employees(id),
  added_by TEXT NOT NULL REFERENCES crm_employees(id),
  added_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (project_id, employee_id)
);
CREATE INDEX crm_service_project_team_employee ON crm_service_project_team(employee_id, project_id);

UPDATE crm_roles SET permissions = (
  SELECT json_group_array(value) FROM (
    SELECT value FROM json_each(crm_roles.permissions)
    UNION SELECT 'Projects:Create'
    UNION SELECT 'Projects:Edit'
    UNION SELECT 'Tasks:Edit'
  )
) WHERE lower(name) = 'service manager';
