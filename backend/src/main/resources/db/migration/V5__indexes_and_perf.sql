-- Index on users.deleted — used by every active-user query
CREATE INDEX IF NOT EXISTS idx_users_deleted ON users(deleted);

-- Composite index for the common "active users, newest first" query pattern
CREATE INDEX IF NOT EXISTS idx_users_deleted_created ON users(deleted, created_at DESC);

-- Composite index for name/email search on active users
CREATE INDEX IF NOT EXISTS idx_users_name_lower ON users(lower(name));
CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users(lower(email));

-- audit_log: composite for entity lookups (entity_name + entity_id together)
CREATE INDEX IF NOT EXISTS idx_audit_log_entity ON audit_log(entity_name, entity_id);
