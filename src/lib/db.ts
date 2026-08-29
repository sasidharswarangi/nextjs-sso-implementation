import Database from "better-sqlite3";
import crypto from "crypto";
import path from "path";
import fs from "fs";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, "app.db"));
db.pragma("busy_timeout = 5000");
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT,
    auth_provider TEXT NOT NULL DEFAULT 'local',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS saml_login_tokens (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0
  );
`);

const userColumns = db.prepare("PRAGMA table_info(users)").all() as {
  name: string;
  notnull: number;
}[];
const passwordHashColumn = userColumns.find((c) => c.name === "password_hash");
const hasAuthProviderColumn = userColumns.some((c) => c.name === "auth_provider");

if (passwordHashColumn?.notnull || !hasAuthProviderColumn) {
  db.exec(`
    ALTER TABLE users RENAME TO users_old;

    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT,
      auth_provider TEXT NOT NULL DEFAULT 'local',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    INSERT INTO users (id, name, email, password_hash, created_at)
      SELECT id, name, email, password_hash, created_at FROM users_old;

    DROP TABLE users_old;
  `);
}

export type User = {
  id: number;
  name: string;
  email: string;
  password_hash: string | null;
  auth_provider: string;
  created_at: string;
};

export function getUserByEmail(email: string): User | undefined {
  return db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email.toLowerCase().trim()) as User | undefined;
}

export function getUserById(id: number): User | undefined {
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id) as User | undefined;
}

export function createUser(name: string, email: string, passwordHash: string): User {
  db.prepare(
    "INSERT INTO users (name, email, password_hash, auth_provider) VALUES (?, ?, ?, 'local')"
  ).run(name.trim(), email.toLowerCase().trim(), passwordHash);
  return getUserByEmail(email)!;
}

export function upsertSamlUser(name: string, email: string): User {
  const normalizedEmail = email.toLowerCase().trim();
  const existing = getUserByEmail(normalizedEmail);

  if (existing) {
    db.prepare("UPDATE users SET name = ? WHERE id = ?").run(name.trim(), existing.id);
    return getUserByEmail(normalizedEmail)!;
  }

  db.prepare(
    "INSERT INTO users (name, email, password_hash, auth_provider) VALUES (?, ?, NULL, 'saml')"
  ).run(name.trim(), normalizedEmail);
  return getUserByEmail(normalizedEmail)!;
}

const SAML_TOKEN_TTL_MS = 60_000;

export function createSamlLoginToken(userId: number): string {
  db.prepare("DELETE FROM saml_login_tokens WHERE expires_at < datetime('now')").run();

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SAML_TOKEN_TTL_MS).toISOString();

  db.prepare(
    "INSERT INTO saml_login_tokens (token, user_id, expires_at) VALUES (?, ?, ?)"
  ).run(token, userId, expiresAt);

  return token;
}

export function consumeSamlLoginToken(token: string): User | undefined {
  const row = db
    .prepare(
      "SELECT * FROM saml_login_tokens WHERE token = ? AND used = 0 AND expires_at > datetime('now')"
    )
    .get(token) as { token: string; user_id: number } | undefined;

  if (!row) return undefined;

  db.prepare("UPDATE saml_login_tokens SET used = 1 WHERE token = ?").run(token);

  return getUserById(row.user_id);
}

export default db;
