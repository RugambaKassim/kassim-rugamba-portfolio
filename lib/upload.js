import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getDb, nowIso, UPLOADS_DIR } from './db';

const TYPES = {
  'image/jpeg': { ext: 'jpg', kind: 'image' },
  'image/png': { ext: 'png', kind: 'image' },
  'image/webp': { ext: 'webp', kind: 'image' },
  'image/gif': { ext: 'gif', kind: 'image' },
  'application/pdf': { ext: 'pdf', kind: 'document' },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { ext: 'docx', kind: 'document' },
  'text/plain': { ext: 'txt', kind: 'document' },
  'video/mp4': { ext: 'mp4', kind: 'video' },
  'video/webm': { ext: 'webm', kind: 'video' },
};

const EXT_TYPES = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  txt: 'text/plain',
  mp4: 'video/mp4',
  webm: 'video/webm',
};

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 80 * 1024 * 1024;

export function isAllowedKind(kind, allowed) {
  return !allowed || allowed.includes(kind);
}

export async function saveUpload(file, kindFilter = null) {
  if (!file || typeof file === 'string') {
    throw Object.assign(new Error('No file was provided.'), { status: 400 });
  }
  const original = String(file.name || 'file').replace(/[\u0000-\u001f]/g, '').slice(0, 180);
  const ext = (original.includes('.') ? original.split('.').pop() : '').toLowerCase();
  const type = TYPES[file.type] || (EXT_TYPES[ext] ? { ext, kind: kindOf(EXT_TYPES[ext]) } : null);
  if (!type) {
    throw Object.assign(new Error('This file type is not supported.'), { status: 400 });
  }
  if (kindFilter && !isAllowedKind(type.kind, kindFilter)) {
    throw Object.assign(new Error(`Expected a ${kindFilter.join(' or ')} file.`), { status: 400 });
  }
  const max = type.kind === 'video' ? MAX_VIDEO_BYTES : MAX_UPLOAD_BYTES;
  if (file.size > max) {
    throw Object.assign(new Error(`File is too large. The limit is ${Math.round(max / 1024 / 1024)} MB.`), { status: 413 });
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length === 0) {
    throw Object.assign(new Error('File is too large.'), { status: 413 });
  }
  if (buffer.length > max) {
    throw Object.assign(new Error('File is too large.'), { status: 413 });
  }

  const id = crypto.randomUUID();
  const safeExt = type.ext;
  const storageKey = `${id}.${safeExt}`;
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.writeFileSync(path.join(/* turbopackIgnore: true */ UPLOADS_DIR, storageKey), buffer);

  const record = {
    id,
    filename: storageKey,
    original_name: original,
    mime: file.type && TYPES[file.type] ? file.type : EXT_TYPES[ext],
    size: buffer.length,
    storage_key: storageKey,
    created_at: nowIso(),
  };
  getDb()
    .prepare('INSERT INTO media (id, filename, original_name, mime, size, storage_key, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(record.id, record.filename, record.original_name, record.mime, record.size, record.storage_key, record.created_at);
  return record;
}

function kindOf(mime) {
  return TYPES[mime]?.kind || 'document';
}

export function getMedia(id) {
  if (!id) return null;
  return getDb().prepare('SELECT * FROM media WHERE id = ?').get(id) || null;
}

export function readMediaBuffer(media) {
  if (!media) return null;
  const filePath = path.join(UPLOADS_DIR, path.basename(media.storage_key));
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath);
}

export function mediaResponse(media, { download = false, cache = 'private, max-age=60' } = {}) {
  const buffer = readMediaBuffer(media);
  if (!buffer) return Response.json({ error: 'File not found.' }, { status: 404 });
  const asciiName = media.original_name.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
  const disposition = download ? 'attachment' : 'inline';
  return new Response(buffer, {
    status: 200,
    headers: {
      'Content-Type': media.mime,
      'Content-Length': String(buffer.length),
      'Content-Disposition': `${disposition}; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(media.original_name)}`,
      'Cache-Control': cache,
      'X-Content-Type-Options': 'nosniff',
      ...(media.mime === 'application/pdf' ? {} : { 'Content-Security-Policy': "default-src 'none'; sandbox" }),
    },
  });
}

export function safeJson(value, fallback = []) {
  if (Array.isArray(value)) return value;
  try {
    return JSON.parse(value || 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
