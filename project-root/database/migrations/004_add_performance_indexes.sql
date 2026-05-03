-- Add performance indexes and foreign keys for production load handling

-- 1. Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- 2. Projects table indexes
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at);
CREATE INDEX IF NOT EXISTS idx_projects_name ON projects(name);

-- 3. References table indexes
CREATE INDEX IF NOT EXISTS idx_references_user_id ON references(user_id);
CREATE INDEX IF NOT EXISTS idx_references_project_id ON references(project_id);
CREATE INDEX IF NOT EXISTS idx_references_type ON references(type);
CREATE INDEX IF NOT EXISTS idx_references_created_at ON references(created_at);

-- 4. Generations table indexes
CREATE INDEX IF NOT EXISTS idx_generations_user_id ON generations(user_id);
CREATE INDEX IF NOT EXISTS idx_generations_project_id ON generations(project_id);
CREATE INDEX IF NOT EXISTS idx_generations_reference_id ON generations(reference_id);
CREATE INDEX IF NOT EXISTS idx_generations_status ON generations(status);
CREATE INDEX IF NOT EXISTS idx_generations_created_at ON generations(created_at);
CREATE INDEX IF NOT EXISTS idx_generations_type ON generations(type);

-- 5. Billing table indexes
CREATE INDEX IF NOT EXISTS idx_billing_user_id ON billing(user_id);
CREATE INDEX IF NOT EXISTS idx_billing_plan ON billing(plan);
CREATE INDEX IF NOT EXISTS idx_billing_active ON billing(active);

-- 6. Add missing foreign key constraints (if not already present)
ALTER TABLE projects
ADD CONSTRAINT IF NOT EXISTS fk_projects_user_id
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE references
ADD CONSTRAINT IF NOT EXISTS fk_references_user_id
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE references
ADD CONSTRAINT IF NOT EXISTS fk_references_project_id
FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE;

ALTER TABLE generations
ADD CONSTRAINT IF NOT EXISTS fk_generations_project_id
FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE;

ALTER TABLE generations
ADD CONSTRAINT IF NOT EXISTS fk_generations_user_id
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE generations
ADD CONSTRAINT IF NOT EXISTS fk_generations_reference_id
FOREIGN KEY (reference_id) REFERENCES references(id) ON DELETE SET NULL;

ALTER TABLE billing
ADD CONSTRAINT IF NOT EXISTS fk_billing_user_id
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- 7. Add composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_generations_user_status ON generations(user_id, status);
CREATE INDEX IF NOT EXISTS idx_references_user_type ON references(user_id, type);
CREATE INDEX IF NOT EXISTS idx_projects_user_created ON projects(user_id, created_at);

-- 8. Analyze tables to update statistics
ANALYZE users;
ANALYZE projects;
ANALYZE references;
ANALYZE generations;
ANALYZE billing;