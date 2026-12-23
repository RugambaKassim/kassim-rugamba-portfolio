import { getDb, logActivity, nowIso } from '@/lib/db';
import { badRequest, cleanText, notFound, readJson, serverError } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getProfile } from '@/lib/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const FIELDS = ['name', 'headline', 'intro', 'bio1', 'bio2', 'bio3', 'bio4', 'bio5', 'ambition', 'email', 'linkedin', 'researchgate', 'portrait_media_id'];
const URL_FIELDS = ['linkedin', 'researchgate'];

export async function GET(request) {
  const auth = await requireApiOwner(request);
  if (auth.error) return auth.error;
  const db = (await getDb());
  const row = db.prepare('SELECT * FROM profile WHERE id = 1').get();
  return Response.json({ profile: row });
}

export async function PATCH(request) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const body = await (await readJson(request));
    const db = (await getDb());
    const existing = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    if (!existing) return notFound();
    const sets = [];
    const values = [];
    for (const field of FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(body, field)) continue;
      let value;
      if (field === 'portrait_media_id') {
        value = body[field] ? cleanText(body[field], 80) : null;
      } else {
        value = cleanText(body[field], field === 'intro' || field.startsWith('bio') || field === 'ambition' ? 10000 : 500);
      }
      if (field === 'name' && !value.trim()) return badRequest('Name is required.');
      if (field === 'headline' && !value.trim()) return badRequest('Professional headline is required.');
      if (URL_FIELDS.includes(field) && value.trim()) {
        try {
          const parsed = new URL(value.trim());
          if (!['http:', 'https:'].includes(parsed.protocol)) return badRequest('Links must start with https://');
        } catch {
          return badRequest('Enter a valid link.');
        }
        value = value.trim();
      }
      if (field === 'email' && value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())) {
        return badRequest('Enter a valid email address.');
      }
      sets.push(`${field} = ?`);
      values.push(value);
    }
    if (!sets.length) return badRequest('No changes to save.');
    sets.push('updated_at = ?');
    values.push(nowIso(), 1);
    db.prepare(`UPDATE profile SET ${sets.join(', ')} WHERE id = ?`).run(...values);
    (await logActivity('updated', 'profile', 1, 'Personal profile updated'));
    return Response.json({ ok: true, profile: (await getProfile()) });
  } catch (error) {
    return serverError(error);
  }
}
