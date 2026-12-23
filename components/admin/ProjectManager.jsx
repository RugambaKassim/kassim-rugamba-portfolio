'use client';

import { useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import { AdminPageHead, api, linesToList, Notice, UploadField } from './AdminKit';

const ART_OPTIONS = [
  ['greenconnect', 'GreenConnect — botanical campus'],
  ['safe-mama', 'Safe Mama Africa — care and connection'],
  ['agrisimu', 'AgriSimu — greenhouse'],
  ['bridge', 'Bridge to Strength — book bridge'],
];

function emptyProject(sortOrder) {
  return {
    title: '', slug: '', role: '', category: '', program: '', stage: '', summary: '', description: '',
    features: '', contribution: '', cover_art: 'greenconnect', cover_media_id: null, gallery: [], documents: [],
    video_media_id: null, video_url: '', live_url: '', featured: false, status: 'draft', sort_order: sortOrder,
  };
}

function formFromProject(item) {
  return {
    id: item.id,
    title: item.title || '', slug: item.slug || '', role: item.role || '', category: item.category || '',
    program: item.program || '', stage: item.stage || '', summary: item.summary || '', description: item.description || '',
    features: (item.features || []).join('\n'), contribution: item.contribution || '',
    cover_art: item.cover_art || 'greenconnect', cover_media_id: item.cover_media_id || null,
    gallery: item.gallery || [], documents: item.documents || [], video_media_id: item.video_media_id || null,
    video_url: item.video_url || '', live_url: item.live_url || '', featured: Boolean(item.featured),
    status: item.status || 'draft', sort_order: item.sort_order || 0,
  };
}

function payloadFromProject(form) {
  return {
    title: form.title, slug: form.slug, role: form.role, category: form.category, program: form.program, stage: form.stage,
    summary: form.summary, description: form.description, features: linesToList(form.features), contribution: form.contribution,
    cover_art: form.cover_art, cover_media_id: form.cover_media_id || null, gallery: form.gallery, documents: form.documents,
    video_media_id: form.video_media_id || null, video_url: form.video_url, live_url: form.live_url,
    featured: Boolean(form.featured), status: form.status, sort_order: Number(form.sort_order) || 0,
  };
}

export default function ProjectManager({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const set = (key, value) => setEditing((current) => ({ ...current, [key]: value }));

  function startNew() {
    setEditing(emptyProject(items.length));
    setError('');
    setMessage('');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startEdit(item) {
    setEditing(formFromProject(item));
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
      if (editing.status === 'published' && (!editing.title.trim() || !editing.summary.trim())) {
        throw new Error('A published project needs a title and a short introduction.');
      }
      const isNew = !editing.id;
      const payload = payloadFromProject(editing);
      const data = await api(isNew ? '/api/admin/projects' : `/api/admin/projects/${editing.id}`, {
        method: isNew ? 'POST' : 'PATCH',
        body: JSON.stringify(payload),
      });
      setItems((current) => {
        const next = isNew ? [...current, data.item] : current.map((item) => (item.id === data.item.id ? data.item : item));
        return next.sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      });
      setEditing(formFromProject(data.item));
      setMessage(isNew ? 'Project created. You can keep editing or close the editor.' : 'Project saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete “${item.title}” permanently? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/projects/${item.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setMessage('Project deleted.');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleStatus(item) {
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    if (nextStatus === 'published' && (!item.summary || !item.title)) {
      setError('Add a title and short introduction before publishing this project.');
      return;
    }
    try {
      const data = await api(`/api/admin/projects/${item.id}`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) });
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
      await Promise.all(ordered.map((item) => api(`/api/admin/projects/${item.id}`, { method: 'PATCH', body: JSON.stringify({ sort_order: item.sort_order }) })));
    } catch (err) {
      setError(err.message);
    }
  }

  function addGallery(ids) {
    const list = Array.isArray(ids) ? ids : [ids];
    setEditing((current) => ({ ...current, gallery: [...current.gallery, ...list.filter((id) => id && !current.gallery.includes(id))] }));
  }

  function addDocuments(ids, media) {
    const uploaded = Array.isArray(media) ? media : [media];
    setEditing((current) => ({
      ...current,
      documents: [...current.documents, ...uploaded.filter(Boolean).map((file) => ({ mediaId: file.id, title: file.original_name || 'Supporting document' }))],
    }));
  }

  return (
    <>
      <AdminPageHead
        title="Projects"
        description="Manage the Selected Work showcase, individual project pages, galleries and supporting documents."
        action={<button type="button" className="btn btn-primary btn-small" onClick={startNew}><Icon name="plus" size={16} /> New project</button>}
      />
      <Notice error={error} message={message} />

      {editing && (
        <form className="admin-card admin-editor" onSubmit={save}>
          <div className="admin-card-head">
            <h2>{editing.id ? 'Edit project' : 'New project'}</h2>
            <div className="admin-head-actions">
              {editing.id && items.find((item) => item.id === editing.id)?.status === 'published' && (
                <Link href={`/projects/${items.find((item) => item.id === editing.id)?.slug}`} target="_blank" className="admin-text-link">View page <Icon name="arrowUpRight" size={14} /></Link>
              )}
              <button type="button" className="admin-icon-btn" onClick={() => setEditing(null)} aria-label="Close editor"><Icon name="close" size={18} /></button>
            </div>
          </div>

          <div className="admin-form-grid">
            <div className="field admin-field-wide"><label htmlFor="project-title">Project title *</label><input id="project-title" value={editing.title} onChange={(e) => set('title', e.target.value)} required /></div>
            <div className="field"><label htmlFor="project-slug">URL slug</label><input id="project-slug" value={editing.slug} onChange={(e) => set('slug', e.target.value)} placeholder="Created from the title when empty" /></div>
            <div className="field"><label htmlFor="project-role">My role</label><input id="project-role" value={editing.role} onChange={(e) => set('role', e.target.value)} /></div>
            <div className="field"><label htmlFor="project-category">Category</label><input id="project-category" value={editing.category} onChange={(e) => set('category', e.target.value)} /></div>
            <div className="field"><label htmlFor="project-program">Program or partner</label><input id="project-program" value={editing.program} onChange={(e) => set('program', e.target.value)} /></div>
            <div className="field"><label htmlFor="project-stage">Development stage</label><input id="project-stage" value={editing.stage} onChange={(e) => set('stage', e.target.value)} /></div>
            <div className="field"><label htmlFor="project-status">Status</label>
              <select id="project-status" value={editing.status} onChange={(e) => set('status', e.target.value)}>
                <option value="draft">Draft — hidden from visitors</option>
                <option value="published">Published</option>
                <option value="archived">Archived — hidden from visitors</option>
              </select>
            </div>
            <div className="field admin-field-wide"><label htmlFor="project-summary">Short introduction *</label><textarea id="project-summary" rows={3} value={editing.summary} onChange={(e) => set('summary', e.target.value)} /></div>
            <div className="field admin-field-wide"><label htmlFor="project-description">Full description</label><textarea id="project-description" rows={7} value={editing.description} onChange={(e) => set('description', e.target.value)} /></div>
            <div className="field admin-field-wide"><label htmlFor="project-features">Main features</label><p className="admin-help">One feature per line.</p><textarea id="project-features" rows={6} value={editing.features} onChange={(e) => set('features', e.target.value)} /></div>
            <div className="field admin-field-wide"><label htmlFor="project-contribution">My contribution</label><textarea id="project-contribution" rows={4} value={editing.contribution} onChange={(e) => set('contribution', e.target.value)} /></div>

            <div className="field"><label htmlFor="project-art">Built-in illustration</label>
              <select id="project-art" value={editing.cover_art} onChange={(e) => set('cover_art', e.target.value)}>
                {ART_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <p className="admin-help">Used when no project image is uploaded. The website labels it as a concept illustration.</p>
            </div>
            <div className="admin-field-wide">
              <UploadField label="Project cover image" value={editing.cover_media_id} onChange={(id) => set('cover_media_id', id)} allowed="image" image help="Upload an authentic project image or screenshot. It replaces the concept illustration. Up to 20 MB." />
            </div>

            <div className="admin-field-wide admin-subsection">
              <span className="admin-field-label">Image gallery</span>
              {editing.gallery.length > 0 && (
                <div className="admin-media-grid">
                  {editing.gallery.map((id, index) => (
                    <div className="admin-media-tile" key={id}>
                      <img src={`/api/admin/media/${id}`} alt={`Gallery image ${index + 1}`} />
                      <button type="button" className="admin-media-remove" onClick={() => set('gallery', editing.gallery.filter((entry) => entry !== id))} aria-label="Remove image"><Icon name="close" size={14} /></button>
                    </div>
                  ))}
                </div>
              )}
              <UploadField label="Add gallery images" value={null} onChange={addGallery} allowed="image" multiple help="Choose one or several images. They are added to the gallery when the upload finishes." />
            </div>

            <div className="admin-field-wide admin-subsection">
              <span className="admin-field-label">Supporting documents</span>
              {editing.documents.length > 0 && (
                <div className="admin-doc-list">
                  {editing.documents.map((doc, index) => (
                    <div className="admin-doc-row" key={`${doc.mediaId}-${index}`}>
                      <input value={doc.title} onChange={(e) => set('documents', editing.documents.map((entry, i) => (i === index ? { ...entry, title: e.target.value } : entry)))} aria-label="Document title" />
                      <a href={`/api/admin/media/${doc.mediaId}`} target="_blank" rel="noopener noreferrer" className="admin-icon-btn" aria-label="Open document"><Icon name="eye" size={16} /></a>
                      <button type="button" className="admin-icon-btn is-danger" onClick={() => set('documents', editing.documents.filter((_, i) => i !== index))} aria-label="Remove document"><Icon name="trash" size={16} /></button>
                    </div>
                  ))}
                </div>
              )}
              <UploadField label="Add documents" value={null} onChange={addDocuments} allowed="document" multiple help="PDF, DOCX or TXT. Edit the titles above after upload." />
            </div>

            <div className="admin-field-wide admin-subsection">
              <span className="admin-field-label">Project video</span>
              <UploadField label="Upload demonstration video" value={editing.video_media_id} onChange={(id) => set('video_media_id', id)} allowed="video" help="MP4 or WebM, up to 80 MB. An uploaded video takes priority over the external link." />
              <div className="field"><label htmlFor="project-video-url">External video link (optional)</label><input id="project-video-url" value={editing.video_url} onChange={(e) => set('video_url', e.target.value)} placeholder="https://…" /></div>
            </div>

            <div className="field admin-field-wide"><label htmlFor="project-live">Live project link (optional)</label><input id="project-live" value={editing.live_url} onChange={(e) => set('live_url', e.target.value)} placeholder="https://…" /><p className="admin-help">Leave this empty when the project is still in development.</p></div>
            <div className="field"><label htmlFor="project-order">Display order</label><input id="project-order" type="number" value={editing.sort_order} onChange={(e) => set('sort_order', e.target.value)} /></div>
            <label className="admin-check"><input type="checkbox" checked={editing.featured} onChange={(e) => set('featured', e.target.checked)} /><span>Feature this project on the homepage</span></label>
          </div>

          <div className="admin-editor-actions">
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save project'} {!busy && <Icon name="check" size={16} />}</button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)} disabled={busy}>Close</button>
          </div>
        </form>
      )}

      <section className="admin-card">
        <div className="admin-card-head"><h2>All projects</h2><span className="admin-muted">{items.length} total</span></div>
        {items.length === 0 ? <p className="admin-empty">No projects yet.</p> : (
          <div className="admin-project-list">
            {items.map((item, index) => (
              <div className="admin-project-row" key={item.id}>
                <img src={item.cover} alt="" className="admin-project-thumb" />
                <div className="admin-list-main">
                  <strong>{item.title}</strong>
                  <span>{item.role}{item.category ? ` · ${item.category}` : ''}</span>
                  <small>{item.stage || 'No stage set'}</small>
                </div>
                <div className="admin-list-actions">
                  {item.featured && <span className="admin-pill is-featured">Featured</span>}
                  <button type="button" className={`admin-pill ${item.status === 'published' ? 'is-on' : ''}`} onClick={() => toggleStatus(item)} title="Click to change visibility">
                    {item.status === 'published' ? 'Published' : item.status === 'archived' ? 'Archived' : 'Draft'}
                  </button>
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
