import { getDb, logActivity } from '@/lib/db';
import { getCollection, serializeCollectionRow } from '@/lib/collections';
import { badRequest, insertRecord, notFound, prepareFields, readJson, serverError } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  const auth = await requireApiOwner(request);
  if (auth.error) return auth.error;
  const { type } = await params;
  const config = (await getCollection(type));
  if (!config) return notFound();
  const rows = (await getDb())
    .prepare(`SELECT * FROM ${config.table} ORDER BY ${config.order}`)
    .all()
    .map((row) => serializeCollectionRow(row, config));
  return Response.json({ items: rows });
}

export async function POST(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { type } = await params;
    const config = (await getCollection(type));
    if (!config) return notFound();
    const body = await (await readJson(request));
    const data = prepareFields(body, config.fields);
    const required = config.fields[0];
    if (!String(data[required] || '').trim()) return badRequest('This field is required.');
    for (const field of config.json) if (data[field] === undefined) data[field] = '[]';
    for (const field of config.bool) if (data[field] === undefined) data[field] = 1;
    if (data.sort_order === undefined) {
      const max = (await getDb()).prepare(`SELECT COALESCE(MAX(sort_order), -1) AS max FROM ${config.table}`).get().max;
      data.sort_order = Number(max) + 1;
    }
    const id = (await insertRecord(config.table, data));
    (await logActivity('created', type, id, `${config.singular} added`));
    const row = (await getDb()).prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id);
    return Response.json({ item: serializeCollectionRow(row, config) }, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
