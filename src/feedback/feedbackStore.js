import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/**
 * "Öneriler ve fikirler": suggestions, ideas and bug reports from users.
 * Stored centrally (not in the per-user library files) so the admin can review them.
 */

export const FEEDBACK_KINDS = ['oneri', 'fikir', 'hata'];
export const FEEDBACK_STATUSES = ['yeni', 'inceleniyor', 'planlandi', 'yapildi', 'reddedildi'];
export const FEEDBACK_MAX_LENGTH = 2000;
export const FEEDBACK_DAILY_LIMIT = 20;

export class FeedbackError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export function createFeedbackStore(dbPath) {
  if (dbPath !== ':memory:') {
    mkdirSync(dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      username TEXT NOT NULL,
      kind TEXT NOT NULL,
      text TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'yeni',
      admin_note TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_feedback_user ON feedback(user_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback(created_at);
  `);

  const toItem = (row) => ({
    id: row.id,
    username: row.username,
    kind: row.kind,
    text: row.text,
    status: row.status,
    adminNote: row.admin_note || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });

  return {
    create({ userId = null, username = 'local', kind, text }) {
      const cleanKind = FEEDBACK_KINDS.includes(kind) ? kind : null;
      if (!cleanKind) throw new FeedbackError('INVALID_KIND', 'Tür seç: öneri, fikir ya da hata.');
      const cleanText = String(text || '').trim();
      if (cleanText.length < 3) throw new FeedbackError('TOO_SHORT', 'Biraz daha ayrıntı yaz (en az 3 karakter).');
      if (cleanText.length > FEEDBACK_MAX_LENGTH) {
        throw new FeedbackError('TOO_LONG', `En çok ${FEEDBACK_MAX_LENGTH} karakter yazabilirsin.`);
      }
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const recent = db
        .prepare('SELECT COUNT(*) AS n FROM feedback WHERE username = ? AND created_at > ?')
        .get(username, since).n;
      if (recent >= FEEDBACK_DAILY_LIMIT) {
        throw new FeedbackError('DAILY_LIMIT', 'Bugünlük gönderim sınırına ulaştın, yarın tekrar dene.', 429);
      }
      const now = new Date().toISOString();
      const info = db
        .prepare(
          `INSERT INTO feedback (user_id, username, kind, text, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, 'yeni', ?, ?)`
        )
        .run(userId, username, cleanKind, cleanText, now, now);
      return toItem(db.prepare('SELECT * FROM feedback WHERE id = ?').get(Number(info.lastInsertRowid)));
    },

    listForUser(username) {
      return db
        .prepare('SELECT * FROM feedback WHERE username = ? ORDER BY created_at DESC, id DESC')
        .all(username)
        .map(toItem);
    },

    listAll() {
      return db.prepare('SELECT * FROM feedback ORDER BY created_at DESC, id DESC').all().map(toItem);
    },

    update(id, { status, adminNote }) {
      const row = db.prepare('SELECT * FROM feedback WHERE id = ?').get(Number(id));
      if (!row) throw new FeedbackError('NOT_FOUND', 'Kayıt bulunamadı.', 404);
      const nextStatus = status === undefined ? row.status : status;
      if (!FEEDBACK_STATUSES.includes(nextStatus)) throw new FeedbackError('INVALID_STATUS', 'Geçersiz durum.');
      const nextNote = adminNote === undefined ? row.admin_note : String(adminNote).slice(0, 1000);
      db.prepare('UPDATE feedback SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?').run(
        nextStatus,
        nextNote,
        new Date().toISOString(),
        row.id
      );
      return toItem(db.prepare('SELECT * FROM feedback WHERE id = ?').get(row.id));
    },

    close() {
      db.close();
    },
  };
}
