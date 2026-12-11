ALTER TABLE crm_leads ADD COLUMN service_owner_id TEXT REFERENCES crm_employees(id);
ALTER TABLE crm_leads ADD COLUMN handed_off_at TEXT;
ALTER TABLE crm_clients ADD COLUMN sales_lead_id TEXT REFERENCES crm_leads(id);
ALTER TABLE crm_clients ADD COLUMN billing_handoff_at TEXT;
CREATE UNIQUE INDEX crm_clients_sales_lead ON crm_clients(sales_lead_id);
CREATE INDEX crm_leads_service_owner ON crm_leads(service_owner_id);
