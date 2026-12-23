'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/Icon';

export async function api(url, options = {}) {
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
  });
  let data = {};
  try {
    data = await response.json();
  } catch {}
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
  return data;
}

export function Notice({ error, message }) {
  if (!error && !message) return null;
  return <p className={`admin-notice ${error ? 'is-error' : 'is-ok'}`} role={error ? 'alert' : 'status'}>{error || message}</p>;
}

export function linesToList(value) {
  return String(value || '').split('\n').map((line) => line.trim()).filter(Boolean);
}

export function listToLines(value) {
  return Array.isArray(value) ? value.join('\n') : '';
}

export function AdminPageHead({ title, description, action }) {
  return (
    <div className="admin-page-head">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function UploadField({ label = 'File', value, onChange, allowed = 'image', accept, help, image = false, multiple = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const acceptValue = accept || (allowed === 'image' ? '.jpg,.jpeg,.png,.webp,.gif' : allowed === 'video' ? '.mp4,.webm' : allowed === 'document' ? '.pdf,.docx,.txt' : '.pdf,.docx,.txt,.jpg,.jpeg,.png,.webp');
  const url = value ? `/api/admin/media/${value}` : null;
  const isImage = image || allowed === 'image';

  async function upload(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setBusy(true);
    setError('');
    try {
      if (files.length > 1 || multiple) {
        const uploaded = [];
        for (const file of files) {
          const fd = new FormData();
          fd.append('file', file);
          fd.append('allowed', allowed);
          const data = await api('/api/admin/upload', { method: 'POST', body: fd });
          uploaded.push(data.media);
        }
        onChange(uploaded.map((media) => media.id), uploaded);
      } else {
        const fd = new FormData();
        fd.append('file', files[0]);
        fd.append('allowed', allowed);
        const data = await api('/api/admin/upload', { method: 'POST', body: fd });
        onChange(data.media.id, data.media);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="admin-upload-field">
      <span className="admin-field-label">{label}</span>
      {help && <p className="admin-help">{help}</p>}
      {url && (
        <div className="admin-upload-current">
          {isImage && <img src={url} alt="Current upload preview" className="admin-upload-thumb" />}
          {allowed === 'video' && <video src={url} controls className="admin-upload-video" />}
          {!isImage && allowed !== 'video' && (
            <a href={url} target="_blank" rel="noopener noreferrer" className="admin-file-link"><Icon name="eye" size={15} /> View current file</a>
          )}
          <button type="button" className="admin-link-danger" onClick={() => onChange(null, null)}>Remove</button>
        </div>
      )}
      <div className="admin-upload-actions">
        <button type="button" className="btn btn-outline btn-small" onClick={() => inputRef.current?.click()} disabled={busy}>
          <Icon name="upload" size={15} /> {busy ? 'Uploading…' : value ? 'Replace file' : 'Upload file'}
        </button>
        <input ref={inputRef} type="file" accept={acceptValue} multiple={multiple} onChange={upload} className="admin-sr-input" tabIndex={-1} />
        <span className="admin-help-inline">{acceptValue.replaceAll(',', ' ')}</span>
      </div>
      {error && <p className="admin-inline-error" role="alert">{error}</p>}
    </div>
  );
}

export function RichTextEditor({ value, onChange, resetKey = 0 }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value || '<p></p>';
    }
  }, [resetKey]);

  function run(command, arg = null) {
    ref.current?.focus();
    try {
      document.execCommand(command, false, arg);
    } catch {}
    onChange(ref.current?.innerHTML || '');
  }

  return (
    <div className="rte">
      <div className="rte-toolbar" role="toolbar" aria-label="Text formatting">
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => run('bold')} title="Bold"><strong>B</strong></button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => run('italic')} title="Italic"><em>I</em></button>
        <span className="rte-sep" />
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => run('formatBlock', 'h2')} title="Heading 2">H2</button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => run('formatBlock', 'h3')} title="Heading 3">H3</button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => run('formatBlock', 'p')} title="Paragraph">P</button>
        <span className="rte-sep" />
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => run('formatBlock', 'blockquote')} title="Quote">“ ”</button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => run('insertUnorderedList')} title="Bullet list">• List</button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => run('insertHorizontalRule')} title="Divider">—</button>
      </div>
      <div
        className="rte-area"
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={() => onChange(ref.current?.innerHTML || '')}
        role="textbox"
        aria-multiline="true"
        aria-label="Page text"
      />
    </div>
  );
}

export function AdminModal({ title, onClose, children, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    ref.current?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className={`admin-modal ${wide ? 'is-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <div className="admin-modal-head">
          <h2>{title}</h2>
          <button type="button" className="admin-icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" size={19} /></button>
        </div>
        <div className="admin-modal-body">{children}</div>
      </div>
    </div>
  );
}
