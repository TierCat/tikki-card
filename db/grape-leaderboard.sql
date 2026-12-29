CREATE TABLE IF NOT EXISTS grape_attempts (
 id TEXT PRIMARY KEY,
 player_id TEXT NOT NULL,
 name TEXT NOT NULL,
 started_at INTEGER NOT NULL,
 duration_ms INTEGER,
 finished_at INTEGER
);
CREATE TABLE IF NOT EXISTS grape_best (
 player_id TEXT PRIMARY KEY,
 name TEXT NOT NULL,
 duration_ms INTEGER NOT NULL CHECK(duration_ms >= 700),
 achieved_at INTEGER NOT NULL,
 attempt_id TEXT NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS grape_best_rank ON grape_best (duration_ms, achieved_at, player_id);
CREATE INDEX IF NOT EXISTS grape_attempts_started ON grape_attempts (started_at);
