CREATE TABLE IF NOT EXISTS registrations (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  event             TEXT    NOT NULL,
  created_at        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  name              TEXT    NOT NULL,
  organisation      TEXT    NOT NULL,
  position          TEXT    NOT NULL,
  email             TEXT    NOT NULL,
  country           TEXT    NOT NULL,
  invited_by        TEXT    NOT NULL,
  invited_by_detail TEXT,
  question          TEXT,
  src               TEXT,
  consent           INTEGER NOT NULL,
  consent_text      TEXT    NOT NULL,
  status            TEXT    NOT NULL DEFAULT 'new',   -- new | approved | rejected | hold
  reviewed_by       TEXT,
  reviewed_at       TEXT,
  note              TEXT,
  ip_country        TEXT,
  ip_hash           TEXT,
  UNIQUE (event, email)
);
CREATE INDEX IF NOT EXISTS idx_reg_event ON registrations (event, created_at);
CREATE INDEX IF NOT EXISTS idx_reg_iphash ON registrations (ip_hash, created_at);
