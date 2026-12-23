import { getDb, logActivity } from '@/lib/db';
import { badRequest, cleanText, notFound, parseId, prepareFields, readJson, serverError, uniqueSlug, updateRecord } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getAdminProjects } from '@/lib/queries';
import { PROJECT_FIELDS, validateProjectData } from '../route';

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
    const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    if (!existing) return notFound();
    const body = await readJson(request);
    const data = prepareFields(body, PROJECT_FIELDS);
    const problem = validateProjectData(data, existing);
    if (problem) return badRequest(problem);
    if (Object.prototype.hasOwnProperty.call(body, 'slug') || (data.title && !existing.slug)) {
      data.slug = uniqueSlug('projects', data.slug || data.title || existing.title, id);
    } else {
      delete data.slug;
    }
    updateRecord('projects', id, data);
    logActivity('updated', 'project', id, cleanText(data.title || existing.title, 120));
    return Response.json({ item: getAdminProjects().find((p) => p.id === id) });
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
    const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    if (!existing) return notFound();
    db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    logActivity('deleted', 'project', id, cleanText(existing.title, 120));
    return Response.json({ ok: true });
  } catch (error) {
    return serverError(error);
  }
}
