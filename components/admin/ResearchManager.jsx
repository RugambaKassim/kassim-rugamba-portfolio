'use client';

import { useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import { AdminPageHead, api, linesToList, Notice, UploadField } from './AdminKit';

function emptyResearch(sortOrder) {
  return { title: '', slug: '', role: '', organization: '', year: '', type: 'Research Preprint', summary: '', contributions: '', external_url: '', pdf_media_id: null, featured: false, status: 'draft', sort_order: sortOrder };
}

function formFromItem(item) {
  return {
    id: item.id, title: item.title || '', slug: item.slug || '', role: item.role || '', organization: item.organization || '',
    year: item.year || '', type: item.type || '', summary: item.summary || '', contributions: (item.contributions || []).join('\n'),
    external_url: item.external_url || '', pdf_media_id: item.pdf_media_id || null, featured: Boolean(item.featured),
    status: item.status || 'draft', sort_order: item.sort_order || 0,
  };
}

export default function ResearchManager({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const set = (key, value) => setEditing((current) => ({ ...current, [key]: value }));

  function startNew() {
    setEditing(emptyResearch(items.length));
    setError('');
    setMessage('');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startEdit(item) {
    setEditing(formFromItem(item));
    setError('');
    setMessage('');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (editing.status === 'published' && (!editing.title.trim() || !editing.summary.trim())) throw new Error('A published research entry needs a title and an abstract.');
      const isNew = !editing.id;
      const payload = {
        title: editing.title, slug: editing.slug, role: editing.role, organization: editing.organization, year: editing.year,
        type: editing.type, summary: editing.summary, contributions: linesToList(editing.contributions), external_url: editing.external_url,
        pdf_media_id: editing.pdf_media_id || null, featured: Boolean(editing.featured), status: editing.status, sort_order: Number(editing.sort_order) || 0,
      };
      const data = await api(isNew ? '/api/admin/research' : `/api/admin/research/${editing.id}`, { method: isNew ? 'POST' : 'PATCH', body: JSON.stringify(payload) });
      setItems((current) => {
        const next = isNew ? [...current, data.item] : current.map((item) => (item.id === data.item.id ? data.item : item));
        return next.sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      });
      setEditing(formFromItem(data.item));
      setMessage(isNew ? 'Research entry created.' : 'Research entry saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete “${item.title}” permanently? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/research/${item.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setMessage('Research entry deleted.');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleStatus(item) {
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    if (nextStatus === 'published' && (!item.summary || !item.title)) {
      setError('Add a title and abstract before publishing.');
      return;
    }
    try {
      const data = await api(`/api/admin/research/${item.id}`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) });
      setItems((current) => current.map((entry) => (entry.id === item.id ? data.item : entry)));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function move(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    const ordered = next.map((item, position) => ({ ...item, sort_order: position }));
    setItems(ordered);
    try {
      await Promise.all(ordered.map((item) => api(`/api/admin/research/${item.id}`, { method: 'PATCH', body: JSON.stringify({ sort_order: item.sort_order }) })));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <AdminPageHead
        title="Research"
        description="Manage publications, research projects, abstracts and full-text PDFs."
        action={<button type="button" className="btn btn-primary btn-small" onClick={startNew}><Icon name="plus" size={16} /> New research entry</button>}
      />
      <Notice error={error} message={message} />

      {editing && (
        <form className="admin-card admin-editor" onSubmit={save}>
          <div className="admin-card-head">
            <h2>{editing.id ? 'Edit research entry' : 'New research entry'}</h2>
            <div className="admin-head-actions">
              {editing.id && items.find((item) => item.id === editing.id)?.status === 'published' && (
                <Link href={`/research/${items.find((item) => item.id === editing.id)?.slug}`} target="_blank" className="admin-text-link">View page <Icon name="arrowUpRight" size={14} /></Link>
              )}
              <button type="button" className="admin-icon-btn" onClick={() => setEditing(null)} aria-label="Close editor"><Icon name="close" size={18} /></button>
            </div>
          </div>
          <div className="admin-form-grid">
            <div className="field admin-field-wide"><label htmlFor="research-title">Title *</label><input id="research-title" value={editing.title} onChange={(e) => set('title', e.target.value)} required /></div>
            <div className="field"><label htmlFor="research-slug">URL slug</label><input id="research-slug" value={editing.slug} onChange={(e) => set('slug', e.target.value)} /></div>
            <div className="field"><label htmlFor="research-role">Role</label><input id="research-role" value={editing.role} onChange={(e) => set('role', e.target.value)} /></div>
            <div className="field"><label htmlFor="research-org">Institution or organization</label><input id="research-org" value={editing.organization} onChange={(e) => set('organization', e.target.value)} /></div>
            <div className="field"><label htmlFor="research-year">Year</label><input id="research-year" value={editing.year} onChange={(e) => set('year', e.target.value)} /></div>
            <div className="field"><label htmlFor="research-type">Publication or research type</label><input id="research-type" value={editing.type} onChange={(e) => set('type', e.target.value)} /></div>
            <div className="field"><label htmlFor="research-status">Status</label>
              <select id="research-status" value={editing.status} onChange={(e) => set('status', e.target.value)}>
                <option value="draft">Draft — hidden</option>
                <option value="published">Published</option>
                <option value="archived">Archived — hidden</option>
              </select>
            </div>
            <div className="field admin-field-wide"><label htmlFor="research-summary">Abstract or summary *</label><textarea id="research-summary" rows={6} value={editing.summary} onChange={(e) => set('summary', e.target.value)} /></div>
            <div className="field admin-field-wide"><label htmlFor="research-contrib">Contributions and scope</label><p className="admin-help">One item per line.</p><textarea id="research-contrib" rows={5} value={editing.contributions} onChange={(e) => set('contributions', e.target.value)} /></div>
            <div className="field admin-field-wide"><label htmlFor="research-url">External publication link</label><input id="research-url" value={editing.external_url} onChange={(e) => set('external_url', e.target.value)} placeholder="https://www.researchgate.net/…" /></div>
            <div className="admin-field-wide">
              <UploadField label="Full-text PDF" value={editing.pdf_media_id} onChange={(id) => set('pdf_media_id', id)} allowed="document" accept=".pdf" help="Optional. When a PDF is attached, the site shows Read Paper and Download PDF. Only upload work you are ready to share publicly." />
            </div>
            <div className="field"><label htmlFor="research-order">Display order</label><input id="research-order" type="number" value={editing.sort_order} onChange={(e) => set('sort_order', e.target.value)} /></div>
            <label className="admin-check"><input type="checkbox" checked={editing.featured} onChange={(e) => set('featured', e.target.checked)} /><span>Feature as the main publication</span></label>
          </div>
          <div className="admin-editor-actions">
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save entry'} {!busy && <Icon name="check" size={16} />}</button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)} disabled={busy}>Close</button>
          </div>
        </form>
      )}

      <section className="admin-card">
        <div className="admin-card-head"><h2>All research entries</h2><span className="admin-muted">{items.length} total</span></div>
        {items.length === 0 ? <p className="admin-empty">No research entries yet.</p> : (
          <div className="admin-list">
            {items.map((item, index) => (
              <div className="admin-list-row" key={item.id}>
                <span className="admin-list-index">{String(index + 1).padStart(2, '0')}</span>
                <div className="admin-list-main">
                  <strong>{item.title}</strong>
                  <span>{item.type}{item.year ? ` · ${item.year}` : ''}{item.role ? ` · ${item.role}` : ''}</span>
                  {item.pdf_url && <small>PDF attached</small>}
                </div>
                <div className="admin-list-actions">
                  {item.featured && <span className="admin-pill is-featured">Featured</span>}
                  <button type="button" className={`admin-pill ${item.status === 'published' ? 'is-on' : ''}`} onClick={() => toggleStatus(item)}>{item.status === 'published' ? 'Published' : item.status === 'archived' ? 'Archived' : 'Draft'}</button>
                  <button type="button" className="admin-icon-btn" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up"><Icon name="arrowLeft" size={15} className="rotate-up" /></button>
                  <button type="button" className="admin-icon-btn" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Move down"><Icon name="arrowRight" size={15} className="rotate-down" /></button>
                  <button type="button" className="admin-icon-btn" onClick={() => startEdit(item)} aria-label={`Edit ${item.title}`}><Icon name="edit" size={16} /></button>
                  <button type="button" className="admin-icon-btn is-danger" onClick={() => remove(item)} aria-label={`Delete ${item.title}`}><Icon name="trash" size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
