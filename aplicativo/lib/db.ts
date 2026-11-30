import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

export function initialize(db: DatabaseSync) {
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL, xp INTEGER NOT NULL DEFAULT 0,
      streak INTEGER NOT NULL DEFAULT 0, last_activity_day TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS answers (
      user_id TEXT NOT NULL REFERENCES users(id), lesson_id TEXT NOT NULL, exercise_id TEXT NOT NULL,
      solved INTEGER NOT NULL DEFAULT 0, attempts INTEGER NOT NULL DEFAULT 0,
      correct_attempts INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY(user_id, lesson_id, exercise_id)
    );
    CREATE TABLE IF NOT EXISTS completions (
      user_id TEXT NOT NULL REFERENCES users(id), lesson_id TEXT NOT NULL, xp INTEGER NOT NULL,
      day TEXT NOT NULL, completed_at TEXT NOT NULL,
      PRIMARY KEY(user_id, lesson_id)
    );
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), status TEXT NOT NULL DEFAULT 'pending',
      amount REAL NOT NULL, currency TEXT NOT NULL DEFAULT 'BRL', mode TEXT NOT NULL,
      provider_id TEXT UNIQUE, checkout_url TEXT, created_at TEXT NOT NULL, applied_at TEXT,
      premium_until TEXT
    );
    CREATE TABLE IF NOT EXISTS password_resets (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS rate_limits (
      bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS payments_user ON payments(user_id);
    CREATE INDEX IF NOT EXISTS completions_day ON completions(user_id, day);
  `);
}

let database: DatabaseSync | undefined;
export function getDatabase() {
  if (!database) {
    const path = resolve(process.env.DATABASE_PATH || "data/studygo.sqlite");
    mkdirSync(dirname(path), { recursive: true });
    database = new DatabaseSync(path);
    initialize(database);
  }
  return database;
}
