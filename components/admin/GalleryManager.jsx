'use client';

import { useRef, useState } from 'react';
import Icon from '@/components/Icon';
import { AdminPageHead, api, Notice, UploadField } from './AdminKit';

const CATEGORIES = [
  'Academic life', 'Research', 'Entrepreneurship', 'International experiences', 'Conferences',
  'Leadership', 'Community engagement', 'Football', 'Personal moments',
];

function emptyItem(mediaType, sortOrder) {
  return { title: '', caption: '', category: 'Personal moments', media_type: mediaType, date_taken: '', media_id: null, focal_point: '50% 50%', sort_order: sortOrder, published: true };
}

function formFromItem(item) {
  return {
    id: item.id, title: item.title || '', caption: item.caption || '', category: item.category || 'Personal moments',
    media_type: item.media_type || 'image', date_taken: item.date_taken || '', media_id: item.media_id || null,
    focal_point: item.focal_point || '50% 50%', sort_order: item.sort_order || 0, published: Boolean(item.published),
  };
}

export default function GalleryManager({ mediaType, initialItems }) {
  const isVideo = mediaType === 'video';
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
    setEditing(emptyItem(mediaType, items.length));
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
      if (!editing.media_id) throw new Error(`Upload a ${isVideo ? 'video' : 'photograph'} first.`);
      const isNew = !editing.id;
      const payload = {
        title: editing.title, caption: editing.caption, category: editing.category, media_type: mediaType,
        date_taken: editing.date_taken, media_id: editing.media_id, focal_point: isVideo ? '50% 50%' : editing.focal_point,
        sort_order: Number(editing.sort_order) || 0, published: Boolean(editing.published),
      };
      const data = await api(isNew ? '/api/admin/gallery' : `/api/admin/gallery/${editing.id}`, { method: isNew ? 'POST' : 'PATCH', body: JSON.stringify(payload) });
      setItems((current) => {
        const next = isNew ? [...current, data.item] : current.map((item) => (item.id === data.item.id ? data.item : item));
        return next.sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      });
      setEditing(formFromItem(data.item));
      setMessage(isNew ? 'Added to the gallery.' : 'Gallery item saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Remove this ${isVideo ? 'video' : 'photograph'} from the gallery?`)) return;
    try {
      await api(`/api/admin/gallery/${item.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setMessage('Removed from the gallery.');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function togglePublished(item) {
    try {
      const data = await api(`/api/admin/gallery/${item.id}`, { method: 'PATCH', body: JSON.stringify({ published: !item.published }) });
      setItems((current) => current.map((entry) => (entry.id === item.id ? data.item : entry)));
      if (editing?.id === item.id) set('published', data.item.published);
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
      await Promise.all(ordered.map((item) => api(`/api/admin/gallery/${item.id}`, { method: 'PATCH', body: JSON.stringify({ sort_order: item.sort_order }) })));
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
        fd.append('allowed', isVideo ? 'video' : 'image');
        const uploaded = await api('/api/admin/upload', { method: 'POST', body: fd });
        const title = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        const data = await api('/api/admin/gallery', {
          method: 'POST',
          body: JSON.stringify({ title, category: 'Personal moments', media_type: mediaType, media_id: uploaded.media.id, sort_order: items.length + added, published: false }),
        });
        created.push(data.item);
        added += 1;
      }
      setItems((current) => [...current, ...created].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id));
      setMessage(`${added} ${isVideo ? 'video' : 'photograph'}${added === 1 ? '' : 's'} uploaded as hidden drafts. Open each item to add a caption and category, then publish it.`);
    } catch (err) {
      setError(added ? `${added} uploaded, then an error occurred: ${err.message}` : err.message);
    } finally {
      setBulkBusy(false);
    }
  }

  return (
    <>
      <AdminPageHead
        title={isVideo ? 'Videos' : 'Photography'}
        description={isVideo ? 'Upload and caption authentic video moments for the gallery.' : 'Upload authentic photographs for the Moments & Experiences gallery. Use only real photographs from your own activities.'}
        action={
          <div className="admin-head-actions">
            <input ref={bulkRef} type="file" accept={isVideo ? '.mp4,.webm' : '.jpg,.jpeg,.png,.webp'} multiple className="admin-sr-input" tabIndex={-1} onChange={bulkUpload} />
            <button type="button" className="btn btn-outline btn-small" onClick={() => bulkRef.current?.click()} disabled={bulkBusy}><Icon name="upload" size={15} /> {bulkBusy ? 'Uploading…' : `Bulk upload ${isVideo ? 'videos' : 'photos'}`}</button>
            <button type="button" className="btn btn-primary btn-small" onClick={startNew}><Icon name="plus" size={16} /> New {isVideo ? 'video' : 'photo'}</button>
          </div>
        }
      />
      <Notice error={error} message={message} />

      {editing && (
        <form className="admin-card admin-editor" onSubmit={save}>
          <div className="admin-card-head">
            <h2>{editing.id ? `Edit ${isVideo ? 'video' : 'photograph'}` : `New ${isVideo ? 'video' : 'photograph'}`}</h2>
            <button type="button" className="admin-icon-btn" onClick={() => setEditing(null)} aria-label="Close editor"><Icon name="close" size={18} /></button>
          </div>
          <div className="admin-form-grid">
            <div className="admin-field-wide">
              <UploadField
                label={isVideo ? 'Video file *' : 'Photograph *'}
                value={editing.media_id}
                onChange={(id) => set('media_id', id)}
                allowed={mediaType}
                help={isVideo ? 'MP4 or WebM, up to 80 MB. It plays in the gallery lightbox.' : 'JPG, PNG, WebP or GIF, up to 20 MB. Choose real photographs only.'}
              />
            </div>
            <div className="field"><label htmlFor="gallery-title">Title</label><input id="gallery-title" value={editing.title} onChange={(e) => set('title', e.target.value)} /></div>
            <div className="field"><label htmlFor="gallery-category">Category</label><select id="gallery-category" value={editing.category} onChange={(e) => set('category', e.target.value)}>{CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></div>
            <div className="field admin-field-wide"><label htmlFor="gallery-caption">Caption</label><textarea id="gallery-caption" rows={3} value={editing.caption} onChange={(e) => set('caption', e.target.value)} /></div>
            <div className="field"><label htmlFor="gallery-date">Date (optional)</label><input id="gallery-date" value={editing.date_taken} onChange={(e) => set('date_taken', e.target.value)} placeholder="2026 or 2026-10-19" /></div>
            {!isVideo && (
              <div className="field"><label htmlFor="gallery-focal">Image focal point</label><input id="gallery-focal" value={editing.focal_point} onChange={(e) => set('focal_point', e.target.value)} placeholder="50% 50%" /><p className="admin-help">Two percentages, for example 50% 30% to keep faces near the top.</p></div>
            )}
            <div className="field"><label htmlFor="gallery-order">Display order</label><input id="gallery-order" type="number" value={editing.sort_order} onChange={(e) => set('sort_order', e.target.value)} /></div>
            <label className="admin-check"><input type="checkbox" checked={editing.published} onChange={(e) => set('published', e.target.checked)} /><span>Show in the public gallery</span></label>
          </div>
          <div className="admin-editor-actions">
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'} {!busy && <Icon name="check" size={16} />}</button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)} disabled={busy}>Close</button>
          </div>
        </form>
      )}

      <section className="admin-card">
        <div className="admin-card-head"><h2>Gallery items</h2><span className="admin-muted">{items.filter((item) => item.published).length} public · {items.length} total</span></div>
        {items.length === 0 ? <p className="admin-empty">No {isVideo ? 'videos' : 'photographs'} yet. Upload authentic media to start the gallery.</p> : (
          <div className="admin-gallery-manage">
            {items.map((item, index) => (
              <div className="admin-gallery-card" key={item.id}>
                <div className="admin-gallery-thumb">
                  {item.media_id && (isVideo ? <video src={`/api/admin/media/${item.media_id}`} muted preload="metadata" /> : <img src={`/api/admin/media/${item.media_id}`} alt="" style={{ objectPosition: item.focal_point || '50% 50%' }} />)}
                </div>
                <div className="admin-gallery-info">
                  <strong>{item.title || item.category}</strong>
                  <span>{item.category}{item.date_taken ? ` · ${item.date_taken}` : ''}</span>
                  {item.caption && <p>{item.caption}</p>}
                </div>
                <div className="admin-gallery-actions">
                  <button type="button" className={`admin-pill ${item.published ? 'is-on' : ''}`} onClick={() => togglePublished(item)}>{item.published ? 'Public' : 'Hidden'}</button>
                  <button type="button" className="admin-icon-btn" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up"><Icon name="arrowLeft" size={15} className="rotate-up" /></button>
                  <button type="button" className="admin-icon-btn" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Move down"><Icon name="arrowRight" size={15} className="rotate-down" /></button>
                  <button type="button" className="admin-icon-btn" onClick={() => startEdit(item)} aria-label={`Edit ${item.title || item.category}`}><Icon name="edit" size={16} /></button>
                  <button type="button" className="admin-icon-btn is-danger" onClick={() => remove(item)} aria-label={`Delete ${item.title || item.category}`}><Icon name="trash" size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
