import { getDb, logActivity } from '@/lib/db';
import { badRequest, cleanText, notFound, parseId, prepareFields, readJson, serverError, updateRecord } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getAdminDocuments } from '@/lib/queries';
import { CV_TYPES, DOCUMENT_FIELDS } from '../route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { id: rawId } = await params;
    const id = parseId(rawId);
    if (!id) return notFound();
    const db = (await getDb());
    const existing = db.prepare('SELECT * FROM documents WHERE id = ?').get(id);
    if (!existing) return notFound();
    const body = await (await readJson(request));
    const data = prepareFields(body, DOCUMENT_FIELDS);
    if (data.title !== undefined && !String(data.title).trim()) return badRequest('Document title is required.');
    if (data.cv_type && !CV_TYPES.includes(data.cv_type)) return badRequest('Choose a valid CV type.');
    const run = db.transaction(async () => {
      if (data.is_default === 1) await db.prepare('UPDATE documents SET is_default = 0 WHERE id != ?').run(id);
      await updateRecord('documents', id, data);
    });
    await run();
    (await logActivity('updated', 'document', id, cleanText(data.title || existing.title, 100)));
    return Response.json({ item: (await getAdminDocuments()).find((item) => item.id === id) });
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
    const db = (await getDb());
    const existing = db.prepare('SELECT * FROM documents WHERE id = ?').get(id);
    if (!existing) return notFound();
    db.prepare('DELETE FROM documents WHERE id = ?').run(id);
    (await logActivity('deleted', 'document', id, cleanText(existing.title, 100)));
    return Response.json({ ok: true });
  } catch (error) {
    return serverError(error);
  }
}
