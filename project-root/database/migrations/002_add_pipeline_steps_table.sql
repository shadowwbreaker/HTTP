-- Add pipeline_steps table for tracking individual step status
CREATE TABLE IF NOT EXISTS pipeline_steps (
    id SERIAL PRIMARY KEY,
    pipeline_id VARCHAR(255) NOT NULL,
    step_name VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    result JSONB,
    error TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Add foreign key constraint
ALTER TABLE pipeline_steps
ADD CONSTRAINT fk_pipeline_steps_pipeline
FOREIGN KEY (pipeline_id) REFERENCES generation_pipelines(id) ON DELETE CASCADE;

-- Add index for step lookups
CREATE INDEX IF NOT EXISTS idx_pipeline_steps_pipeline ON pipeline_steps(pipeline_id);
CREATE INDEX IF NOT EXISTS idx_pipeline_steps_status ON pipeline_steps(status);
CREATE INDEX IF NOT EXISTS idx_pipeline_steps_name ON pipeline_steps(step_name);

-- Add temp_data column to generation_pipelines table for storing temporary data
ALTER TABLE generation_pipelines
ADD COLUMN IF NOT EXISTS temp_data JSONB DEFAULT NULL;