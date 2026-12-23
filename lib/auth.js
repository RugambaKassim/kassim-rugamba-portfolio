import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { getDb, nowIso } from './db';

const COOKIE_NAME = 'kr_session';
const SESSION_DAYS = 7;

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId, secure = false) {
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const db = await getDb();
  await db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(hashToken(token), userId, expires.toISOString(), nowIso());
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    expires,
  });
}

export async function verifyCredentials(email, password) {
  if (!email || !password) return null;
  const db = await getDb();
  const user = await db.prepare('SELECT * FROM admin_users WHERE lower(email) = ?').get(String(email).trim().toLowerCase());
  if (!user) {
    bcrypt.compareSync(String(password), '$2b$12$C6UzMDM.H6dfI/f/IKcEeO7Xkq5fJ9B8p5x2XQ9x1j2J3l4m5n6o7');
    return null;
  }
  const ok = bcrypt.compareSync(String(password), user.password_hash);
  if (!ok) return null;
  await db.prepare('UPDATE admin_users SET last_login = ? WHERE id = ?').run(nowIso(), user.id);
  return { id: user.id, email: user.email, name: user.name };
}

export async function getCurrentUser() {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const db = await getDb();
  const row = await db
    .prepare(
      `SELECT u.id, u.email, u.name, s.expires_at
       FROM sessions s JOIN admin_users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(hashToken(token));
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
    return null;
  }
  return { id: row.id, email: row.email, name: row.name };
}

export async function requireOwner() {
  const user = await getCurrentUser();
  if (!user) redirect('/admin/login');
  return user;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (token) {
    const db3 = await getDb();
    await db3.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
  }
  jar.delete(COOKIE_NAME);
}

export function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const hosts = [
      request.headers.get('host'),
      ...(request.headers.get('x-forwarded-host') || '').split(',').map((value) => value.trim()),
      new URL(request.url).host,
    ].filter(Boolean);
    if (hosts.includes(originUrl.host)) return true;
    const configured = process.env.NEXT_PUBLIC_SITE_URL;
    if (configured && originUrl.origin === new URL(configured).origin) return true;
    const extraOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map((value) => value.trim()).filter(Boolean);
    if (extraOrigins.includes(originUrl.origin)) return true;
    // The hosted development preview proxies requests and changes the Host header.
    if (process.env.NODE_ENV !== 'production' && /(^|\.)(freebuff\.site|agent37\.app)$/.test(originUrl.hostname)) return true;
    return false;
  } catch {
    return false;
  }
}

export async function requireApiOwner(request, { mutation = false } = {}) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: Response.json({ error: 'Authentication required.' }, { status: 401 }) };
  }
  if (mutation && !isSameOrigin(request)) {
    return { error: Response.json({ error: 'Origin not allowed.' }, { status: 403 }) };
  }
  return { user };
}
