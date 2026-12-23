import { getDb, logActivity, nowIso, slugify } from './db';

const INTEGER_FIELDS = new Set(['sort_order', 'featured', 'published', 'is_public', 'is_default', 'download_enabled', 'verify_public', 'allow_download']);
const BOOLEAN_FIELDS = new Set(['published', 'featured', 'is_public', 'is_default', 'download_enabled', 'verify_public', 'allow_download']);
const JSON_FIELDS = new Set(['bullets', 'features', 'gallery', 'documents', 'contributions']);
const MEDIA_FIELDS = new Set(['certificate_media_id', 'logo_media_id', 'photo_media_id', 'credential_media_id', 'portrait_media_id', 'cover_media_id', 'pdf_media_id', 'file_id', 'private_file_id', 'media_id', 'video_media_id']);
const MAX_TEXT = 60000;

export async function readJson(request) {
  try {
    const data = await request.json();
    return data && typeof data === 'object' ? data : {};
  } catch {
    return {};
  }
}

export function cleanText(value, max = MAX_TEXT) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\u0000/g, '').slice(0, max);
}

export function prepareFields(body, fields) {
  const data = {};
  for (const field of fields) {
    if (!Object.prototype.hasOwnProperty.call(body, field)) continue;
    const raw = body[field];
    if (JSON_FIELDS.has(field)) {
      let value = raw;
      if (!Array.isArray(value)) value = [];
      if (field === 'bullets' || field === 'features' || field === 'contributions') {
        value = value.map((item) => cleanText(item, 1000)).filter(Boolean);
      }
      if (field === 'gallery') {
        value = value.map((item) => cleanText(item, 80)).filter(Boolean);
      }
      if (field === 'documents') {
        value = value
          .filter((item) => item && item.mediaId)
          .map((item) => ({ mediaId: cleanText(item.mediaId, 80), title: cleanText(item.title, 200) || 'Supporting document' }));
      }
      data[field] = JSON.stringify(value);
      continue;
    }
    if (INTEGER_FIELDS.has(field)) {
      if (BOOLEAN_FIELDS.has(field)) data[field] = raw ? 1 : 0;
      else data[field] = Number.isFinite(Number(raw)) ? Math.trunc(Number(raw)) : 0;
      continue;
    }
    if (MEDIA_FIELDS.has(field)) {
      data[field] = raw ? cleanText(raw, 80) : null;
      continue;
    }
    data[field] = cleanText(raw, field === 'description' || field === 'summary' || field === 'ambition' || field === 'intro' || field === 'contribution' || field === 'content_html' || field === 'message' || field === 'editorial_notes' ? MAX_TEXT : 2000);
  }
  return data;
}

export async function insertRecord(table, data) {
  const db = await getDb();
  const now = nowIso();
  const row = { ...data, created_at: now, updated_at: now };
  const keys = Object.keys(row).filter((key) => row[key] !== undefined);
  const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`;
  const info = await db.prepare(sql).run(...keys.map((key) => row[key]));
  return Number(info.lastInsertRowid);
}

export async function updateRecord(table, id, data, touching = []) {
  const db = await getDb();
  const keys = Object.keys(data).filter((key) => data[key] !== undefined);
  const sets = keys.map((key) => `${key} = ?`);
  const values = keys.map((key) => data[key]);
  sets.push('updated_at = ?');
  values.push(nowIso());
  for (const extra of touching) {
    sets.push(`${extra} = ?`);
    values.push(nowIso());
  }
  values.push(id);
  return await db.prepare(`UPDATE ${table} SET ${sets.join(', ')} WHERE id = ?`).run(...values);
}

export async function uniqueSlug(table, desired, excludeId = null) {
  const db = await getDb();
  let base = slugify(desired) || 'item';
  let candidate = base;
  let n = 2;
  while (true) {
    const row = excludeId
      ? await db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`).get(candidate, excludeId)
      : await db.prepare(`SELECT id FROM ${table} WHERE slug = ?`).get(candidate);
    if (!row) return candidate;
    candidate = `${base}-${n++}`;
  }
}

export function log() {
  return logActivity;
}

export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function badRequest(message) {
  return Response.json({ error: message }, { status: 400 });
}

export function notFound(message = 'Not found.') {
  return Response.json({ error: message }, { status: 404 });
}

export function serverError(error) {
  console.error(error);
  const status = error && error.status ? error.status : 500;
  return Response.json({ error: error?.status ? error.message : 'Something went wrong. Try again.' }, { status });
}
