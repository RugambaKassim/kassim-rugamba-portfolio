'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import { api, Notice, UploadField } from './AdminKit';

const TEXT_FIELDS = [
  ['name', 'Full name'],
  ['headline', 'Professional headline'],
  ['email', 'Email address'],
  ['linkedin', 'LinkedIn URL'],
  ['researchgate', 'ResearchGate URL'],
];

const LONG_FIELDS = [
  ['intro', 'Homepage introduction', 'Two short paragraphs. Leave one blank line between them.'],
  ['bio1', 'Biography — paragraph 1'],
  ['bio2', 'Biography — paragraph 2'],
  ['bio3', 'Biography — paragraph 3'],
  ['bio4', 'Biography — paragraph 4'],
  ['bio5', 'Biography — paragraph 5'],
  ['ambition', 'Professional ambition'],
];

export default function ProfileForm({ initial }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const payload = {};
      [...TEXT_FIELDS.map(([key]) => key), ...LONG_FIELDS.map(([key]) => key), 'portrait_media_id'].forEach((key) => {
        payload[key] = form[key] ?? '';
      });
      if (!payload.portrait_media_id) payload.portrait_media_id = null;
      await api('/api/admin/profile', { method: 'PATCH', body: JSON.stringify(payload) });
      setMessage('Profile saved. The public website now uses these details.');
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-form" onSubmit={save}>
      <Notice error={error} message={message} />

      <section className="admin-card">
        <div className="admin-card-head">
          <h2>Portrait</h2>
        </div>
        <div className="admin-profile-portrait">
          <div className="admin-profile-portrait-preview">
            {form.portrait_media_id ? (
              <img src={`/api/admin/media/${form.portrait_media_id}`} alt="Profile portrait preview" />
            ) : (
              <div className="admin-portrait-empty"><span>KR.</span><small>No portrait uploaded</small></div>
            )}
          </div>
          <div className="admin-profile-portrait-controls">
            <UploadField
              label="Homepage portrait"
              value={form.portrait_media_id}
              onChange={(id) => set('portrait_media_id', id)}
              allowed="image"
              image
              help="Upload a vertical or square professional photograph. JPG, PNG, WebP or GIF, up to 20 MB. The original monogram panel stays on the site until you upload a portrait."
            />
            <p className="admin-help">The image is stored privately and served through the website. Replacing it preserves your uploaded original.</p>
          </div>
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card-head"><h2>Identity and links</h2></div>
        <div className="admin-form-grid">
          {TEXT_FIELDS.map(([key, label]) => (
            <div className="field" key={key}>
              <label htmlFor={`profile-${key}`}>{label}</label>
              <input id={`profile-${key}`} value={form[key] || ''} onChange={(e) => set(key, e.target.value)} />
            </div>
          ))}
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card-head">
          <h2>Biography and homepage copy</h2>
          <span className="admin-muted">Use empty lines to separate paragraphs</span>
        </div>
        <div className="admin-form-grid">
          {LONG_FIELDS.map(([key, label, help]) => (
            <div className={`field admin-field-wide ${key === 'intro' || key.startsWith('bio') ? 'is-tall' : ''}`} key={key}>
              <label htmlFor={`profile-${key}`}>{label}</label>
              {help && <p className="admin-help">{help}</p>}
              <textarea id={`profile-${key}`} rows={key === 'intro' ? 6 : key.startsWith('bio') ? 4 : 3} value={form[key] || ''} onChange={(e) => set(key, e.target.value)} />
            </div>
          ))}
        </div>
      </section>

      <div className="admin-save-bar">
        <button type="submit" className="btn btn-primary btn-large" disabled={busy}>
          {busy ? 'Saving…' : 'Save profile'} {!busy && <Icon name="check" size={17} />}
        </button>
        <span className="admin-muted">Education and experience are managed in their own sections.</span>
      </div>
    </form>
  );
}
