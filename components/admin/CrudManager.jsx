'use client';

import { useState } from 'react';
import Icon from '@/components/Icon';
import { AdminPageHead, api, linesToList, Notice, UploadField } from './AdminKit';

export const COLLECTION_FORMS = {
  education: {
    title: 'Education',
    eyebrow: 'Education',
    description: 'Academic institutions, degrees and periods shown on the homepage timeline.',
    singular: 'education entry',
    primary: 'institution',
    secondary: 'degree',
    meta: 'period',
    hasPublished: true,
    fields: [
      { name: 'institution', label: 'Institution', required: true },
      { name: 'degree', label: 'Degree or programme' },
      { name: 'period', label: 'Period', placeholder: '2025 – Present' },
      { name: 'description', label: 'Description', type: 'textarea', wide: true },
      { name: 'bullets', label: 'Detail lines', type: 'lines', wide: true, hint: 'One line per item.' },
      { name: 'sort_order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Show on website', type: 'checkbox', default: true },
    ],
  },
  experience: {
    title: 'Experience',
    eyebrow: 'Experience',
    description: 'Professional roles, responsibilities and optional supporting certificates.',
    singular: 'experience entry',
    primary: 'role',
    secondary: 'organization',
    meta: 'period',
    hasPublished: true,
    fields: [
      { name: 'role', label: 'Role', required: true },
      { name: 'organization', label: 'Organization' },
      { name: 'period', label: 'Period' },
      { name: 'summary', label: 'Summary', type: 'textarea', wide: true },
      { name: 'bullets', label: 'Responsibilities', type: 'lines', wide: true, hint: 'One responsibility per line.' },
      { name: 'certificate_media_id', label: 'Supporting certificate', type: 'upload', allowed: 'image,document', wide: true, help: 'Optional. The homepage shows a View certificate button when a file is attached.' },
      { name: 'sort_order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Show on website', type: 'checkbox', default: true },
    ],
  },
  leadership: {
    title: 'Leadership',
    eyebrow: 'Leadership',
    description: 'Roles, fellowships and community commitments in the leadership timeline.',
    singular: 'leadership entry',
    primary: 'role',
    secondary: 'organization',
    meta: 'period',
    hasPublished: true,
    fields: [
      { name: 'role', label: 'Role', required: true },
      { name: 'organization', label: 'Organization' },
      { name: 'period', label: 'Dates or period' },
      { name: 'description', label: 'Description', type: 'textarea', wide: true, hint: 'Adding details turns the timeline row into an expandable entry.' },
      { name: 'bullets', label: 'Responsibilities or highlights', type: 'lines', wide: true, hint: 'One line per item.' },
      { name: 'logo_media_id', label: 'Institutional logo', type: 'upload', allowed: 'image', image: true },
      { name: 'photo_media_id', label: 'Photograph', type: 'upload', allowed: 'image', image: true },
      { name: 'credential_media_id', label: 'Supporting credential', type: 'upload', allowed: 'image,document', wide: true, help: 'Shown as a link inside the expanded entry.' },
      { name: 'sort_order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Show on website', type: 'checkbox', default: true },
    ],
  },
  awards: {
    title: 'Awards',
    eyebrow: 'Awards & Recognition',
    description: 'Honours, selections and recognitions. Write short, factual descriptions.',
    singular: 'award',
    primary: 'title',
    secondary: 'description',
    meta: '',
    hasPublished: true,
    fields: [
      { name: 'title', label: 'Award or recognition', required: true, wide: true },
      { name: 'description', label: 'Short description', type: 'textarea', wide: true },
      { name: 'sort_order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Show on website', type: 'checkbox', default: true },
    ],
  },
  skills: {
    title: 'Skills',
    eyebrow: 'Skills & Expertise',
    description: 'Skill categories shown in the compact skills section.',
    singular: 'skill group',
    primary: 'category',
    secondary: 'skills',
    meta: '',
    hasPublished: false,
    fields: [
      { name: 'category', label: 'Category', required: true },
      { name: 'skills', label: 'Skills', hint: 'Separate skills with commas.', wide: true },
      { name: 'sort_order', label: 'Display order', type: 'number' },
    ],
  },
  languages: {
    title: 'Languages',
    eyebrow: 'Languages',
    description: 'Languages and proficiency levels.',
    singular: 'language',
    primary: 'name',
    secondary: 'level',
    meta: '',
    hasPublished: false,
    fields: [
      { name: 'name', label: 'Language', required: true },
      { name: 'level', label: 'Proficiency', placeholder: 'Native, C1 Advanced, Conversational…' },
      { name: 'sort_order', label: 'Display order', type: 'number' },
    ],
  },
};

function emptyForm(config, sortOrder) {
  const form = {};
  config.fields.forEach((field) => {
    if (field.type === 'checkbox') form[field.name] = Boolean(field.default);
    else if (field.type === 'number') form[field.name] = field.name === 'sort_order' ? sortOrder : 0;
    else form[field.name] = '';
  });
  return form;
}

function formFromItem(config, item) {
  const form = { id: item.id };
  config.fields.forEach((field) => {
    if (field.type === 'lines') form[field.name] = (item[field.name] || []).join('\n');
    else if (field.type === 'upload') form[field.name] = item[field.name] || null;
    else if (field.type === 'checkbox') form[field.name] = Boolean(item[field.name]);
    else form[field.name] = item[field.name] ?? '';
  });
  return form;
}

function payloadFromForm(config, form) {
  const payload = {};
  config.fields.forEach((field) => {
    const value = form[field.name];
    if (field.type === 'lines') payload[field.name] = linesToList(value);
    else if (field.type === 'number') payload[field.name] = Number(value) || 0;
    else if (field.type === 'checkbox') payload[field.name] = Boolean(value);
    else if (field.type === 'upload') payload[field.name] = value || null;
    else payload[field.name] = value ?? '';
  });
  return payload;
}

export default function CrudManager({ type, initialItems }) {
  const config = COLLECTION_FORMS[type];
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  function startNew() {
    setEditing(emptyForm(config, items.length));
    setError('');
    setMessage('');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startEdit(item) {
    setEditing(formFromItem(config, item));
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
      const payload = payloadFromForm(config, editing);
      const isNew = !editing.id;
      const url = isNew ? `/api/admin/collection/${type}` : `/api/admin/collection/${type}/${editing.id}`;
      const data = await api(url, { method: isNew ? 'POST' : 'PATCH', body: JSON.stringify(payload) });
      setItems((current) => {
        const next = isNew ? [...current, data.item] : current.map((item) => (item.id === data.item.id ? data.item : item));
        return next.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id - b.id);
      });
      setEditing(null);
      setMessage(isNew ? `${config.singular[0].toUpperCase()}${config.singular.slice(1)} added.` : 'Changes saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete this ${config.singular}? This cannot be undone.`)) return;
    setError('');
    setMessage('');
    try {
      await api(`/api/admin/collection/${type}/${item.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      setMessage('Deleted.');
    } catch (err) {
      setError(err.message);
    }
  }

  async function togglePublished(item) {
    if (!config.hasPublished) return;
    setError('');
    try {
      const data = await api(`/api/admin/collection/${type}/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ published: !item.published }),
      });
      setItems((current) => current.map((entry) => (entry.id === item.id ? data.item : entry)));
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
    setError('');
    try {
      await Promise.all(
        ordered.map((item) =>
          api(`/api/admin/collection/${type}/${item.id}`, { method: 'PATCH', body: JSON.stringify({ sort_order: item.sort_order }) })
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  function updateField(field, value) {
    setEditing((current) => ({ ...current, [field]: value }));
  }

  return (
    <>
      <AdminPageHead
        title={config.title}
        description={config.description}
        action={<button type="button" className="btn btn-primary btn-small" onClick={startNew}><Icon name="plus" size={16} /> Add {config.singular}</button>}
      />
      <Notice error={error} message={message} />

      {editing && (
        <form className="admin-card admin-editor" onSubmit={save}>
          <div className="admin-card-head">
            <h2>{editing.id ? `Edit ${config.singular}` : `New ${config.singular}`}</h2>
            <button type="button" className="admin-icon-btn" onClick={() => setEditing(null)} aria-label="Close editor"><Icon name="close" size={18} /></button>
          </div>
          <div className="admin-form-grid">
            {config.fields.map((field) => {
              if (field.type === 'checkbox') {
                return (
                  <label className="admin-check admin-field-wide" key={field.name}>
                    <input type="checkbox" checked={Boolean(editing[field.name])} onChange={(e) => updateField(field.name, e.target.checked)} />
                    <span>{field.label}</span>
                  </label>
                );
              }
              if (field.type === 'upload') {
                return (
                  <div className="admin-field-wide" key={field.name}>
                    <UploadField
                      label={field.label}
                      value={editing[field.name]}
                      onChange={(id) => updateField(field.name, id)}
                      allowed={field.allowed}
                      image={Boolean(field.image)}
                      help={field.help}
                    />
                  </div>
                );
              }
              return (
                <div className={`field ${field.wide ? 'admin-field-wide' : ''}`} key={field.name}>
                  <label htmlFor={`crud-${field.name}`}>{field.label}{field.required ? ' *' : ''}</label>
                  {field.hint && <p className="admin-help">{field.hint}</p>}
                  {field.type === 'textarea' ? (
                    <textarea id={`crud-${field.name}`} rows={4} required={field.required} value={editing[field.name] || ''} onChange={(e) => updateField(field.name, e.target.value)} />
                  ) : field.type === 'lines' ? (
                    <textarea id={`crud-${field.name}`} rows={5} value={editing[field.name] || ''} onChange={(e) => updateField(field.name, e.target.value)} />
                  ) : (
                    <input
                      id={`crud-${field.name}`}
                      type={field.type === 'number' ? 'number' : 'text'}
                      required={field.required}
                      placeholder={field.placeholder || ''}
                      value={editing[field.name] ?? ''}
                      onChange={(e) => updateField(field.name, e.target.value)}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="admin-editor-actions">
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'} {!busy && <Icon name="check" size={16} />}</button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)} disabled={busy}>Cancel</button>
          </div>
        </form>
      )}

      <section className="admin-card">
        <div className="admin-card-head">
          <h2>All entries</h2>
          <span className="admin-muted">{items.length} total</span>
        </div>
        {items.length === 0 ? (
          <p className="admin-empty">No entries yet. Use the add button to create the first one.</p>
        ) : (
          <div className="admin-list">
            {items.map((item, index) => (
              <div className="admin-list-row" key={item.id}>
                <span className="admin-list-index">{String(index + 1).padStart(2, '0')}</span>
                <div className="admin-list-main">
                  <strong>{item[config.primary]}</strong>
                  {config.secondary && item[config.secondary] && <span>{item[config.secondary]}</span>}
                  {config.meta && item[config.meta] && <small>{item[config.meta]}</small>}
                </div>
                <div className="admin-list-actions">
                  {config.hasPublished && (
                    <button type="button" className={`admin-pill ${item.published ? 'is-on' : ''}`} onClick={() => togglePublished(item)} title={item.published ? 'Visible on website. Click to hide.' : 'Hidden. Click to show.'}>
                      {item.published ? 'Published' : 'Hidden'}
                    </button>
                  )}
                  <button type="button" className="admin-icon-btn" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up"><Icon name="arrowLeft" size={15} className="rotate-up" /></button>
                  <button type="button" className="admin-icon-btn" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Move down"><Icon name="arrowRight" size={15} className="rotate-down" /></button>
                  <button type="button" className="admin-icon-btn" onClick={() => startEdit(item)} aria-label={`Edit ${item[config.primary]}`}><Icon name="edit" size={16} /></button>
                  <button type="button" className="admin-icon-btn is-danger" onClick={() => remove(item)} aria-label={`Delete ${item[config.primary]}`}><Icon name="trash" size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
