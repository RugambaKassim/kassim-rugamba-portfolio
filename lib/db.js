import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { seedContent } from './seed';
import { ensureEssaysImported } from './essay-import';

const globalForDb = globalThis;

export const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

let envCache = null;
let envPromise = null;
export async function getCloudflareEnv() {
  if (envCache) return envCache;
  if (envPromise) return envPromise;
  envPromise = (async () => {
    try {
      const mod = await import('@opennextjs/cloudflare');
      const ctx = await mod.getCloudflareContext({ async: true });
      envCache = ctx?.env || null;
      return envCache;
    } catch {
      envCache = null;
      return null;
    }
  })();
  return envPromise;
}

const SCHEMA = `CREATE TABLE IF NOT EXISTS admin_users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, name TEXT NOT NULL DEFAULT 'Kassim Rugamba', created_at TEXT NOT NULL, last_login TEXT);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE, expires_at TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, filename TEXT NOT NULL, original_name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL, storage_key TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS profile (id INTEGER PRIMARY KEY CHECK (id = 1), name TEXT NOT NULL, headline TEXT NOT NULL, intro TEXT NOT NULL, bio1 TEXT NOT NULL DEFAULT '', bio2 TEXT NOT NULL DEFAULT '', bio3 TEXT NOT NULL DEFAULT '', bio4 TEXT NOT NULL DEFAULT '', bio5 TEXT NOT NULL DEFAULT '', ambition TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', linkedin TEXT NOT NULL DEFAULT '', researchgate TEXT NOT NULL DEFAULT '', portrait_media_id TEXT, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS education (id INTEGER PRIMARY KEY AUTOINCREMENT, institution TEXT NOT NULL, degree TEXT NOT NULL DEFAULT '', period TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', bullets TEXT NOT NULL DEFAULT '[]', sort_order INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS experience (id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT NOT NULL, organization TEXT NOT NULL DEFAULT '', period TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '', bullets TEXT NOT NULL DEFAULT '[]', certificate_media_id TEXT, sort_order INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS projects (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, role TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT '', program TEXT NOT NULL DEFAULT '', stage TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', features TEXT NOT NULL DEFAULT '[]', contribution TEXT NOT NULL DEFAULT '', cover_art TEXT NOT NULL DEFAULT '', cover_media_id TEXT, gallery TEXT NOT NULL DEFAULT '[]', documents TEXT NOT NULL DEFAULT '[]', video_url TEXT NOT NULL DEFAULT '', video_media_id TEXT, live_url TEXT NOT NULL DEFAULT '', featured INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'published', sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS research (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, role TEXT NOT NULL DEFAULT '', organization TEXT NOT NULL DEFAULT '', year TEXT NOT NULL DEFAULT '', type TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '', contributions TEXT NOT NULL DEFAULT '[]', external_url TEXT NOT NULL DEFAULT '', pdf_media_id TEXT, featured INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'published', sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS books (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, subtitle TEXT NOT NULL DEFAULT '', author TEXT NOT NULL DEFAULT 'Kassim Rugamba', description TEXT NOT NULL DEFAULT '', cover_color TEXT NOT NULL DEFAULT '#762B3B', accent_color TEXT NOT NULL DEFAULT '#D8B36A', motif TEXT NOT NULL DEFAULT 'baobab', editorial_notes TEXT NOT NULL DEFAULT '', cover_media_id TEXT, file_media_id TEXT, status TEXT NOT NULL DEFAULT 'draft', allow_download INTEGER NOT NULL DEFAULT 0, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS book_pages (id INTEGER PRIMARY KEY AUTOINCREMENT, book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE, page_number INTEGER NOT NULL, content_html TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS certificates (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, institution TEXT NOT NULL DEFAULT '', awarded_date TEXT NOT NULL DEFAULT '', credential_id TEXT NOT NULL DEFAULT '', verify_url TEXT NOT NULL DEFAULT '', verify_public INTEGER NOT NULL DEFAULT 0, category TEXT NOT NULL DEFAULT '', file_id TEXT, private_file_id TEXT, download_enabled INTEGER NOT NULL DEFAULT 1, is_public INTEGER NOT NULL DEFAULT 0, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS leadership (id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT NOT NULL, organization TEXT NOT NULL DEFAULT '', period TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', bullets TEXT NOT NULL DEFAULT '[]', logo_media_id TEXT, photo_media_id TEXT, credential_media_id TEXT, sort_order INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS awards (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS skills (id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT NOT NULL, skills TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS languages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, level TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS gallery (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL DEFAULT '', caption TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT '', media_type TEXT NOT NULL DEFAULT 'image', date_taken TEXT NOT NULL DEFAULT '', media_id TEXT, focal_point TEXT NOT NULL DEFAULT '50% 50%', sort_order INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS documents (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, cv_type TEXT NOT NULL DEFAULT 'General', media_id TEXT, is_public INTEGER NOT NULL DEFAULT 1, is_default INTEGER NOT NULL DEFAULT 0, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, organization TEXT NOT NULL DEFAULT '', subject_category TEXT NOT NULL DEFAULT 'General inquiry', subject TEXT NOT NULL, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', ip_hash TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS activity_log (id INTEGER PRIMARY KEY AUTOINCREMENT, action TEXT NOT NULL, entity TEXT NOT NULL, entity_id TEXT NOT NULL DEFAULT '', detail TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status, sort_order);
CREATE INDEX IF NOT EXISTS idx_research_status ON research(status, sort_order);
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status, sort_order);
CREATE INDEX IF NOT EXISTS idx_pages_book ON book_pages(book_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_gallery_pub ON gallery(published, sort_order);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at);`;

export function nowIso() { return new Date().toISOString(); }

function createNodeDb(raw) {
  return {
    kind: 'node',
    async exec(sql) { raw.exec(sql); },
    prepare(sql) {
      const stmt = raw.prepare(sql);
      return {
        get: (...params) => Promise.resolve(params.length ? stmt.get(...params) : stmt.get()),
        all: (...params) => Promise.resolve(params.length ? stmt.all(...params) : stmt.all()),
        run: (...params) => {
          const info = params.length ? stmt.run(...params) : stmt.run();
          return Promise.resolve({ changes: info.changes, lastInsertRowid: info.lastInsertRowid });
        },
      };
    },
    async transaction(fn) {
      const tx = raw.transaction(() => {});
      try {
        await this.exec('BEGIN');
      } catch {}
      try {
        const r = await fn(this);
        try { await this.exec('COMMIT'); } catch {}
        return r;
      } catch (e) {
        try { await this.exec('ROLLBACK'); } catch {}
        throw e;
      }
    },
  };
}

function createD1Db(d1) {
  return {
    kind: 'd1',
    async exec(sql) { await d1.exec(sql); },
    prepare(sql) {
      return {
        get: async (...params) => {
          const stmt = params.length ? d1.prepare(sql).bind(...params) : d1.prepare(sql);
          const r = await stmt.first();
          return r == null ? undefined : r;
        },
        all: async (...params) => {
          const stmt = params.length ? d1.prepare(sql).bind(...params) : d1.prepare(sql);
          const res = await stmt.all();
          return res?.results || [];
        },
        run: async (...params) => {
          const stmt = params.length ? d1.prepare(sql).bind(...params) : d1.prepare(sql);
          const res = await stmt.run();
          return { changes: res?.meta?.changes ?? 0, lastInsertRowid: res?.meta?.last_row_id };
        },
      };
    },
    async transaction(fn) {
      try { await this.exec('BEGIN'); } catch {}
      try {
        const r = await fn(this);
        try { await this.exec('COMMIT'); } catch {}
        return r;
      } catch (e) {
        try { await this.exec('ROLLBACK'); } catch {}
        throw e;
      }
    },
  };
}

async function openDatabase() {
  const env = await getCloudflareEnv();
  const d1 = env?.DB;
  let db;
  if (d1) {
    db = createD1Db(d1);
  } else {
    const Database = (await import('better-sqlite3')).default;
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    const raw = new Database(path.join(DATA_DIR, 'portfolio.db'));
    try { raw.pragma('journal_mode = WAL'); } catch {}
    try { raw.pragma('foreign_keys = ON'); } catch {}
    db = createNodeDb(raw);
  }
  await db.exec(SCHEMA);
  const seeded = await db.prepare("SELECT value FROM settings WHERE key = 'content_seeded'").get();
  if (!seeded) {
    await db.transaction(async () => {
      await seedContent(db);
      await db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('content_seeded', '1')").run();
    });
  }
  const adminCount = (await db.prepare('SELECT COUNT(*) AS count FROM admin_users').get()).count;
  if (adminCount === 0) {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (email && password && password.length >= 10) {
      await db.prepare('INSERT INTO admin_users (email, password_hash, name, created_at) VALUES (?, ?, ?, ?)').run(email.trim().toLowerCase(), bcrypt.hashSync(password, 12), 'Kassim Rugamba', nowIso());
    }
  }
  const bookColumns = await db.prepare('PRAGMA table_info(books)').all();
  if (!Array.isArray(bookColumns) || !bookColumns.some((c) => c && c.name === 'editorial_notes')) {
    try { await db.exec("ALTER TABLE books ADD COLUMN editorial_notes TEXT NOT NULL DEFAULT ''"); } catch {}
  }
  await ensureEssaysImported(db, UPLOADS_DIR);
  return db;
}

export function getDb() {
  if (!globalForDb.__krDbPromise) {
    globalForDb.__krDbPromise = openDatabase();
  }
  return globalForDb.__krDbPromise;
}

export async function logActivity(action, entity, entityId = '', detail = '') {
  try {
    const db = await getDb();
    await db.prepare('INSERT INTO activity_log (action, entity, entity_id, detail, created_at) VALUES (?, ?, ?, ?, ?)').run(action, entity, String(entityId ?? ''), detail, nowIso());
  } catch {}
}

export async function getSetting(key, fallback = '') {
  const db = await getDb();
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : fallback;
}

export async function setSetting(key, value) {
  const db = await getDb();
  await db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, String(value ?? ''));
}

export async function getSettings() {
  const db = await getDb();
  const rows = await db.prepare('SELECT key, value FROM settings').all();
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export function parseJson(value, fallback = []) {
  if (Array.isArray(value)) return value;
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function slugify(value) {
  return String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

export function placeholders(count) {
  return Array.from({ length: count }, () => '?').join(', ');
}
