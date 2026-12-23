import { getDb, logActivity, nowIso } from '@/lib/db';
import { badRequest, cleanText, notFound, parseId, prepareFields, readJson, serverError, uniqueSlug, updateRecord } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getAdminBookById } from '@/lib/queries';
import { BOOK_FIELDS, validateBookData } from '../route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  const auth = await requireApiOwner(request);
  if (auth.error) return auth.error;
  const { id: rawId } = await params;
  const id = parseId(rawId);
  if (!id) return notFound();
  const book = (await getAdminBookById(id));
  if (!book) return notFound();
  return Response.json({ item: book });
}

export async function PATCH(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { id: rawId } = await params;
    const id = parseId(rawId);
    if (!id) return notFound();
    const db = (await getDb());
    const existing = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
    if (!existing) return notFound();
    const body = await (await readJson(request));
    const data = prepareFields(body, BOOK_FIELDS);
    const problem = validateBookData(data);
    if (problem) return badRequest(problem);
    if (Object.prototype.hasOwnProperty.call(body, 'slug')) {
      data.slug = (await uniqueSlug('books', data.slug || data.title || existing.title, id));
    } else {
      delete data.slug;
    }
    if (data.author !== undefined && !data.author.trim()) data.author = 'Kassim Rugamba';
    if (data.status === 'published') {
      const pageCount = db.prepare('SELECT COUNT(*) AS count FROM book_pages WHERE book_id = ?').get(id).count;
      if (!pageCount) return badRequest('Add at least one page before publishing this book.');
    }
    (await updateRecord('books', id, data));
    (await logActivity('updated', 'book', id, cleanText(data.title || existing.title, 120)));
    return Response.json({ item: (await getAdminBookById(id)) });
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
    const existing = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
    if (!existing) return notFound();
    db.prepare('DELETE FROM books WHERE id = ?').run(id);
    (await logActivity('deleted', 'book', id, cleanText(existing.title, 120)));
    return Response.json({ ok: true });
  } catch (error) {
    return serverError(error);
  }
}
