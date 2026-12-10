import 'server-only';

import {createHash, randomBytes} from 'node:crypto';
import {openDatabase, transaction} from '@/server/db/sqlite';

type AdminIdentity = {id: string; email: string};

const sessionDuration = 12 * 60 * 60;
const loginWindow = 15 * 60;
const nowInSeconds = () => Math.floor(Date.now() / 1000);
const digest = (value: string) => createHash('sha256').update(value).digest('hex');

export function reserveLoginAttempt(email: string) {
  const db = openDatabase();
  if (!db) return false;

  try {
    return transaction(db, () => {
      const now = nowInSeconds();
      const buckets = [
        {id: 'global', limit: 120},
        {id: 'email:' + digest(email), limit: 8}
      ];
      db.prepare('DELETE FROM admin_login_limits WHERE expires_at <= ?').run(now);
      const read = db.prepare('SELECT attempts FROM admin_login_limits WHERE bucket = ?');
      if (buckets.some(({id, limit}) => Number(read.get(id)?.attempts ?? 0) >= limit)) return false;

      const record = db.prepare(`
        INSERT INTO admin_login_limits (bucket, attempts, expires_at) VALUES (?, 1, ?)
        ON CONFLICT(bucket) DO UPDATE SET attempts = attempts + 1
      `);
      for (const {id} of buckets) record.run(id, now + loginWindow);
      return true;
    });
  } finally {
    db.close();
  }
}

export function getAdminCredentials(email: string) {
  const db = openDatabase({readOnly: true});
  if (!db) return undefined;
  try {
    return db.prepare('SELECT id, password_hash FROM admin_users WHERE email = ? AND disabled_at IS NULL').get(email) as
      {id: string; password_hash: string} | undefined;
  } finally {
    db.close();
  }
}

export function createAdminSession(adminId: string, passwordHash: string) {
  const db = openDatabase();
  if (!db) return null;

  try {
    return transaction(db, () => {
      const now = nowInSeconds();
      db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(now);

      const token = randomBytes(32).toString('base64url');
      const expiresAt = now + sessionDuration;
      const result = db.prepare(`
        INSERT INTO admin_sessions (token_hash, admin_id, expires_at)
        SELECT ?, id, ? FROM admin_users WHERE id = ? AND password_hash = ? AND disabled_at IS NULL
      `).run(digest(token), expiresAt, adminId, passwordHash);

      return result.changes ? {token, expiresAt} : null;
    });
  } finally {
    db.close();
  }
}

export function findAdminSession(token: string | undefined): AdminIdentity | null {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const db = openDatabase({readOnly: true});
  if (!db) return null;

  try {
    const user = db.prepare(`
      SELECT u.id, u.email FROM admin_sessions s
      JOIN admin_users u ON u.id = s.admin_id
      WHERE s.token_hash = ? AND s.expires_at > ? AND u.disabled_at IS NULL
    `).get(digest(token), nowInSeconds()) as AdminIdentity | undefined;
    return user ?? null;
  } finally {
    db.close();
  }
}

export function revokeAdminSession(token: string | undefined) {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return;
  const db = openDatabase();
  if (!db) return;

  try {
    db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(digest(token));
  } finally {
    db.close();
  }
}
