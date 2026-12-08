CREATE TABLE crm_leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  source TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('New', 'Contacted', 'Qualified', 'Won', 'Lost')),
  owner_id TEXT REFERENCES crm_employees(id),
  follow_up TEXT NOT NULL,
  note TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES crm_employees(id),
  updated_by TEXT NOT NULL REFERENCES crm_employees(id),
  updated_at TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX crm_leads_owner ON crm_leads(owner_id);
CREATE INDEX crm_leads_creator ON crm_leads(created_by);
CREATE TABLE crm_lead_activity (
  lead_id TEXT NOT NULL REFERENCES crm_leads(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  actor_id TEXT NOT NULL REFERENCES crm_employees(id),
  status TEXT NOT NULL,
  follow_up TEXT NOT NULL,
  note TEXT NOT NULL,
  recorded_at TEXT NOT NULL,
  PRIMARY KEY (lead_id, revision)
);
CREATE TRIGGER crm_leads_record_insert AFTER INSERT ON crm_leads
BEGIN
  INSERT INTO crm_lead_activity VALUES
    (NEW.id, NEW.revision, NEW.updated_by, NEW.status, NEW.follow_up, NEW.note, NEW.updated_at);
END;
CREATE TRIGGER crm_leads_record_update AFTER UPDATE ON crm_leads
BEGIN
  INSERT INTO crm_lead_activity VALUES
    (NEW.id, NEW.revision, NEW.updated_by, NEW.status, NEW.follow_up, NEW.note, NEW.updated_at);
END;
