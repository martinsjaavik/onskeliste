-- Cloudflare D1-schema for gaveliste
CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,
  person TEXT NOT NULL,
  section TEXT NOT NULL CHECK (section IN ('alltid', 'onsker', 'sparer')),
  title TEXT NOT NULL,
  url TEXT,
  price REAL,
  description TEXT,
  image_url TEXT,
  bought INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS items_person_idx ON items (person);
