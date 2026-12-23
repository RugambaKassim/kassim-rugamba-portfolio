'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon';

const CATEGORY_ORDER = [
  'Academic life', 'Research', 'Entrepreneurship', 'International experiences', 'Conferences',
  'Leadership', 'Community engagement', 'Football', 'Personal moments',
];

function displayDate(value) {
  if (!value) return '';
  const parts = String(value).split('-');
  if (parts.length === 1) return parts[0];
  const date = new Date(`${parts[0]}-${parts[1] || '01'}-${parts[2] || '01'}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', ...(parts[2] ? { day: 'numeric' } : {}) });
}

function Lightbox({ items, startIndex, onClose }) {
  const [current, setCurrent] = useState(startIndex);
  const touch = useRef(null);
  const closeRef = useRef(null);
  const shellRef = useRef(null);
  const item = items[current];

  const go = useCallback((delta) => setCurrent((value) => (value + delta + items.length) % items.length), [items.length]);

  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      if (previous && typeof previous.focus === 'function') setTimeout(() => previous.focus(), 0);
    };
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        go(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        go(-1);
      } else if (event.key === 'Tab') {
        const shell = shellRef.current;
        if (!shell) return;
        const focusable = Array.from(shell.querySelectorAll('button:not([disabled]), video[controls]')).filter((el) => el.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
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
  }, [go, onClose]);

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
    if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    go(dx < 0 ? 1 : -1);
  }

  return (
    <div className="modal-backdrop gallery-lightbox-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={`Photo viewer: ${item.title || item.caption || 'Gallery image'}`} ref={shellRef} tabIndex={-1}>
        <div className="lightbox-bar">
          <span>{String(current + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
          <button type="button" onClick={onClose} ref={closeRef} aria-label="Close photo viewer"><Icon name="close" size={22} /></button>
        </div>
        <div className="lightbox-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <button type="button" className="lightbox-arrow prev" onClick={() => go(-1)} aria-label="Previous photo"><Icon name="arrowLeft" size={22} /></button>
          <div className="lightbox-media" key={item.id}>
            {item.media_type === 'video' ? (
              <video src={item.url} controls autoPlay playsInline preload="metadata" />
            ) : (
              <img src={item.url} alt={item.caption || item.title || 'Gallery photograph'} />
            )}
          </div>
          <button type="button" className="lightbox-arrow next" onClick={() => go(1)} aria-label="Next photo"><Icon name="arrowRight" size={22} /></button>
        </div>
        <div className="lightbox-caption">
          <div>
            <p className="lightbox-category">{item.category}{item.date_taken ? ` · ${displayDate(item.date_taken)}` : ''}</p>
            {item.title && <h3>{item.title}</h3>}
            {item.caption && <p>{item.caption}</p>}
          </div>
          <span className="swipe-hint">Swipe or use ← →</span>
        </div>
      </div>
    </div>
  );
}

export default function Gallery({ items, showFilters = true }) {
  const [filter, setFilter] = useState('All');
  const [openIndex, setOpenIndex] = useState(null);

  const categories = useMemo(() => {
    const present = new Set(items.map((item) => item.category).filter(Boolean));
    const ordered = CATEGORY_ORDER.filter((category) => present.has(category));
    const extras = [...present].filter((category) => !CATEGORY_ORDER.includes(category));
    return ['All', ...ordered, ...extras];
  }, [items]);

  const filtered = useMemo(() => (filter === 'All' ? items : items.filter((item) => item.category === filter)), [filter, items]);

  if (!items.length) return null;

  return (
    <div className="gallery-wrap">
      {showFilters && categories.length > 2 && (
        <div className="filter-row" role="group" aria-label="Filter photographs by category">
          {categories.map((category) => (
            <button
              type="button"
              key={category}
              className={`filter-chip filter-chip-dark ${filter === category ? 'is-active' : ''}`}
              aria-pressed={filter === category}
              onClick={() => {
                setFilter(category);
                setOpenIndex(null);
              }}
            >
              {category}
            </button>
          ))}
        </div>
      )}
      <div className="gallery-masonry">
        {filtered.map((item, index) => (
          <button
            type="button"
            className="gallery-tile"
            key={item.id}
            onClick={() => setOpenIndex(index)}
            aria-label={`Open ${item.media_type === 'video' ? 'video' : 'photograph'}: ${item.title || item.caption || item.category || 'gallery item'}`}
          >
            {item.media_type === 'video' ? (
              <video src={item.url} muted playsInline preload="metadata" />
            ) : (
              <img src={item.url} alt={item.caption || item.title || 'Gallery photograph'} loading="lazy" style={{ objectPosition: item.focal_point || '50% 50%' }} />
            )}
            <span className="gallery-tile-overlay">
              {item.media_type === 'video' && <span className="video-play"><Icon name="play" size={18} filled /></span>}
              <span className="gallery-tile-text">
                <strong>{item.title || item.category}</strong>
                {item.category && <small>{item.category}</small>}
              </span>
            </span>
          </button>
        ))}
      </div>
      {openIndex !== null && filtered[openIndex] && <Lightbox items={filtered} startIndex={openIndex} onClose={() => setOpenIndex(null)} />}
    </div>
  );
}
