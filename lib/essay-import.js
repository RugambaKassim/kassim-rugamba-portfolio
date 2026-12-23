import crypto from 'node:crypto';
import { ESSAYS, buildEssay } from './essays';
import { sanitizeBookHtml } from './text';
import { saveFile } from './storage';

export async function ensureEssaysImported(db, uploadsDir) {
  const marker = (slug) => `essay_inline_v1:${slug}`;
  const now = new Date().toISOString();

  for (const source of ESSAYS) {
    const done = await db.prepare('SELECT value FROM settings WHERE key = ?').get(marker(source.slug));
    if (done) continue;

    await db.transaction(async () => {
      const built = buildEssay(source.slug);
      if (!built) return;
      let book = await db.prepare('SELECT * FROM books WHERE slug = ?').get(source.slug);
      if (!book) {
        const info = await db.prepare(
          `INSERT INTO books (slug, title, subtitle, author, description, cover_color, accent_color, motif, status, allow_download, sort_order, created_at, updated_at)
           VALUES (?, ?, ?, 'Kassim Rugamba', ?, ?, ?, ?, 'draft', 0, ?, ?, ?)`
        ).run(
          source.slug, source.title, source.subtitle, source.description,
          source.cover_color, source.accent_color, source.motif, source.sort_order, now, now
        );
        book = await db.prepare('SELECT * FROM books WHERE id = ?').get(Number(info.lastInsertRowid));
      }

      const pc = await db.prepare('SELECT COUNT(*) AS count FROM book_pages WHERE book_id = ?').get(book.id);
      const pageCount = pc?.count || 0;
      if (pageCount > 0) {
        await db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(marker(source.slug), now);
        return;
      }

      let fileMediaId = book.file_media_id || null;
      if (!fileMediaId) {
        const mediaId = crypto.randomUUID();
        const storageKey = `${mediaId}.txt`;
        const buffer = Buffer.from(built.original, 'utf8');
        await saveFile(storageKey, buffer);
        await db.prepare('INSERT INTO media (id, filename, original_name, mime, size, storage_key, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
          mediaId, storageKey, `${source.slug}-original.txt`, 'text/plain', buffer.length, storageKey, now
        );
        fileMediaId = mediaId;
      }

      const insert = async (html, index) => {
        await db.prepare('INSERT INTO book_pages (book_id, page_number, content_html, sort_order) VALUES (?, ?, ?, ?)').run(book.id, index + 1, html, index);
      };
      for (let i = 0; i < built.pages.length; i++) {
        const html = sanitizeBookHtml(built.pages[i]);
        if (html) await insert(html, i);
      }

      if (source.slug === 'beyond-the-dry-tap' && built.editorialNotes) {
        await db.prepare("UPDATE books SET editorial_notes = ? WHERE id = ? AND (editorial_notes IS NULL OR editorial_notes = '')").run(built.editorialNotes, book.id);
      }
      await db.prepare('UPDATE books SET file_media_id = ?, updated_at = ? WHERE id = ?').run(fileMediaId, now, book.id);
      await db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(marker(source.slug), now);
    });
  }

  const legacy = await db.prepare("SELECT id FROM books WHERE slug = 'from-pressure-to-choice'").get();
  if (legacy) {
    const pages = await db.prepare('SELECT COUNT(*) AS count FROM book_pages WHERE book_id = ?').get(legacy.id);
    if (!pages || !pages.count) await db.prepare('DELETE FROM books WHERE id = ?').run(legacy.id);
  }
}
