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
    const config = (await getCollection(type));
    const id = parseId(rawId);
    if (!config || !id) return notFound();
    const existing = (await getDb()).prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id);
    if (!existing) return notFound();
    const body = await (await readJson(request));
    const data = prepareFields(body, config.fields);
    if (Object.prototype.hasOwnProperty.call(data, config.fields[0]) && !String(data[config.fields[0]] || '').trim()) {
      return badRequest('This field is required.');
    }
    (await updateRecord(config.table, id, data));
    (await logActivity('updated', type, id, `${config.singular} updated`));
    const row = (await getDb()).prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id);
    return Response.json({ item: (await serializeCollectionRow(row, config)) });
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { type, id: rawId } = await params;
    const config = (await getCollection(type));
    const id = parseId(rawId);
    if (!config || !id) return notFound();
    const info = (await getDb()).prepare(`DELETE FROM ${config.table} WHERE id = ?`).run(id);
    if (!info.changes) return notFound();
    (await logActivity('deleted', type, id, `${config.singular} removed`));
    return Response.json({ ok: true });
  } catch (error) {
    return serverError(error);
  }
}
