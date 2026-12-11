ALTER TABLE crm_sessions ADD COLUMN authenticator_fingerprint TEXT;
ALTER TABLE crm_authenticator_counters ADD COLUMN authenticator_fingerprint TEXT;
