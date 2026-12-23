'use client';

import { useRef, useState } from 'react';
import Icon from '@/components/Icon';
import { AdminPageHead, api, Notice, UploadField } from './AdminKit';

const CATEGORIES = [
  'MIT Open Learning', 'Artificial Intelligence', 'Data Science', 'Programming', 'Leadership',
  'Entrepreneurship', 'Sustainability', 'Languages', 'Academic Recognition',
];

function emptyCertificate(sortOrder) {
  return {
    title: '', institution: '', awarded_date: '', credential_id: '', verify_url: '', verify_public: false,
    category: 'Academic Recognition', file_id: null, private_file_id: null, download_enabled: true, is_public: false, sort_order: sortOrder,
  };
}

function formFromItem(item) {
  return {
    id: item.id,
    title: item.title || '', institution: item.institution || '', awarded_date: item.awarded_date || '',
    credential_id: item.credential_id || '', verify_url: item.verify_url || '', verify_public: Boolean(item.verify_public),
    category: item.category || 'Academic Recognition', file_id: item.file_id || null, private_file_id: item.private_file_id || null,
    download_enabled: Boolean(item.download_enabled), is_public: Boolean(item.is_public), sort_order: item.sort_order || 0,
    file_mime: item.file_mime || '', has_private_file: Boolean(item.private_file_id),
  };
}

export default function CertificateManager({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const bulkRef = useRef(null);
  const set = (key, value) => setEditing((current) => ({ ...current, [key]: value }));

  function scrollTop() {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startNew() {
    setEditing(emptyCertificate(items.length));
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
      if (!editing.title.trim()) throw new Error('Certificate title is required.');
      const isNew = !editing.id;
      const payload = {
        title: editing.title, institution: editing.institution, awarded_date: editing.awarded_date,
        credential_id: editing.credential_id, verify_url: editing.verify_url, verify_public: Boolean(editing.verify_public),
        category: editing.category, file_id: editing.file_id || null, private_file_id: editing.private_file_id || null,
        download_enabled: Boolean(editing.download_enabled), is_public: Boolean(editing.is_public), sort_order: Number(editing.sort_order) || 0,
      };
      const data = await api(isNew ? '/api/admin/certificates' : `/api/admin/certificates/${editing.id}`, { method: isNew ? 'POST' : 'PATCH', body: JSON.stringify(payload) });
      setItems((current) => {
        const next = isNew ? [...current, data.item] : current.map((item) => (item.id === data.item.id ? data.item : item));
        return next.sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      });
      setEditing(formFromItem(data.item));
      setMessage(isNew ? 'Credential created.' : 'Credential saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete the credential record “${item.title}”? Uploaded media files stay in storage but are no longer linked.`)) return;
    try {
      await api(`/api/admin/certificates/${item.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setMessage('Credential deleted.');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function togglePublic(item) {
    try {
      const data = await api(`/api/admin/certificates/${item.id}`, { method: 'PATCH', body: JSON.stringify({ is_public: !item.is_public }) });
      setItems((current) => current.map((entry) => (entry.id === item.id ? data.item : entry)));
      if (editing?.id === item.id) setEditing(formFromItem(data.item));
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
      await Promise.all(ordered.map((item) => api(`/api/admin/certificates/${item.id}`, { method: 'PATCH', body: JSON.stringify({ sort_order: item.sort_order }) })));
    } catch (err) {
      setError(err.message);
    }
  }

  async function bulkUpload(event) {
    const files = Array.from(event.target.files || []);
    if (bulkRef.current) bulkRef.current.value = '';
    if (!files.length) return;
    setBulkBusy(true);
    setError('');
    setMessage('');
    let added = 0;
    try {
      const created = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('allowed', 'image,document');
        const uploaded = await api('/api/admin/upload', { method: 'POST', body: fd });
        const title = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Untitled credential';
        const data = await api('/api/admin/certificates', {
          method: 'POST',
          body: JSON.stringify({ title, category: 'Academic Recognition', file_id: uploaded.media.id, is_public: false, download_enabled: true, sort_order: items.length + added }),
        });
        created.push(data.item);
        added += 1;
      }
      setItems((current) => [...current, ...created].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id));
      setMessage(`${added} credential ${added === 1 ? 'record' : 'records'} added as private drafts. Open each one to add the institution, date and category, then make it public.`);
    } catch (err) {
      setError(added ? `${added} added, then an error occurred: ${err.message}` : err.message);
    } finally {
      setBulkBusy(false);
    }
  }

  return (
    <>
      <AdminPageHead
        title="Certificates"
        description="Manage the credential gallery. Upload a public document, keep original score-bearing files private, and control visibility for each record."
        action={
          <div className="admin-head-actions">
            <input ref={bulkRef} type="file" accept=".pdf,.docx,.png,.jpg,.jpeg,.webp" multiple className="admin-sr-input" tabIndex={-1} onChange={bulkUpload} />
            <button type="button" className="btn btn-outline btn-small" onClick={() => bulkRef.current?.click()} disabled={bulkBusy}><Icon name="upload" size={15} /> {bulkBusy ? 'Uploading…' : 'Bulk upload documents'}</button>
            <button type="button" className="btn btn-primary btn-small" onClick={startNew}><Icon name="plus" size={16} /> New credential</button>
          </div>
        }
      />
      <Notice error={error} message={message} />

      {editing && (
        <form className="admin-card admin-editor" onSubmit={save}>
          <div className="admin-card-head">
            <h2>{editing.id ? 'Edit credential' : 'New credential'}</h2>
            <button type="button" className="admin-icon-btn" onClick={() => setEditing(null)} aria-label="Close editor"><Icon name="close" size={18} /></button>
          </div>
          <div className="admin-form-grid">
            <div className="field admin-field-wide"><label htmlFor="cert-title">Certificate or credential title *</label><input id="cert-title" value={editing.title} onChange={(e) => set('title', e.target.value)} required /></div>
            <div className="field"><label htmlFor="cert-institution">Issuing institution</label><input id="cert-institution" value={editing.institution} onChange={(e) => set('institution', e.target.value)} /></div>
            <div className="field"><label htmlFor="cert-category">Category</label><select id="cert-category" value={editing.category} onChange={(e) => set('category', e.target.value)}>{CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></div>
            <div className="field"><label htmlFor="cert-date">Award date</label><input id="cert-date" type="date" value={editing.awarded_date} onChange={(e) => set('awarded_date', e.target.value)} /></div>
            <div className="field"><label htmlFor="cert-id">Credential ID</label><input id="cert-id" value={editing.credential_id} onChange={(e) => set('credential_id', e.target.value)} /></div>
            <div className="field admin-field-wide"><label htmlFor="cert-verify">Official verification URL</label><input id="cert-verify" value={editing.verify_url} onChange={(e) => set('verify_url', e.target.value)} placeholder="https://…" /><p className="admin-help">Stored privately until you enable the public verification toggle below.</p></div>

            <div className="admin-field-wide admin-subsection">
              <span className="admin-field-label">Public document</span>
              <UploadField label="Certificate file shown to visitors" value={editing.file_id} onChange={(id) => set('file_id', id)} allowed="image,document" accept=".pdf,.png,.jpg,.jpeg,.webp" help="PDF, PNG, JPG or WebP. For English C1 Advanced, upload a permanently score-redacted copy here. Do not use a visual overlay to hide marks." />
            </div>

            <div className="admin-field-wide admin-subsection">
              <span className="admin-field-label">Private original</span>
              <UploadField label="Original file for your records only" value={editing.private_file_id} onChange={(id) => set('private_file_id', id)} allowed="image,document" accept=".pdf,.png,.jpg,.jpeg,.webp" help="This file is never served to visitors. It is only available through your signed-in dashboard." />
            </div>

            <div className="admin-field-wide admin-toggle-grid">
              <label className="admin-check"><input type="checkbox" checked={editing.is_public} onChange={(e) => set('is_public', e.target.checked)} /><span>Show this credential on the public website</span></label>
              <label className="admin-check"><input type="checkbox" checked={editing.verify_public} onChange={(e) => set('verify_public', e.target.checked)} /><span>Show the official verification button publicly</span></label>
              <label className="admin-check"><input type="checkbox" checked={editing.download_enabled} onChange={(e) => set('download_enabled', e.target.checked)} /><span>Allow visitors to download the public document</span></label>
              <p className="admin-help admin-field-wide">Privacy note: only enable the verification link when the public page will not reveal scores or other private results.</p>
            </div>
            <div className="field"><label htmlFor="cert-order">Display order</label><input id="cert-order" type="number" value={editing.sort_order} onChange={(e) => set('sort_order', e.target.value)} /></div>
          </div>
          <div className="admin-editor-actions">
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save credential'} {!busy && <Icon name="check" size={16} />}</button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)} disabled={busy}>Close</button>
          </div>
        </form>
      )}

      <section className="admin-card">
        <div className="admin-card-head"><h2>All credentials</h2><span className="admin-muted">{items.filter((item) => item.is_public).length} public · {items.length} total</span></div>
        {items.length === 0 ? <p className="admin-empty">No credentials yet.</p> : (
          <div className="admin-list">
            {items.map((item, index) => (
              <div className="admin-list-row" key={item.id}>
                <span className="admin-list-index">{String(index + 1).padStart(2, '0')}</span>
                <div className="admin-cert-thumb">
                  {item.file_id && item.file_mime && item.file_mime.startsWith('image/') ? <img src={`/api/admin/media/${item.file_id}`} alt="" /> : <Icon name={item.file_id ? 'shield' : 'book'} size={20} />}
                </div>
                <div className="admin-list-main">
                  <strong>{item.title}</strong>
                  <span>{item.institution}{item.awarded_date ? ` · ${item.awarded_date}` : ''}</span>
                  <small>{item.file_id ? 'Public document attached' : 'No public document attached'}{item.has_private_file ? ' · private original stored' : ''}{item.verify_url && !item.verify_public ? ' · verification link private' : ''}</small>
                </div>
                <div className="admin-list-actions">
                  <button type="button" className={`admin-pill ${item.is_public ? 'is-on' : ''}`} onClick={() => togglePublic(item)} title="Click to change public visibility">{item.is_public ? 'Public' : 'Private'}</button>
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
