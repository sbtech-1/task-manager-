ALTER TABLE crm_employees ADD COLUMN password_change_required INTEGER NOT NULL DEFAULT 0
  CHECK (password_change_required IN (0, 1));
ALTER TABLE crm_employees ADD COLUMN temporary_password_expires_at INTEGER;
