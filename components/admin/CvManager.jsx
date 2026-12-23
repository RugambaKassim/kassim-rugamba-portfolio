'use client';

import { useState } from 'react';
import Icon from '@/components/Icon';
import { AdminPageHead, api, Notice, UploadField } from './AdminKit';

const CV_TYPES = ['General professional CV', 'Academic CV', 'Research CV', 'Leadership CV', 'Entrepreneurship CV'];

function emptyDoc(sortOrder) {
  return { title: '', cv_type: 'General professional CV', media_id: null, is_public: true, is_default: false, sort_order: sortOrder };
}

function formFromItem(item) {
  return {
    id: item.id, title: item.title || '', cv_type: item.cv_type || 'General professional CV', media_id: item.media_id || null,
    is_public: Boolean(item.is_public), is_default: Boolean(item.is_default), sort_order: item.sort_order || 0,
  };
}

export default function CvManager({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const set = (key, value) => setEditing((current) => ({ ...current, [key]: value }));

  function scrollTop() {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startNew() {
    setEditing(emptyDoc(items.length));
    setError('');
    setMessage('');
    scrollTop();
  }

  function startEdit(item) {
    setEditing(formFromItem(item));
    setError('');
    setMessage('');
    scrollTop();
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (!editing.title.trim()) throw new Error('Give this CV version a title.');
      const isNew = !editing.id;
      const payload = {
        title: editing.title, cv_type: editing.cv_type, media_id: editing.media_id || null,
        is_public: Boolean(editing.is_public), is_default: Boolean(editing.is_default), sort_order: Number(editing.sort_order) || 0,
      };
      const data = await api(isNew ? '/api/admin/documents' : `/api/admin/documents/${editing.id}`, { method: isNew ? 'POST' : 'PATCH', body: JSON.stringify(payload) });
      setItems((current) => {
        let next = isNew ? [...current, data.item] : current.map((item) => (item.id === data.item.id ? data.item : item));
        if (data.item.is_default) next = next.map((item) => (item.id === data.item.id ? item : { ...item, is_default: false }));
        return next.sort((a, b) => Number(b.is_default) - Number(a.is_default) || a.sort_order - b.sort_order || a.id - b.id);
      });
      setEditing(formFromItem(data.item));
      setMessage(isNew ? 'CV version saved.' : 'CV version updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete the CV version “${item.title}”? The site will stop offering it.`)) return;
    try {
      await api(`/api/admin/documents/${item.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setMessage('CV version deleted.');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function makeDefault(item) {
    try {
      await api(`/api/admin/documents/${item.id}`, { method: 'PATCH', body: JSON.stringify({ is_default: true, is_public: true }) });
      setItems((current) => current.map((entry) => ({ ...entry, is_default: entry.id === item.id, is_public: entry.id === item.id ? true : entry.is_public })).sort((a, b) => Number(b.is_default) - Number(a.is_default) || a.sort_order - b.sort_order || a.id - b.id));
      if (editing?.id === item.id) setEditing((current) => ({ ...current, is_default: true, is_public: true }));
      setMessage('This version is now the public default CV. The Download CV buttons use it.');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  const hasDefault = items.some((item) => item.is_default && item.is_public && item.media_id);

  return (
    <>
      <AdminPageHead
        title="CV Management"
        description="Keep several CV versions, choose the public default, and control what visitors can download."
        action={<button type="button" className="btn btn-primary btn-small" onClick={startNew}><Icon name="plus" size={16} /> New CV version</button>}
      />
      <Notice error={error} message={message} />

      {!hasDefault && (
        <div className="admin-callout">
          <Icon name="download" size={20} />
          <div>
            <strong>No public CV is available yet.</strong>
            <p>Until you set a public default version, the Download CV button opens a polite request dialog by email. Upload a PDF, mark it public, and make it default.</p>
          </div>
        </div>
      )}

      {editing && (
        <form className="admin-card admin-editor" onSubmit={save}>
          <div className="admin-card-head">
            <h2>{editing.id ? 'Edit CV version' : 'New CV version'}</h2>
            <button type="button" className="admin-icon-btn" onClick={() => setEditing(null)} aria-label="Close editor"><Icon name="close" size={18} /></button>
          </div>
          <div className="admin-form-grid">
            <div className="field"><label htmlFor="cv-title">Version title *</label><input id="cv-title" value={editing.title} onChange={(e) => set('title', e.target.value)} placeholder="General CV 2026" /></div>
            <div className="field"><label htmlFor="cv-type">CV type</label><select id="cv-type" value={editing.cv_type} onChange={(e) => set('cv_type', e.target.value)}>{CV_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}</select></div>
            <div className="admin-field-wide">
              <UploadField label="CV file" value={editing.media_id} onChange={(id) => set('media_id', id)} allowed="document" accept=".pdf,.docx,.txt" help="PDF recommended. Up to 20 MB. Check every page for private information before you publish it." />
            </div>
            <div className="admin-field-wide admin-toggle-grid">
              <label className="admin-check"><input type="checkbox" checked={editing.is_public} onChange={(e) => set('is_public', e.target.checked)} /><span>This version may be offered publicly</span></label>
              <label className="admin-check"><input type="checkbox" checked={editing.is_default} onChange={(e) => set('is_default', e.target.checked)} /><span>Use as the default Download CV on the website</span></label>
            </div>
            <div className="field"><label htmlFor="cv-order">Display order</label><input id="cv-order" type="number" value={editing.sort_order} onChange={(e) => set('sort_order', e.target.value)} /></div>
          </div>
          <div className="admin-editor-actions">
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save CV version'} {!busy && <Icon name="check" size={16} />}</button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)} disabled={busy}>Close</button>
          </div>
        </form>
      )}

      <section className="admin-card">
        <div className="admin-card-head"><h2>CV versions</h2><span className="admin-muted">{items.length} total</span></div>
        {items.length === 0 ? <p className="admin-empty">No CV versions yet.</p> : (
          <div className="admin-list">
            {items.map((item, index) => (
              <div className="admin-list-row" key={item.id}>
                <span className="admin-list-index">{String(index + 1).padStart(2, '0')}</span>
                <div className="admin-list-main">
                  <strong>{item.title}</strong>
                  <span>{item.cv_type}</span>
                  <small>{item.media_id ? 'File attached' : 'No file attached'}{item.is_public ? ' · public allowed' : ' · private'}</small>
                </div>
                <div className="admin-list-actions">
                  {item.is_default && item.is_public && <span className="admin-pill is-featured">Public default</span>}
                  {item.is_default && !item.is_public && <span className="admin-pill">Private default</span>}
                  {item.media_id && <a href={`/api/admin/media/${item.media_id}`} target="_blank" rel="noopener noreferrer" className="admin-icon-btn" aria-label="Open CV file"><Icon name="eye" size={16} /></a>}
                  {!(item.is_default && item.is_public) && item.media_id && (
                    <button type="button" className="admin-pill" onClick={() => makeDefault(item)} title="Make this the public default CV">Make public default</button>
                  )}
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
