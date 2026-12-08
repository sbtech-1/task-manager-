CREATE TABLE crm_clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE,
  owner_id TEXT NOT NULL REFERENCES crm_employees(id),
  record TEXT NOT NULL CHECK (json_valid(record)),
  created_at TEXT NOT NULL
);
CREATE INDEX crm_clients_owner ON crm_clients(owner_id, created_at);
