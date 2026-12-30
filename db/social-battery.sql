CREATE TABLE IF NOT EXISTS social_attempts (
 id TEXT PRIMARY KEY,
 token_hash TEXT NOT NULL,
 display_name TEXT NOT NULL,
 started_at INTEGER NOT NULL,
 finished_at INTEGER,
 score INTEGER,
 band TEXT,
 type TEXT,
 facets TEXT,
 consent_version TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS social_attempts_started ON social_attempts(started_at DESC);
