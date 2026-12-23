import { getDb, logActivity, nowIso } from '@/lib/db';
import { badRequest, cleanText, notFound, parseId, serverError } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getAdminBookById } from '@/lib/queries';
import { extractTextFromFile, paginateText, sanitizeBookHtml } from '@/lib/text';
import { saveUpload } from '@/lib/upload';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { id: rawId } = await params;
    const id = parseId(rawId);
    if (!id) return notFound();
    const db = (await getDb());
    const book = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
    if (!book) return notFound();
    const form = await request.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') return badRequest('Choose a PDF, DOCX or TXT file.');
    const name = String(file.name || '');
    const ext = name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx', 'txt'].includes(ext)) return badRequest('Upload a PDF, DOCX or TXT file.');
    if (file.size > 20 * 1024 * 1024) return badRequest('The file is larger than 20 MB.');
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!buffer.length) return badRequest('The file is empty.');

    let text = '';
    try {
      text = await extractTextFromFile(name, buffer);
    } catch (error) {
      console.error('Text extraction failed', error);
      return badRequest('The text could not be read from this file. Try a different file, or paste the pages in the page editor.');
    }
    if (ext === 'pdf') {
      text = text.replace(/\r/g, '').replace(/([^\n])\n(?=[^\n])/g, '$1 ');
    }
    const pages = paginateText(text).map(sanitizeBookHtml).filter(Boolean);
    if (!pages.length) {
      return badRequest('No readable text was found. Scanned image PDFs need a text layer, or you can paste the pages in the page editor.');
    }

    const media = await saveUpload(new File([buffer], name, { type: file.type || '' }), ['document']);
    const now = nowIso();
    const save = db.transaction(async () => {
      await db.prepare('DELETE FROM book_pages WHERE book_id = ?').run(id);
      const insert = db.prepare('INSERT INTO book_pages (book_id, page_number, content_html, sort_order) VALUES (?, ?, ?, ?)');
      for (const [index, html] of pages.entries()) await insert.run(id, index + 1, html, index);
      await db.prepare('UPDATE books SET file_media_id = ?, updated_at = ? WHERE id = ?').run(media.id, now, id);
    });
    await save();
    (await logActivity('imported', 'book', id, `Imported ${pages.length} pages from ${cleanText(name, 100)}`));
    return Response.json({ ok: true, importedPages: pages.length, item: (await getAdminBookById(id)) });
  } catch (error) {
    return serverError(error);
  }
}
