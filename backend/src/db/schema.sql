-- Task 6 Capstone Demo Workspace Schema (Neon PostgreSQL)
-- Strictly separate from read-only accessibility audit records (F-001 through F-005).

CREATE TABLE IF NOT EXISTS capstone_items (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(60) NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  description VARCHAR(500) NOT NULL DEFAULT '',
  in_stock BOOLEAN NOT NULL DEFAULT TRUE,
  created_by VARCHAR(120) NOT NULL DEFAULT 'demo-reviewer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_capstone_items_category
  ON capstone_items (LOWER(category));

CREATE TABLE IF NOT EXISTS capstone_sessions (
  token VARCHAR(96) PRIMARY KEY,
  user_email VARCHAR(160) NOT NULL,
  user_name VARCHAR(100) NOT NULL,
  user_role VARCHAR(40) NOT NULL DEFAULT 'reviewer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_capstone_sessions_expires_at
  ON capstone_sessions (expires_at);
