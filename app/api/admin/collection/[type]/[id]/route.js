import { getDb, logActivity } from '@/lib/db';
import { getCollection, serializeCollectionRow } from '@/lib/collections';
import { badRequest, notFound, parseId, prepareFields, readJson, serverError, updateRecord } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { type, id: rawId } = await params;
    const config = getCollection(type);
    const id = parseId(rawId);
    if (!config || !id) return notFound();
    const existing = getDb().prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id);
    if (!existing) return notFound();
    const body = await readJson(request);
    const data = prepareFields(body, config.fields);
    if (Object.prototype.hasOwnProperty.call(data, config.fields[0]) && !String(data[config.fields[0]] || '').trim()) {
      return badRequest('This field is required.');
    }
    updateRecord(config.table, id, data);
    logActivity('updated', type, id, `${config.singular} updated`);
    const row = getDb().prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id);
    return Response.json({ item: serializeCollectionRow(row, config) });
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { type, id: rawId } = await params;
    const config = getCollection(type);
    const id = parseId(rawId);
    if (!config || !id) return notFound();
    const info = getDb().prepare(`DELETE FROM ${config.table} WHERE id = ?`).run(id);
    if (!info.changes) return notFound();
    logActivity('deleted', type, id, `${config.singular} removed`);
    return Response.json({ ok: true });
  } catch (error) {
    return serverError(error);
  }
}
