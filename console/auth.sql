CREATE TABLE IF NOT EXISTS console_sessions (
 token_hash TEXT PRIMARY KEY,
 expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS console_sessions_expires ON console_sessions(expires_at);
CREATE TABLE IF NOT EXISTS console_login_limits (
 id TEXT PRIMARY KEY,
 attempts INTEGER NOT NULL,
 expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS console_login_limits_expires ON console_login_limits(expires_at);
