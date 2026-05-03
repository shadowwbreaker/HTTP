CREATE TABLE editor_states (
  project_id TEXT PRIMARY KEY,
  state JSONB,
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE project_versions (
  id SERIAL PRIMARY KEY,
  project_id TEXT,
  state JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);