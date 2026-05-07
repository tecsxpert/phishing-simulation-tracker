CREATE TABLE IF NOT EXISTS phishing_simulation (
    id BIGSERIAL PRIMARY KEY,

    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,

    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',

    risk_score INTEGER DEFAULT 0 CHECK (risk_score >= 0 AND risk_score <= 100),

    ai_description TEXT,
    ai_recommendation TEXT,
    is_ai_processed BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_email ON phishing_simulation(email);
CREATE INDEX IF NOT EXISTS idx_status ON phishing_simulation(status);
CREATE INDEX IF NOT EXISTS idx_created_at ON phishing_simulation(created_at);