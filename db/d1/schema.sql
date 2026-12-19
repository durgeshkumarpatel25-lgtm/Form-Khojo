-- Cloudflare D1 (SQLite) Schema for FormKhojo
-- Run with: wrangler d1 execute formkhojo-db --file=./db/d1/schema.sql

CREATE TABLE IF NOT EXISTS opportunities (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  canonical_key TEXT UNIQUE NOT NULL,
  recruitment_id TEXT,
  title TEXT NOT NULL,
  title_hi TEXT,
  organization TEXT NOT NULL,
  organization_hi TEXT,
  category TEXT NOT NULL,
  sector TEXT NOT NULL,
  job_type TEXT NOT NULL,
  advt_number TEXT NOT NULL,
  state TEXT NOT NULL,
  district TEXT,
  application_deadline TEXT,
  last_verified_at TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending_review',
  current_stage TEXT NOT NULL DEFAULT 'Notification Released',
  is_sample_data INTEGER NOT NULL DEFAULT 0,
  content_hash TEXT NOT NULL,
  source_id TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_opp_category_status ON opportunities(category, verification_status);
CREATE INDEX IF NOT EXISTS idx_opp_state ON opportunities(state);
CREATE INDEX IF NOT EXISTS idx_opp_deadline ON opportunities(application_deadline);
CREATE INDEX IF NOT EXISTS idx_opp_recruitment ON opportunities(recruitment_id);

CREATE TABLE IF NOT EXISTS ingestion_sources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  priority INTEGER NOT NULL,
  kind TEXT NOT NULL,
  category TEXT NOT NULL,
  endpoint_url TEXT NOT NULL,
  schedule_cron TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 0,
  permission_verified INTEGER NOT NULL DEFAULT 0,
  consecutive_failures INTEGER NOT NULL DEFAULT 0,
  last_status TEXT NOT NULL DEFAULT 'never_run',
  last_run_at TEXT,
  last_success_at TEXT,
  last_etag TEXT,
  last_modified TEXT,
  last_content_hash TEXT,
  last_error TEXT
);

CREATE TABLE IF NOT EXISTS automation_logs (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  source_name TEXT NOT NULL,
  started_at TEXT NOT NULL,
  finished_at TEXT NOT NULL,
  status TEXT NOT NULL,
  fetched_count INTEGER NOT NULL DEFAULT 0,
  new_count INTEGER NOT NULL DEFAULT 0,
  updated_count INTEGER NOT NULL DEFAULT 0,
  duplicate_count INTEGER NOT NULL DEFAULT 0,
  ai_tokens_used INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  parser_suggestion TEXT
);

CREATE TABLE IF NOT EXISTS job_locks (
  lock_key TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'citizen',
  state TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'hi',
  saved_ids_json TEXT NOT NULL DEFAULT '[]',
  tracked_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id TEXT PRIMARY KEY,
  endpoint TEXT UNIQUE NOT NULL,
  keys_json TEXT NOT NULL,
  topics_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS feedback_submissions (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  related_url TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at TEXT NOT NULL
);
