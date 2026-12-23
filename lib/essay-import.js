import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ESSAYS, buildEssay } from './essays';
import { sanitizeBookHtml } from './text';

// One-time import of the three inline essays. Runs automatically when the
// database opens. A per-book marker prevents duplicate imports, and a book
// that already has pages is never overwritten, so later owner edits stay safe.
export function ensureEssaysImported(db, uploadsDir) {
  const marker = (slug) => `essay_inline_v1:${slug}`;
  const now = new Date().toISOString();

  for (const source of ESSAYS) {
    const done = db.prepare('SELECT value FROM settings WHERE key = ?').get(marker(source.slug));
    if (done) continue;

    const tx = db.transaction(() => {
      const built = buildEssay(source.slug);
      if (!built) return;
      let book = db.prepare('SELECT * FROM books WHERE slug = ?').get(source.slug);
      if (!book) {
        const info = db
          .prepare(
            `INSERT INTO books (slug, title, subtitle, author, description, cover_color, accent_color, motif, status, allow_download, sort_order, created_at, updated_at)
             VALUES (?, ?, ?, 'Kassim Rugamba', ?, ?, ?, ?, 'draft', 0, ?, ?, ?)`
          )
          .run(
            source.slug,
            source.title,
            source.subtitle,
            source.description,
            source.cover_color,
            source.accent_color,
            source.motif,
            source.sort_order,
            now,
            now
          );
        book = db.prepare('SELECT * FROM books WHERE id = ?').get(Number(info.lastInsertRowid));
      }

      const pageCount = db.prepare('SELECT COUNT(*) AS count FROM book_pages WHERE book_id = ?').get(book.id).count;
      if (pageCount > 0) {
        // The owner already has content in this book. Never overwrite it.
        db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(marker(source.slug), now);
        return;
      }

      // Preserve the full original as a private source file attached to the
      // book. It is never served publicly while the book is a draft.
      let fileMediaId = book.file_media_id || null;
      if (!fileMediaId) {
        const mediaId = crypto.randomUUID();
        const storageKey = `${mediaId}.txt`;
        fs.mkdirSync(uploadsDir, { recursive: true });
        const buffer = Buffer.from(built.original, 'utf8');
        fs.writeFileSync(path.join(uploadsDir, storageKey), buffer);
        db.prepare('INSERT INTO media (id, filename, original_name, mime, size, storage_key, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
          mediaId,
          storageKey,
          `${source.slug}-original.txt`,
          'text/plain',
          buffer.length,
          storageKey,
          now
        );
        fileMediaId = mediaId;
      }

      const insert = db.prepare('INSERT INTO book_pages (book_id, page_number, content_html, sort_order) VALUES (?, ?, ?, ?)');
      built.pages.map(sanitizeBookHtml).filter(Boolean).forEach((html, index) => insert.run(book.id, index + 1, html, index));

      if (source.slug === 'beyond-the-dry-tap' && built.editorialNotes) {
        db.prepare('UPDATE books SET editorial_notes = ? WHERE id = ? AND (editorial_notes IS NULL OR editorial_notes = \'\')').run(
          built.editorialNotes,
          book.id
        );
      }
      db.prepare('UPDATE books SET file_media_id = ?, updated_at = ? WHERE id = ?').run(fileMediaId, now, book.id);
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(marker(source.slug), now);
    });
    tx();
  }

  // The Research preprint stays in Research, never on the writing shelf.
  // Remove only the empty legacy placeholder row that earlier seeds created.
  const legacy = db.prepare("SELECT id FROM books WHERE slug = 'from-pressure-to-choice'").get();
  if (legacy) {
    const pages = db.prepare('SELECT COUNT(*) AS count FROM book_pages WHERE book_id = ?').get(legacy.id).count;
    if (!pages) db.prepare('DELETE FROM books WHERE id = ?').run(legacy.id);
  }
}
