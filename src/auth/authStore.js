import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/**
 * Accounts + sessions for multi-user mode.
 * Each user's library lives in its own SQLite file (see server.js), so this store
 * only knows usernames, password hashes and session tokens.
 */

export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const USERNAME_RE = /^[a-z0-9_.-]{3,32}$/;
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 200;
const SCRYPT_KEYLEN = 64;

export class AuthError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, SCRYPT_KEYLEN);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

function verifyPassword(password, stored) {
  const [scheme, saltHex, hashHex] = String(stored || '').split('$');
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

const sha256 = (value) => createHash('sha256').update(value).digest('hex');

// Used to keep login timing similar when the username does not exist.
const DUMMY_HASH = hashPassword(randomBytes(12).toString('hex'));

export function normalizeUsername(raw) {
  return String(raw || '').trim().toLowerCase();
}

export function createAuthStore(dbPath) {
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  `);

  const publicUser = (row) => (row ? { id: row.id, username: row.username, createdAt: row.created_at } : null);

  return {
    countUsers() {
      return db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
    },

    register(rawUsername, password) {
      const username = normalizeUsername(rawUsername);
      if (!USERNAME_RE.test(username)) {
        throw new AuthError(
          'INVALID_USERNAME',
          'Kullanıcı adı 3–32 karakter olmalı; yalnız harf, rakam, nokta, alt çizgi ve tire.'
        );
      }
      if (typeof password !== 'string' || password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
        throw new AuthError('WEAK_PASSWORD', `Şifre en az ${MIN_PASSWORD} karakter olmalı.`);
      }
      const exists = db.prepare('SELECT 1 FROM users WHERE username = ?').get(username);
      if (exists) {
        throw new AuthError('USERNAME_TAKEN', 'Bu kullanıcı adı alınmış.', 409);
      }
      const info = db
        .prepare('INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, ?)')
        .run(username, hashPassword(password), new Date().toISOString());
      return publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(Number(info.lastInsertRowid)));
    },

    authenticate(rawUsername, password) {
      const username = normalizeUsername(rawUsername);
      const row = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
      const ok = verifyPassword(String(password || ''), row ? row.password_hash : DUMMY_HASH);
      if (!row || !ok) {
        throw new AuthError('INVALID_CREDENTIALS', 'Kullanıcı adı ya da şifre hatalı.', 401);
      }
      return publicUser(row);
    },

    createSession(userId) {
      const token = randomBytes(32).toString('base64url');
      const now = Date.now();
      db.prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(
        sha256(token),
        userId,
        now,
        now + SESSION_TTL_MS
      );
      // Opportunistic cleanup of expired sessions.
      db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
      return { token, expiresAt: now + SESSION_TTL_MS };
    },

    getUserBySessionToken(token) {
      if (!token) return null;
      const row = db
        .prepare(
          `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
           WHERE s.token_hash = ? AND s.expires_at > ?`
        )
        .get(sha256(token), Date.now());
      return publicUser(row);
    },

    deleteSession(token) {
      if (!token) return;
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token));
    },

    close() {
      db.close();
    },
  };
}
