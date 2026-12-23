'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import BookCover from '@/components/BookCover';
import BookReader from '@/components/BookReader';
import Bookshelf from '@/components/Bookshelf';
import { AdminPageHead, api, Notice, RichTextEditor, UploadField } from './AdminKit';

const MOTIFS = [
  ['baobab', 'Baobab tree'],
  ['waves', 'Water waves'],
  ['branches', 'Branching pathways'],
  ['network', 'Connected network'],
];

function normalizeBook(book) {
  return {
    id: book.id,
    slug: book.slug || '',
    title: book.title || '',
    subtitle: book.subtitle || '',
    author: book.author || 'Kassim Rugamba',
    description: book.description || '',
    cover_color: book.cover_color || '#762B3B',
    accent_color: book.accent_color || '#D8B36A',
    motif: book.motif || 'baobab',
    editorial_notes: book.editorial_notes || '',
    cover_media_id: book.cover_media_id || null,
    file_media_id: book.file_media_id || null,
    status: book.status || 'draft',
    allow_download: Boolean(book.allow_download),
    sort_order: book.sort_order || 0,
    page_count: book.page_count ?? (book.pages ? book.pages.length : 0),
    pages: (book.pages || []).map((page) => ({ id: page.id || null, content_html: page.content_html || '<p></p>' })),
  };
}

function emptyBook(sortOrder) {
  return normalizeBook({ title: '', subtitle: '', author: 'Kassim Rugamba', cover_color: '#762B3B', accent_color: '#D8B36A', motif: 'baobab', status: 'draft', sort_order: sortOrder, pages: [] });
}

function previewFromEditing(book) {
  return {
    ...book,
    slug: book.slug || 'preview',
    cover_url: book.cover_media_id ? `/api/admin/media/${book.cover_media_id}` : null,
    download_url: null,
  };
}

export default function BookManager({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [importBusy, setImportBusy] = useState(false);
  const [pagesBusy, setPagesBusy] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const importRef = useRef(null);
  const set = (key, value) => setEditing((current) => ({ ...current, [key]: value }));
  const previewShelfItems = useMemo(
    () => items.filter((item) => item.slug !== 'from-pressure-to-choice'),
    [items]
  );

  function scrollTop() {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function replaceListItem(book) {
    setItems((current) => {
      const normalized = normalizeBook(book);
      const existing = current.some((item) => item.id === normalized.id);
      const next = existing ? current.map((item) => (item.id === normalized.id ? { ...item, ...normalized } : item)) : [...current, normalized];
      return next.sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
    });
  }

  function startNew() {
    setEditing(emptyBook(items.length));
    setError('');
    setMessage('');
    scrollTop();
  }

  async function startEdit(item) {
    setError('');
    setMessage('');
    scrollTop();
    try {
      const data = await api(`/api/admin/books/${item.id}`);
      setEditing(normalizeBook(data.item));
    } catch (err) {
      setError(err.message);
    }
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (!editing.title.trim()) throw new Error('A book needs a title.');
      if (editing.status === 'published' && editing.pages.length === 0) {
        throw new Error('Upload an essay or write at least one page before publishing this book.');
      }
      const isNew = !editing.id;
      const payload = {
        title: editing.title, subtitle: editing.subtitle, author: editing.author || 'Kassim Rugamba', description: editing.description,
        cover_color: editing.cover_color, accent_color: editing.accent_color, motif: editing.motif,
        editorial_notes: editing.editorial_notes || '',
        cover_media_id: editing.cover_media_id || null, status: editing.status, allow_download: Boolean(editing.allow_download),
        sort_order: Number(editing.sort_order) || 0,
      };
      const data = await api(isNew ? '/api/admin/books' : `/api/admin/books/${editing.id}`, { method: isNew ? 'POST' : 'PATCH', body: JSON.stringify(payload) });
      const saved = normalizeBook(data.item);
      if (!isNew && editing.pages.length > 0 && saved.pages.length > 0) saved.pages = editing.pages;
      setEditing(saved);
      replaceListItem(data.item);
      setMessage(isNew ? 'Book created. Now upload the essay or write the pages.' : 'Book details saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete “${item.title}” and all of its pages? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/books/${item.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setMessage('Book deleted.');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleStatus(item) {
    const next = item.status === 'published' ? 'draft' : 'published';
    if (next === 'published' && !item.page_count) {
      setError('Upload an essay or write at least one page before publishing this book.');
      return;
    }
    try {
      const data = await api(`/api/admin/books/${item.id}`, { method: 'PATCH', body: JSON.stringify({ status: next }) });
      replaceListItem(data.item);
      if (editing?.id === item.id) setEditing((current) => ({ ...current, status: data.item.status }));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function importFile(event) {
    const file = event.target.files?.[0];
    if (importRef.current) importRef.current.value = '';
    if (!file) return;
    if (!editing?.id) {
      setError('Save the book first, then import the essay file.');
      return;
    }
    if (editing.pages.length > 0 && !window.confirm('Importing a file replaces all current pages. Continue?')) return;
    setImportBusy(true);
    setError('');
    setMessage('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const data = await api(`/api/admin/books/${editing.id}/import`, { method: 'POST', body: fd });
      const saved = normalizeBook(data.item);
      setEditing(saved);
      replaceListItem(data.item);
      const extracted = data.importedPages === 1 ? '1 page' : `${data.importedPages} pages`;
      setMessage(`Imported ${extracted}. Review the pages below, then publish when ready.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setImportBusy(false);
    }
  }

  async function savePages() {
    if (!editing?.id) {
      setError('Save the book details first, then save the pages.');
      return;
    }
    if (editing.pages.length === 0) {
      setError('Add at least one page before saving.');
      return;
    }
    setPagesBusy(true);
    setError('');
    setMessage('');
    try {
      const data = await api(`/api/admin/books/${editing.id}/pages`, {
        method: 'PUT',
        body: JSON.stringify({ pages: editing.pages.map((page) => ({ content_html: page.content_html })) }),
      });
      const saved = normalizeBook(data.item);
      setEditing(saved);
      replaceListItem(data.item);
      setMessage('Pages saved. The reader now uses this content.');
    } catch (err) {
      setError(err.message);
    } finally {
      setPagesBusy(false);
    }
  }

  function updatePage(index, html) {
    setEditing((current) => ({ ...current, pages: current.pages.map((page, i) => (i === index ? { ...page, content_html: html } : page)) }));
  }

  function addPage() {
    setEditing((current) => ({ ...current, pages: [...current.pages, { id: null, content_html: '<p></p>' }] }));
  }

  function removePage(index) {
    if (!window.confirm(`Remove page ${index + 1}? Save the pages afterwards to keep this change.`)) return;
    setEditing((current) => ({ ...current, pages: current.pages.filter((_, i) => i !== index) }));
  }

  function movePage(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= editing.pages.length) return;
    setEditing((current) => {
      const pages = [...current.pages];
      [pages[index], pages[target]] = [pages[target], pages[index]];
      return { ...current, pages };
    });
  }

  async function moveBook(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    const ordered = next.map((item, position) => ({ ...item, sort_order: position }));
    setItems(ordered);
    try {
      await Promise.all(ordered.map((item) => api(`/api/admin/books/${item.id}`, { method: 'PATCH', body: JSON.stringify({ sort_order: item.sort_order }) })));
    } catch (err) {
      setError(err.message);
    }
  }

  const previewBook = editing ? previewFromEditing(editing) : null;

  return (
    <>
      <AdminPageHead
        title="My Books"
        description="Import complete essays as PDF, DOCX or TXT, edit pages in the rich-text editor, design covers and publish to the interactive bookshelf."
        action={<button type="button" className="btn btn-primary btn-small" onClick={startNew}><Icon name="plus" size={16} /> New book</button>}
      />
      <Notice error={error} message={message} />

      <section className="admin-card admin-shelf-preview">
        <div className="admin-card-head">
          <div>
            <h2>My Writing</h2>
            <p className="admin-help">Private preview. Only you can see these drafts and read them until you publish.</p>
          </div>
          <span className="admin-muted">{previewShelfItems.length} {previewShelfItems.length === 1 ? 'book' : 'books'} on the shelf</span>
        </div>
        <Bookshelf books={previewShelfItems} variant="admin" />
      </section>

      {editing && (
        <div className="admin-card admin-editor">
          <div className="admin-card-head">
            <h2>{editing.id ? 'Edit book' : 'New book'}</h2>
            <div className="admin-head-actions">
              <button type="button" className="btn btn-outline btn-small" onClick={() => setPreviewOpen(true)} disabled={editing.pages.length === 0}><Icon name="eye" size={15} /> Preview reader</button>
              <button type="button" className="admin-icon-btn" onClick={() => setEditing(null)} aria-label="Close editor"><Icon name="close" size={18} /></button>
            </div>
          </div>

          <div className="admin-book-editor-top">
            <div className="admin-book-cover-preview">
              <BookCover book={previewBook} />
              <p className="admin-help">Live cover preview</p>
            </div>
            <form className="admin-form admin-book-form" onSubmit={save}>
              <div className="admin-form-grid">
                <div className="field admin-field-wide"><label htmlFor="book-title">Title *</label><input id="book-title" value={editing.title} onChange={(e) => set('title', e.target.value)} required /></div>
                <div className="field admin-field-wide"><label htmlFor="book-subtitle">Subtitle</label><input id="book-subtitle" value={editing.subtitle} onChange={(e) => set('subtitle', e.target.value)} /></div>
                <div className="field"><label htmlFor="book-author">Author</label><input id="book-author" value={editing.author} onChange={(e) => set('author', e.target.value)} /></div>
                <div className="field"><label htmlFor="book-slug">URL slug</label><input id="book-slug" value={editing.slug} onChange={(e) => set('slug', e.target.value)} placeholder="Created from the title" /></div>
                <div className="field admin-field-wide"><label htmlFor="book-description">Short description</label><textarea id="book-description" rows={2} value={editing.description} onChange={(e) => set('description', e.target.value)} /></div>
                <div className="field"><label htmlFor="book-cover-color">Cover colour</label><div className="admin-color-input"><input type="color" value={editing.cover_color} onChange={(e) => set('cover_color', e.target.value)} aria-label="Cover colour picker" /><input id="book-cover-color" value={editing.cover_color} onChange={(e) => set('cover_color', e.target.value)} maxLength={7} /></div></div>
                <div className="field"><label htmlFor="book-accent-color">Gold or accent colour</label><div className="admin-color-input"><input type="color" value={editing.accent_color} onChange={(e) => set('accent_color', e.target.value)} aria-label="Accent colour picker" /><input id="book-accent-color" value={editing.accent_color} onChange={(e) => set('accent_color', e.target.value)} maxLength={7} /></div></div>
                <div className="field"><label htmlFor="book-motif">Cover illustration</label><select id="book-motif" value={editing.motif} onChange={(e) => set('motif', e.target.value)}>{MOTIFS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
                <div className="field"><label htmlFor="book-status">Status</label><select id="book-status" value={editing.status} onChange={(e) => set('status', e.target.value)}><option value="draft">Draft — private</option><option value="published">Published — on the public bookshelf</option></select></div>
                <div className="admin-field-wide">
                  <UploadField label="Custom cover image (optional)" value={editing.cover_media_id} onChange={(id) => set('cover_media_id', id)} allowed="image" image help="Leave empty to use the designed cover with your chosen colour and motif." />
                </div>
                <div className="field"><label htmlFor="book-order">Shelf order</label><input id="book-order" type="number" value={editing.sort_order} onChange={(e) => set('sort_order', e.target.value)} /></div>
                <label className="admin-check"><input type="checkbox" checked={editing.allow_download} onChange={(e) => set('allow_download', e.target.checked)} /><span>Allow download of the imported file</span></label>
                <div className="field admin-field-wide">
                  <label htmlFor="book-editorial-notes">Private editorial metadata (owner only)</label>
                  <textarea id="book-editorial-notes" rows={4} value={editing.editorial_notes} onChange={(e) => set('editorial_notes', e.target.value)} placeholder="Notes for your review before release. Never shown in the reader or to visitors." />
                  <p className="admin-help">Never shown in the reader or on the public site. Review these notes before you publish.</p>
                </div>
              </div>
              <div className="admin-editor-actions">
                <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : editing.id ? 'Save book details' : 'Create book'} {!busy && <Icon name="check" size={16} />}</button>
                {editing.id && <span className="admin-muted">Saved books keep draft content private until you publish.</span>}
              </div>
            </form>
          </div>

          {editing.id && (
            <>
              <div className="admin-book-import">
                <div>
                  <span className="admin-field-label">Import full essay</span>
                  <p className="admin-help">Upload the complete original essay as PDF, DOCX or TXT (up to 20 MB). The text is split into pages and can be edited below. For scanned PDFs without a text layer, paste the text into pages instead. Importing replaces the current pages.</p>
                  {editing.file_media_id && (
                    <p className="admin-file-existing"><Icon name="check" size={15} /> Source file attached. <a href={`/api/admin/media/${editing.file_media_id}`} target="_blank" rel="noopener noreferrer">View file</a></p>
                  )}
                </div>
                <div className="admin-book-import-actions">
                  <input ref={importRef} type="file" accept=".pdf,.docx,.txt" onChange={importFile} className="admin-sr-input" tabIndex={-1} />
                  <button type="button" className="btn btn-outline" onClick={() => importRef.current?.click()} disabled={importBusy}>
                    <Icon name="upload" size={16} /> {importBusy ? 'Reading file…' : 'Choose essay file'}
                  </button>
                </div>
              </div>

              <div className="admin-pages-head">
                <div>
                  <span className="admin-field-label">Pages ({editing.pages.length})</span>
                  <p className="admin-help">Use the toolbar to format text. Then choose “Save pages” to store your changes. Desktop shows two pages at once; mobile shows one.</p>
                </div>
                <div className="admin-head-actions">
                  <button type="button" className="btn btn-outline btn-small" onClick={addPage}><Icon name="plus" size={15} /> Add page</button>
                  <button type="button" className="btn btn-primary btn-small" onClick={savePages} disabled={pagesBusy || editing.pages.length === 0}>{pagesBusy ? 'Saving…' : 'Save pages'}</button>
                </div>
              </div>

              {editing.pages.length === 0 ? (
                <p className="admin-empty">No pages yet. Import an essay file or add a page, then write or paste the complete text.</p>
              ) : (
                <div className="admin-page-editor-list">
                  {editing.pages.map((page, index) => (
                    <div className="admin-page-editor" key={`${editing.id}-${page.id || 'new'}-${index}`}>
                      <div className="admin-page-editor-head">
                        <span>Page {index + 1}</span>
                        <div className="admin-head-actions">
                          <button type="button" className="admin-icon-btn" onClick={() => movePage(index, -1)} disabled={index === 0} aria-label="Move page up"><Icon name="arrowLeft" size={15} className="rotate-up" /></button>
                          <button type="button" className="admin-icon-btn" onClick={() => movePage(index, 1)} disabled={index === editing.pages.length - 1} aria-label="Move page down"><Icon name="arrowRight" size={15} className="rotate-down" /></button>
                          <button type="button" className="admin-icon-btn is-danger" onClick={() => removePage(index)} aria-label="Delete page"><Icon name="trash" size={15} /></button>
                        </div>
                      </div>
                      <RichTextEditor value={page.content_html} onChange={(html) => updatePage(index, html)} resetKey={`${editing.id}-${page.id || 'new'}-${index}`} />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          {!editing.id && <p className="admin-help">Save the book first to import an essay file and edit pages.</p>}
        </div>
      )}

      <section className="admin-card">
        <div className="admin-card-head"><h2>The bookshelf</h2><span className="admin-muted">{items.length} books configured</span></div>
        {items.length === 0 ? <p className="admin-empty">No books configured yet.</p> : (
          <div className="admin-book-list">
            {items.map((item, index) => (
              <div className="admin-book-row" key={item.id}>
                <div className="admin-book-thumb"><BookCover book={item} /></div>
                <div className="admin-list-main">
                  <strong>{item.title}</strong>
                  <span>{item.subtitle}</span>
                  <small>{item.page_count} {item.page_count === 1 ? 'page' : 'pages'} · {item.status === 'published' ? 'Public' : 'Private'}{item.file_media_id ? ' · source file attached' : ''}{item.editorial_notes ? ' · editorial notes' : ''}</small>
                </div>
                <div className="admin-list-actions">
                  {item.status === 'published' && <Link href="/#writing" target="_blank" className="admin-icon-btn" aria-label="View on website"><Icon name="eye" size={16} /></Link>}
                  <button type="button" className={`admin-pill ${item.status === 'published' ? 'is-on' : ''}`} onClick={() => toggleStatus(item)} title="Click to publish or unpublish">
                    {item.status === 'published' ? 'Published' : 'Draft'}
                  </button>
                  <button type="button" className="admin-icon-btn" onClick={() => moveBook(index, -1)} disabled={index === 0} aria-label="Move up"><Icon name="arrowLeft" size={15} className="rotate-up" /></button>
                  <button type="button" className="admin-icon-btn" onClick={() => moveBook(index, 1)} disabled={index === items.length - 1} aria-label="Move down"><Icon name="arrowRight" size={15} className="rotate-down" /></button>
                  <button type="button" className="admin-icon-btn" onClick={() => startEdit(item)} aria-label={`Edit ${item.title}`}><Icon name="edit" size={16} /></button>
                  <button type="button" className="admin-icon-btn is-danger" onClick={() => remove(item)} aria-label={`Delete ${item.title}`}><Icon name="trash" size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {previewOpen && previewBook && <BookReader book={previewBook} onClose={() => setPreviewOpen(false)} />}
    </>
  );
}
