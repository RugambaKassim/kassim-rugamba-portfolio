'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import { api, Notice } from './AdminKit';

const GROUPS = {
  homepage: {
    title: 'Homepage content',
    description: 'These lines appear in the hero, projects introduction, contact section and footer.',
    fields: [
      { key: 'hero_label', label: 'Hero introductory label', hint: 'Small text above your name.' },
      { key: 'projects_intro', label: 'Projects introduction', type: 'textarea' },
      { key: 'contact_intro', label: 'Contact introduction', type: 'textarea', hint: 'Separate paragraphs with an empty line.' },
      { key: 'footer_tagline', label: 'Footer tagline' },
    ],
  },
  appearance: {
    title: 'Website appearance',
    description: 'Adjust the accent colors. Keep strong contrast for readable text. Changes apply across the public website.',
    fields: [
      { key: 'accent_color', label: 'Primary accent — buttons and highlights', type: 'color' },
      { key: 'forest_color', label: 'Forest green — environmental accents', type: 'color' },
      { key: 'gold_color', label: 'Antique gold — rules and details', type: 'color' },
    ],
  },
  settings: {
    title: 'Website title and description',
    description: 'The site title and description are used in browser tabs and link previews.',
    fields: [
      { key: 'site_title', label: 'Website title' },
      { key: 'site_description', label: 'Website description', type: 'textarea' },
    ],
  },
};

export default function SettingsForm({ mode, initial }) {
  const group = GROUPS[mode];
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const payload = {};
      group.fields.forEach((field) => {
        payload[field.key] = form[field.key] || '';
      });
      await api('/api/admin/settings', { method: 'PATCH', body: JSON.stringify(payload) });
      setMessage('Changes saved.');
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const palette = [form.accent_color, form.forest_color, form.gold_color].filter(Boolean);

  return (
    <form className="admin-form" onSubmit={save}>
      <Notice error={error} message={message} />
      <section className="admin-card">
        <div className="admin-card-head">
          <h2>{group.title}</h2>
          <span className="admin-muted">{group.description}</span>
        </div>
        <div className="admin-form-grid">
          {group.fields.map((field) => (
            <div className={`field admin-field-wide ${field.type === 'color' ? 'is-color' : ''}`} key={field.key}>
              <label htmlFor={`setting-${field.key}`}>{field.label}</label>
              {field.hint && <p className="admin-help">{field.hint}</p>}
              {field.type === 'textarea' ? (
                <textarea id={`setting-${field.key}`} rows={field.key === 'contact_intro' ? 8 : 4} value={form[field.key] || ''} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} />
              ) : field.type === 'color' ? (
                <div className="admin-color-input">
                  <input type="color" value={form[field.key] || '#762b3b'} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} aria-label={`${field.label} color picker`} />
                  <input id={`setting-${field.key}`} value={form[field.key] || ''} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} maxLength={7} pattern="^#[0-9a-fA-F]{6}$" />
                </div>
              ) : (
                <input id={`setting-${field.key}`} value={form[field.key] || ''} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} maxLength={200} />
              )}
            </div>
          ))}
        </div>
        {mode === 'appearance' && (
          <div className="admin-palette-preview" aria-hidden="true">
            {palette.map((color) => <span key={color} style={{ background: color }} />)}
            <div className="admin-palette-sample"><span>KR.</span><p>Science. Ideas. Innovation. Humanity.</p></div>
          </div>
        )}
      </section>
      <div className="admin-save-bar">
        <button type="submit" className="btn btn-primary btn-large" disabled={busy}>
          {busy ? 'Saving…' : 'Save changes'} {!busy && <Icon name="check" size={17} />}
        </button>
      </div>
    </form>
  );
}
