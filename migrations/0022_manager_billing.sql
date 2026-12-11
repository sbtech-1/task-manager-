UPDATE crm_roles SET permissions = (
  SELECT json_group_array(DISTINCT atom)
  FROM json_tree(json_array(
    json(crm_roles.permissions),
    'Billing:View', 'Billing:Create', 'Billing:Edit',
    'Account Activation:View', 'Account Activation:Create', 'Account Activation:Edit'
  ))
  WHERE type = 'text'
)
WHERE id IN ('SalesManager', 'ServiceManager', 'StagingSalesManager', 'StagingServiceManager');
