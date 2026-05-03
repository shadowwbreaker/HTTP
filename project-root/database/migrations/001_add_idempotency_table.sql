-- Add generation_idempotency table for idempotency key tracking
CREATE TABLE IF NOT EXISTS generation_idempotency (
    id SERIAL PRIMARY KEY,
    idempotency_key VARCHAR(255) NOT NULL UNIQUE,
    user_id INTEGER NOT NULL,
    generation_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 hours')
);

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_idempotency_key ON generation_idempotency(idempotency_key);
CREATE INDEX IF NOT EXISTS idx_idempotency_user ON generation_idempotency(user_id);

-- Add foreign key constraint
ALTER TABLE generation_idempotency
ADD CONSTRAINT fk_generation_idempotency_user
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Add generation_pipelines table for pipeline status tracking
CREATE TABLE IF NOT EXISTS generation_pipelines (
    id VARCHAR(255) PRIMARY KEY,
    user_id INTEGER NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    current_step VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    failed_at TIMESTAMP WITH TIME ZONE
);

-- Add foreign key constraint
ALTER TABLE generation_pipelines
ADD CONSTRAINT fk_generation_pipelines_user
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Add index for pipeline lookups
CREATE INDEX IF NOT EXISTS idx_pipeline_user ON generation_pipelines(user_id);
CREATE INDEX IF NOT EXISTS idx_pipeline_status ON generation_pipelines(status);