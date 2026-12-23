import { getDb, logActivity } from '@/lib/db';
import { badRequest, cleanText, notFound, parseId, prepareFields, readJson, serverError, uniqueSlug, updateRecord } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getResearch } from '@/lib/queries';
import { RESEARCH_FIELDS, validateResearchData } from '../route';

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
    const existing = db.prepare('SELECT * FROM research WHERE id = ?').get(id);
    if (!existing) return notFound();
    const body = await (await readJson(request));
    const data = prepareFields(body, RESEARCH_FIELDS);
    const problem = validateResearchData(data);
    if (problem) return badRequest(problem);
    if (Object.prototype.hasOwnProperty.call(body, 'slug')) {
      data.slug = (await uniqueSlug('research', data.slug || data.title || existing.title, id));
    } else {
      delete data.slug;
    }
    (await updateRecord('research', id, data));
    (await logActivity('updated', 'research', id, cleanText(data.title || existing.title, 120)));
    return Response.json({ item: (await getResearch(true)).find((item) => item.id === id) });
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
    const existing = db.prepare('SELECT * FROM research WHERE id = ?').get(id);
    if (!existing) return notFound();
    db.prepare('DELETE FROM research WHERE id = ?').run(id);
    (await logActivity('deleted', 'research', id, cleanText(existing.title, 120)));
    return Response.json({ ok: true });
  } catch (error) {
    return serverError(error);
  }
}
