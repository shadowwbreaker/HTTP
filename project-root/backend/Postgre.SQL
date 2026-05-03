CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL,
    expires_at TIMESTAMP NOT NULL
);

CREATE INDEX idx_refresh_token_hash
ON refresh_tokens(token_hash);
CREATE TABLE ai_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_hash TEXT UNIQUE NOT NULL,
    cache_type TEXT NOT NULL,
    request_payload JSONB NOT NULL,
    response JSONB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_cache_hash
ON ai_cache(request_hash);

CREATE INDEX idx_ai_cache_type
ON ai_cache(cache_type);

CREATE TABLE user_generation_usage (
  user_id UUID PRIMARY KEY,
  used_generations INTEGER DEFAULT 0,
  generation_limit INTEGER NOT NULL
);

CREATE TABLE generation_locks (
  generation_id TEXT PRIMARY KEY,
  user_id UUID NOT NULL,
  status TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL,
  completed_at TIMESTAMP
);

CREATE TABLE site_builds (

id SERIAL PRIMARY KEY,

project_id UUID NOT NULL,

version SERIAL,

build_hash TEXT,

path TEXT,

created_at TIMESTAMP DEFAULT NOW()

);