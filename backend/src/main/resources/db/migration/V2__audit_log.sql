CREATE TABLE IF NOT EXISTS audit_log (
    id          BIGSERIAL    PRIMARY KEY,
    action      VARCHAR(50)  NOT NULL,
    entity_name VARCHAR(50)  NOT NULL,
    entity_id   BIGINT       NOT NULL,
    timestamp   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_log_entity_name ON audit_log(entity_name);
CREATE INDEX IF NOT EXISTS idx_audit_log_entity_id   ON audit_log(entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_timestamp   ON audit_log(timestamp);
