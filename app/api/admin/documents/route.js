import { getDb, logActivity } from '@/lib/db';
import { badRequest, cleanText, insertRecord, prepareFields, readJson, serverError } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getAdminDocuments } from '@/lib/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const DOCUMENT_FIELDS = ['title', 'cv_type', 'media_id', 'is_public', 'is_default', 'sort_order'];
export const CV_TYPES = ['General professional CV', 'Academic CV', 'Research CV', 'Leadership CV', 'Entrepreneurship CV'];

export async function GET(request) {
  const auth = await requireApiOwner(request);
  if (auth.error) return auth.error;
  return Response.json({ items: (await getAdminDocuments()) });
}

export async function POST(request) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const body = await (await readJson(request));
    const data = prepareFields(body, DOCUMENT_FIELDS);
    if (!String(data.title || '').trim()) return badRequest('Document title is required.');
    if (data.cv_type && !CV_TYPES.includes(data.cv_type)) return badRequest('Choose a valid CV type.');
    if (!data.cv_type) data.cv_type = 'General professional CV';
    if (data.is_public === undefined) data.is_public = 1;
    if (data.is_default === undefined) data.is_default = 0;
    if (data.sort_order === undefined) {
      data.sort_order = Number((await getDb()).prepare('SELECT COALESCE(MAX(sort_order), -1) AS max FROM documents').get().max) + 1;
    }
    const db = (await getDb());
    const id = await db.transaction(async () => {
      if (data.is_default) await db.prepare('UPDATE documents SET is_default = 0').run();
      return await insertRecord('documents', data);
    });
    (await logActivity('created', 'document', id, cleanText(data.title, 100)));
    return Response.json({ item: (await getAdminDocuments()).find((item) => item.id === id) }, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
