-- CareerFlow D1 Schema (mirrored from shibin-job-agent-db for local dev)

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS application_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  match_id INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  details_json TEXT DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  action TEXT NOT NULL,
  object_type TEXT DEFAULT '',
  object_id TEXT DEFAULT '',
  ip_hash TEXT DEFAULT '',
  metadata_json TEXT DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_rate_limits (
  key TEXT PRIMARY KEY,
  attempts INTEGER DEFAULT 0,
  window_start INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  purpose TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  created_at TEXT NOT NULL,
  email TEXT,
  google_id TEXT,
  email_verified INTEGER DEFAULT 0,
  display_name TEXT,
  role_label TEXT,
  is_admin INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS avatars (
  slug TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  b64 TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_stats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  jobs_found INTEGER DEFAULT 0,
  jobs_scored INTEGER DEFAULT 0,
  jobs_applied INTEGER DEFAULT 0,
  avg_score REAL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_hash TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT,
  platform TEXT NOT NULL,
  job_url TEXT,
  description TEXT,
  salary TEXT,
  date_posted TEXT,
  date_found TEXT NOT NULL,
  ai_score REAL DEFAULT 0,
  ai_summary TEXT,
  cover_letter TEXT,
  status TEXT DEFAULT 'found',
  date_applied TEXT,
  notes TEXT,
  follow_up_at TEXT,
  hr_email TEXT,
  subject_hint TEXT,
  scam_flag INTEGER DEFAULT 0,
  scam_reason TEXT,
  is_active INTEGER DEFAULT 1,
  expires_at TEXT,
  submitted_by INTEGER,
  source_type TEXT DEFAULT 'feed'
);

CREATE TABLE IF NOT EXISTS approval_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id INTEGER NOT NULL,
  requested_at TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS profiles (
  user_id INTEGER PRIMARY KEY,
  display_name TEXT DEFAULT '',
  headline TEXT DEFAULT '',
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  location TEXT DEFAULT '',
  linkedin TEXT DEFAULT '',
  current_role TEXT DEFAULT '',
  current_company TEXT DEFAULT '',
  roles_json TEXT DEFAULT '[]',
  places_json TEXT DEFAULT '[]',
  skills_json TEXT DEFAULT '[]',
  education_json TEXT DEFAULT '[]',
  experience_years REAL DEFAULT 0,
  work_mode TEXT DEFAULT 'any',
  min_score INTEGER DEFAULT 70,
  auto_apply INTEGER DEFAULT 0,
  onboarding_done INTEGER DEFAULT 0,
  updated_at TEXT NOT NULL,
  avatar TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS resumes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  version_label TEXT NOT NULL,
  filename TEXT DEFAULT '',
  size_kb REAL DEFAULT 0,
  mime_type TEXT DEFAULT 'text/plain',
  extracted_text TEXT DEFAULT '',
  extracted_json TEXT DEFAULT '{}',
  is_active INTEGER DEFAULT 1,
  created_at TEXT NOT NULL,
  target_role TEXT DEFAULT '',
  ats_score INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES auth_users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_connections (
  user_id INTEGER PRIMARY KEY,
  telegram_chat_id TEXT,
  telegram_username TEXT,
  telegram_link_code TEXT,
  telegram_code_expires INTEGER,
  telegram_min_score INTEGER DEFAULT 75,
  telegram_digest TEXT DEFAULT 'instant',
  gmail_email TEXT,
  gmail_refresh_enc TEXT,
  gmail_daily_limit INTEGER DEFAULT 15,
  gmail_connected_at TEXT,
  gcal_connected_at TEXT,
  gcal_refresh_enc TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_emails (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  job_id INTEGER,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  resume_id INTEGER,
  status TEXT DEFAULT 'draft',
  provider TEXT DEFAULT 'mailto',
  gmail_message_id TEXT,
  error_text TEXT,
  created_at TEXT NOT NULL,
  sent_at TEXT
);

CREATE TABLE IF NOT EXISTS user_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  job_id INTEGER,
  title TEXT NOT NULL,
  company TEXT DEFAULT '',
  event_type TEXT DEFAULT 'interview',
  round_label TEXT DEFAULT '',
  starts_at TEXT NOT NULL,
  ends_at TEXT,
  meeting_link TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  remind_1d INTEGER DEFAULT 1,
  remind_1h INTEGER DEFAULT 1,
  reminded_1d_at TEXT,
  reminded_1h_at TEXT,
  color_tone TEXT DEFAULT 'lavender',
  status TEXT DEFAULT 'confirmed',
  gcal_event_id TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_matches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  job_id INTEGER NOT NULL,
  score REAL DEFAULT 0,
  skills_score REAL DEFAULT 0,
  exp_score REAL DEFAULT 0,
  loc_score REAL DEFAULT 0,
  missing_skills_json TEXT DEFAULT '[]',
  matched_skills_json TEXT DEFAULT '[]',
  ai_summary TEXT DEFAULT '',
  cover_letter TEXT DEFAULT '',
  status TEXT DEFAULT 'found',
  resume_id INTEGER,
  notes TEXT DEFAULT '',
  follow_up_at TEXT DEFAULT '',
  date_applied TEXT,
  date_replied TEXT,
  date_offer TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(user_id, job_id)
);

CREATE INDEX IF NOT EXISTS idx_app_ev_match ON application_events(match_id, created_at);
CREATE INDEX IF NOT EXISTS idx_aq_status ON approval_queue(status);
CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_events(user_id, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_auth_users_email ON auth_users(email) WHERE email IS NOT NULL AND email != '';
CREATE UNIQUE INDEX IF NOT EXISTS idx_auth_users_google ON auth_users(google_id) WHERE google_id IS NOT NULL AND google_id != '';
CREATE INDEX IF NOT EXISTS idx_jobs_date_found ON jobs(date_found);
CREATE INDEX IF NOT EXISTS idx_jobs_platform ON jobs(platform);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_user_emails_uid ON user_emails(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_user_events_uid ON user_events(user_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_user_matches_uid ON user_matches(user_id, status);
