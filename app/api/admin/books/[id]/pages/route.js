import { getDb, logActivity, nowIso } from '@/lib/db';
import { badRequest, notFound, parseId, readJson, serverError } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getAdminBookById } from '@/lib/queries';
import { sanitizeBookHtml } from '@/lib/text';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { id: rawId } = await params;
    const id = parseId(rawId);
    if (!id) return notFound();
    const db = (await getDb());
    const book = db.prepare('SELECT id FROM books WHERE id = ?').get(id);
    if (!book) return notFound();
    const body = await (await readJson(request));
    if (!Array.isArray(body.pages)) return badRequest('Pages must be a list.');
    const pages = body.pages
      .map((page) => sanitizeBookHtml(typeof page === 'string' ? page : page?.content_html))
      .filter(Boolean);
    if (!pages.length) return badRequest('Add at least one page with text.');
    if (pages.length > 400) return badRequest('A book can have at most 400 pages.');
    const save = db.transaction(async () => {
      await db.prepare('DELETE FROM book_pages WHERE book_id = ?').run(id);
      const insert = db.prepare('INSERT INTO book_pages (book_id, page_number, content_html, sort_order) VALUES (?, ?, ?, ?)');
      for (const [index, html] of pages.entries()) await insert.run(id, index + 1, html, index);
      await db.prepare('UPDATE books SET updated_at = ? WHERE id = ?').run(nowIso(), id);
    });
    await save();
    (await logActivity('updated', 'book', id, `Saved ${pages.length} pages`));
    return Response.json({ ok: true, item: (await getAdminBookById(id)) });
  } catch (error) {
    return serverError(error);
  }
}
