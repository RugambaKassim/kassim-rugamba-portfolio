'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon';

const CATEGORIES = [
  'All',
  'MIT Open Learning',
  'Artificial Intelligence',
  'Data Science',
  'Programming',
  'Leadership',
  'Entrepreneurship',
  'Sustainability',
  'Languages',
  'Academic Recognition',
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function formatCertDate(value) {
  if (!value) return '';
  const parts = String(value).split('-');
  if (parts.length !== 3) return value;
  const [year, month, day] = parts.map(Number);
  if (!year || !month || !day) return value;
  return `${MONTHS[month - 1] || month} ${day}, ${year}`;
}

function initials(institution) {
  return String(institution || 'KR')
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function isPdf(cert) {
  return cert.file_mime === 'application/pdf' || /\.pdf($|\?)/i.test(cert.file_url || '');
}

function CertificateThumb({ cert }) {
  if (cert.file_url && cert.file_mime && cert.file_mime.startsWith('image/')) {
    return <img src={cert.file_url} alt={`${cert.title} certificate document`} loading="lazy" />;
  }
  if (cert.file_url && isPdf(cert)) {
    return (
      <div className="cert-pdf-thumb">
        <iframe src={`${cert.file_url}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`} title={`${cert.title} PDF preview`} tabIndex={-1} loading="lazy" />
        <span className="pdf-badge">PDF document</span>
      </div>
    );
  }
  return (
    <div className="cert-record" aria-hidden="true">
      <span className="cert-record-top">KR · Credential Record</span>
      <span className="cert-record-seal">{initials(cert.institution)}</span>
      <span className="cert-record-title">{cert.title}</span>
      <span className="cert-record-org">{cert.institution}</span>
      <span className="cert-record-line" />
      <span className="cert-record-foot">{cert.category}</span>
    </div>
  );
}

function CertificateViewer({ certs, startIndex, onClose }) {
  const [current, setCurrent] = useState(startIndex);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isFull, setIsFull] = useState(false);
  const [copied, setCopied] = useState(false);
  const drag = useRef(null);
  const touch = useRef(null);
  const shellRef = useRef(null);
  const closeRef = useRef(null);
  const cert = certs[current];

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const go = useCallback((delta) => {
    setCurrent((value) => (value + delta + certs.length) % certs.length);
    resetZoom();
  }, [certs.length, resetZoom]);

  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onFull = () => setIsFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFull);
    return () => {
      document.removeEventListener('fullscreenchange', onFull);
      document.body.style.overflow = overflow;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      if (previous && typeof previous.focus === 'function') setTimeout(() => previous.focus(), 0);
    };
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        go(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        go(-1);
      } else if (event.key === '+' || event.key === '=') {
        if (!isPdf(cert)) setZoom((z) => Math.min(4, Number((z + 0.25).toFixed(2))));
      } else if (event.key === '-') {
        if (!isPdf(cert)) {
          setZoom((z) => {
            const next = Math.max(1, Number((z - 0.25).toFixed(2)));
            if (next === 1) setPan({ x: 0, y: 0 });
            return next;
          });
        }
      } else if (event.key === 'Tab') {
        const shell = shellRef.current;
        if (!shell) return;
        const items = Array.from(shell.querySelectorAll('button:not([disabled]), a[href]')).filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [cert, go, onClose]);

  const changeZoom = (delta) => {
    setZoom((z) => {
      const next = Math.max(1, Math.min(4, Number((z + delta).toFixed(2))));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else shellRef.current?.requestFullscreen?.().catch(() => {});
  }

  async function copyId() {
    if (!cert.credential_id) return;
    try {
      await navigator.clipboard.writeText(cert.credential_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  function onPointerDown(event) {
    if (zoom <= 1 || isPdf(cert)) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { startX: event.clientX, startY: event.clientY, originX: pan.x, originY: pan.y };
  }
  function onPointerMove(event) {
    if (!drag.current) return;
    setPan({
      x: drag.current.originX + (event.clientX - drag.current.startX),
      y: drag.current.originY + (event.clientY - drag.current.startY),
    });
  }
  function onPointerUp() {
    drag.current = null;
  }

  function onTouchStart(event) {
    const t = event.changedTouches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  }
  function onTouchEnd(event) {
    if (!touch.current) return;
    const t = event.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    touch.current = null;
    if (zoom > 1 || Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    go(dx < 0 ? 1 : -1);
  }

  const hasImage = cert.file_url && cert.file_mime && cert.file_mime.startsWith('image/');
  const hasPdf = cert.file_url && isPdf(cert);

  return (
    <div className="modal-backdrop cert-viewer-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="cert-viewer" role="dialog" aria-modal="true" aria-label={`Certificate viewer: ${cert.title}`} ref={shellRef} tabIndex={-1}>
        <div className="cert-viewer-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <div className="cert-viewer-top">
            <span className="cert-viewer-count">{String(current + 1).padStart(2, '0')} / {String(certs.length).padStart(2, '0')}</span>
            <div className="cert-viewer-actions">
              {hasImage && (
                <>
                  <button type="button" onClick={() => changeZoom(-0.25)} disabled={zoom <= 1} aria-label="Zoom out"><Icon name="zoomOut" size={19} /></button>
                  <button type="button" onClick={() => changeZoom(0.25)} disabled={zoom >= 4} aria-label="Zoom in"><Icon name="zoomIn" size={19} /></button>
                  {zoom > 1 && <span className="zoom-readout">{Math.round(zoom * 100)}%</span>}
                </>
              )}
              <button type="button" onClick={toggleFullscreen} aria-label={isFull ? 'Exit full screen' : 'Enter full screen'}><Icon name={isFull ? 'shrink' : 'expand'} size={19} /></button>
              <button type="button" onClick={onClose} aria-label="Close certificate viewer" ref={closeRef}><Icon name="close" size={21} /></button>
            </div>
          </div>

          <div className={`cert-canvas ${hasImage ? 'is-zoomable' : ''} ${zoom > 1 ? 'is-zoomed' : ''}`}>
            {hasImage ? (
              <img
                key={cert.id}
                src={cert.file_url}
                alt={`${cert.title} — ${cert.institution} certificate`}
                draggable="false"
                style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onDoubleClick={() => (zoom > 1 ? resetZoom() : setZoom(2))}
              />
            ) : hasPdf ? (
              <iframe key={cert.id} src={`${cert.file_url}#toolbar=1&navpanes=0&view=FitH`} title={`${cert.title} certificate PDF`} className="cert-pdf-frame" />
            ) : (
              <div className="cert-missing">
                <span className="cert-missing-mark">{initials(cert.institution)}</span>
                <h3>{cert.title}</h3>
                <p>{cert.institution}</p>
                <p className="cert-missing-note">A document preview is not available for this credential record. The verified details are shown beside this panel.</p>
              </div>
            )}
          </div>

          <div className="cert-viewer-nav">
            <button type="button" onClick={() => go(-1)} aria-label="Previous certificate"><Icon name="arrowLeft" size={19} /> <span>Previous</span></button>
            <span className="cert-swipe-hint">Swipe or use ← → to browse</span>
            <button type="button" onClick={() => go(1)} aria-label="Next certificate"><span>Next</span> <Icon name="arrowRight" size={19} /></button>
          </div>
        </div>

        <aside className="cert-details">
          <p className="cert-details-kicker">Credential</p>
          <p className="cert-details-org">{cert.institution}</p>
          <h2>{cert.title}</h2>
          <dl className="cert-details-list">
            <div><dt>Award date</dt><dd>{cert.awarded_date ? formatCertDate(cert.awarded_date) : 'Not listed'}</dd></div>
            <div><dt>Category</dt><dd>{cert.category}</dd></div>
            {cert.credential_id && (
              <div>
                <dt>Credential ID</dt>
                <dd className="credential-id">
                  <code>{cert.credential_id}</code>
                  <button type="button" onClick={copyId} aria-label="Copy credential ID">{copied ? <Icon name="check" size={15} /> : <Icon name="copy" size={15} />}</button>
                </dd>
              </div>
            )}
          </dl>
          <div className="cert-details-actions">
            {cert.verify_url && (
              <a className="btn btn-primary" href={cert.verify_url} target="_blank" rel="noopener noreferrer">
                Verify credential <Icon name="external" size={16} />
              </a>
            )}
            {cert.download_url && (
              <a className="btn btn-outline" href={cert.download_url} download>
                Download document <Icon name="download" size={16} />
              </a>
            )}
            {hasPdf && (
              <a className="text-link" href={cert.file_url} target="_blank" rel="noopener noreferrer">
                Open PDF in a new tab <Icon name="arrowUpRight" size={15} />
              </a>
            )}
            {hasImage && zoom > 1 && (
              <button type="button" className="text-link" onClick={resetZoom}>Reset zoom</button>
            )}
          </div>
          {hasPdf && <p className="cert-details-note">Use the PDF viewer controls to zoom and move through pages.</p>}
        </aside>
      </div>
    </div>
  );
}

export default function CertificateGallery({ certs }) {
  const [filter, setFilter] = useState('All');
  const [openIndex, setOpenIndex] = useState(null);

  const matchesFilter = (cert, value) =>
    value === 'All' || cert.category === value || (value === 'MIT Open Learning' && cert.institution === 'MIT Open Learning');
  const countFor = (value) => (value === 'All' ? certs.length : certs.filter((cert) => matchesFilter(cert, value)).length);
  const filtered = useMemo(() => certs.filter((cert) => matchesFilter(cert, filter)), [certs, filter]);

  function chooseFilter(value) {
    setFilter(value);
    setOpenIndex(null);
  }

  return (
    <>
      <div className="filter-row" role="group" aria-label="Filter certificates by category">
        {CATEGORIES.map((category) => {
          const count = countFor(category);
          return (
            <button
              type="button"
              key={category}
              className={`filter-chip ${filter === category ? 'is-active' : ''}`}
              aria-pressed={filter === category}
              onClick={() => chooseFilter(category)}
            >
              {category} <span>{count}</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="cert-empty">
          <p>No credentials are listed in this category yet.</p>
        </div>
      ) : (
        <div className="cert-grid">
          {filtered.map((cert, index) => (
            <article className="cert-card" key={cert.id}>
              <button
                type="button"
                className="cert-card-open"
                onClick={() => setOpenIndex(index)}
                aria-label={`${cert.has_file ? 'View certificate' : 'View details'}: ${cert.title}`}
              >
                <div className="cert-thumb">
                  <CertificateThumb cert={cert} />
                  <span className="cert-view-hint">{cert.has_file ? 'View certificate' : 'View credential'} <Icon name="arrowUpRight" size={15} /></span>
                </div>
                <div className="cert-card-info">
                  <p className="cert-card-org">{cert.institution}</p>
                  <h3>{cert.title}</h3>
                  <p className="cert-card-meta">
                    {cert.awarded_date ? formatCertDate(cert.awarded_date) : cert.category}
                    {cert.awarded_date ? ` · ${cert.category}` : ''}
                  </p>
                </div>
              </button>
            </article>
          ))}
        </div>
      )}

      {openIndex !== null && filtered[openIndex] && (
        <CertificateViewer certs={filtered} startIndex={openIndex} onClose={() => setOpenIndex(null)} />
      )}
    </>
  );
}
