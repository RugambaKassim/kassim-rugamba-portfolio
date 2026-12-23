import { getDb, logActivity } from '@/lib/db';
import { badRequest, cleanText, notFound, parseId, prepareFields, readJson, serverError, updateRecord } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getGallery } from '@/lib/queries';
import { GALLERY_FIELDS, validateGalleryData } from '../route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { id: rawId } = await params;
    const id = parseId(rawId);
    if (!id) return notFound();
    const db = getDb();
    const existing = db.prepare('SELECT * FROM gallery WHERE id = ?').get(id);
    if (!existing) return notFound();
    const body = await readJson(request);
    const data = prepareFields(body, GALLERY_FIELDS);
    const problem = validateGalleryData(data);
    if (problem) return badRequest(problem);
    updateRecord('gallery', id, data);
    logActivity('updated', 'gallery', id, cleanText(data.title || existing.title || existing.category, 100));
    return Response.json({ item: getGallery(true).find((item) => item.id === id) });
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { id: rawId } = await params;
    const id = parseId(rawId);
    if (!id) return notFound();
    const db = getDb();
    const existing = db.prepare('SELECT * FROM gallery WHERE id = ?').get(id);
    if (!existing) return notFound();
    db.prepare('DELETE FROM gallery WHERE id = ?').run(id);
    logActivity('deleted', 'gallery', id, cleanText(existing.title || existing.category, 100));
    return Response.json({ ok: true });
  } catch (error) {
    return serverError(error);
  }
}
