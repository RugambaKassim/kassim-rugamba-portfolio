'use client';

import { useMemo, useState } from 'react';
import Icon from '@/components/Icon';
import { api, Notice } from './AdminKit';

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
}

const FILTERS = [
  ['all', 'All'],
  ['new', 'New'],
  ['read', 'Read'],
  ['archived', 'Archived'],
];

export default function InboxManager({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const counts = useMemo(() => ({
    all: items.length,
    new: items.filter((item) => item.status === 'new').length,
    read: items.filter((item) => item.status === 'read').length,
    archived: items.filter((item) => item.status === 'archived').length,
  }), [items]);

  const filtered = filter === 'all' ? items : items.filter((item) => item.status === filter);

  async function setStatus(item, status) {
    try {
      await api(`/api/admin/messages/${item.id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setItems((current) => current.map((entry) => (entry.id === item.id ? { ...entry, status } : entry)));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleOpen(item) {
    const next = openId === item.id ? null : item.id;
    setOpenId(next);
    if (next === item.id && item.status === 'new') await setStatus(item, 'read');
  }

  async function remove(item) {
    if (!window.confirm(`Delete the message from ${item.name}? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/messages/${item.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (openId === item.id) setOpenId(null);
      setMessage('Message deleted.');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Contact Inbox</p>
          <h1>Messages from visitors.</h1>
          <p>Every contact form message is saved here privately. New messages are marked automatically when you open them.</p>
        </div>
      </div>
      <Notice error={error} message={message} />

      <div className="admin-filter-tabs" role="tablist" aria-label="Filter messages">
        {FILTERS.map(([value, label]) => (
          <button key={value} type="button" role="tab" aria-selected={filter === value} className={filter === value ? 'is-active' : ''} onClick={() => setFilter(value)}>
            {label} <span>{counts[value]}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="admin-card"><p className="admin-empty">{items.length === 0 ? 'No messages yet. When a visitor sends the contact form, the message appears here.' : 'No messages in this view.'}</p></div>
      ) : (
        <div className="admin-inbox-list">
          {filtered.map((item) => {
            const open = openId === item.id;
            return (
              <article className={`admin-message ${open ? 'is-open' : ''} ${item.status === 'new' ? 'is-new' : ''}`} key={item.id}>
                <button type="button" className="admin-message-head" onClick={() => toggleOpen(item)} aria-expanded={open}>
                  <span className={`admin-message-dot status-${item.status}`} aria-hidden="true" />
                  <span className="admin-message-from">
                    <strong>{item.name}</strong>
                    <small>{item.email}{item.organization ? ` · ${item.organization}` : ''}</small>
                  </span>
                  <span className="admin-message-subject">
                    <strong>{item.subject}</strong>
                    <small>{item.subject_category}</small>
                  </span>
                  <span className="admin-message-side">
                    <small>{formatDate(item.created_at)}</small>
                    <em className={`admin-status status-${item.status}`}>{item.status}</em>
                  </span>
                  <Icon name={open ? 'minus' : 'plus'} size={17} />
                </button>
                {open && (
                  <div className="admin-message-body">
                    <p className="admin-message-text">{item.message}</p>
                    <div className="admin-message-actions">
                      <a className="btn btn-primary btn-small" href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`}><Icon name="mail" size={15} /> Reply by email</a>
                      {item.status !== 'read' && <button type="button" className="btn btn-outline btn-small" onClick={() => setStatus(item, 'read')}>Mark read</button>}
                      {item.status !== 'new' && <button type="button" className="btn btn-outline btn-small" onClick={() => setStatus(item, 'new')}>Mark new</button>}
                      {item.status !== 'archived' ? (
                        <button type="button" className="btn btn-outline btn-small" onClick={() => setStatus(item, 'archived')}>Archive</button>
                      ) : (
                        <button type="button" className="btn btn-outline btn-small" onClick={() => setStatus(item, 'read')}>Restore</button>
                      )}
                      <button type="button" className="btn btn-outline btn-small admin-btn-danger" onClick={() => remove(item)}><Icon name="trash" size={15} /> Delete</button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
