-- Add idempotency_key column to generation_pipelines table
ALTER TABLE generation_pipelines
ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(255);

-- Add unique constraint for idempotency_key
ALTER TABLE generation_pipelines
ADD CONSTRAINT IF NOT EXISTS uk_generation_pipelines_idempotency UNIQUE (idempotency_key);

-- Add index for idempotency_key lookups
CREATE INDEX IF NOT EXISTS idx_pipeline_idempotency ON generation_pipelines(idempotency_key);

-- Update existing records to handle NULL idempotency_keys
UPDATE generation_pipelines
SET idempotency_key = NULL
WHERE idempotency_key IS NULL;