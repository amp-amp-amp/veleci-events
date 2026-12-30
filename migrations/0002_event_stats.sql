-- Anonymous counts kept after applications are deleted (12 months after each event).
CREATE TABLE IF NOT EXISTS event_stats (
  event       TEXT    NOT NULL,
  invited_by  TEXT    NOT NULL,
  status      TEXT    NOT NULL,
  n           INTEGER NOT NULL,
  archived_at TEXT    NOT NULL,
  PRIMARY KEY (event, invited_by, status)
);
