'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import BookCover from './BookCover';
import Icon from './Icon';

const FONT_MIN = 15;
const FONT_MAX = 27;

function readBookmarks() {
  try {
    const parsed = JSON.parse(localStorage.getItem('kr_bookmarks') || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function PageInner({ page, index, pageNumber, book, isBookmarked }) {
  if (!page) {
    return (
      <div className="reader-page-inner is-blank">
        <span className="page-blank-mark">KR</span>
      </div>
    );
  }
  return (
    <div className="reader-page-inner">
      {isBookmarked && <span className="page-ribbon" aria-hidden="true" />}
      <div className="page-running-head">
        <span>{book.author}</span>
        <span>{book.title}</span>
      </div>
      <div
        className="page-content"
        data-page={index + 1}
        dangerouslySetInnerHTML={{ __html: page.content_html }}
      />
      <div className="page-folio">
        <span>{pageNumber}</span>
      </div>
    </div>
  );
}

export default function BookReader({ book, onClose }) {
  const pages = book.pages || [];
  const [phase, setPhase] = useState('cover');
  const [reduced, setReduced] = useState(false);
  const [spread, setSpread] = useState(false);
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState(null);
  const [theme, setTheme] = useState('light');
  const [font, setFont] = useState(18);
  const [bookmark, setBookmark] = useState(null);
  const [positionReady, setPositionReady] = useState(false);
  const [isFull, setIsFull] = useState(false);
  const shellRef = useRef(null);
  const bookRef = useRef(null);
  const anchorRef = useRef(0);
  const flipTimer = useRef(null);
  const previousSpread = useRef(null);
  const touchStart = useRef(null);
  const step = spread ? 2 : 1;
  const maxIndex = Math.max(0, pages.length - 1);

  const visibleIndexes = useMemo(() => {
    const list = [index];
    if (spread && pages[index + 1]) list.push(index + 1);
    return list;
  }, [index, pages, spread]);

  const canNext = index + step < pages.length;
  const canPrev = index > 0;
  const progress = pages.length ? ((Math.min(index + (spread && pages[index + 1] ? 2 : 1), pages.length)) / pages.length) * 100 : 0;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduced(prefersReduced);
    if (prefersReduced) setPhase('open');
    const desktop = window.matchMedia('(min-width: 1000px)');
    const apply = () => setSpread(desktop.matches);
    apply();
    desktop.addEventListener('change', apply);
    try {
      const savedTheme = localStorage.getItem('kr_reader_theme');
      if (savedTheme === 'dark' || savedTheme === 'light') setTheme(savedTheme);
      const savedFont = Number(localStorage.getItem('kr_reader_font'));
      if (savedFont >= FONT_MIN && savedFont <= FONT_MAX) setFont(savedFont);
    } catch {}
    const savedBookmark = readBookmarks()[book.slug];
    const bookmarkValid = Number.isInteger(savedBookmark) && savedBookmark >= 0 && savedBookmark <= maxIndex;
    if (bookmarkValid) setBookmark(savedBookmark);
    let startIndex = null;
    try {
      const savedPosition = Number(JSON.parse(localStorage.getItem('kr_positions') || '{}')[book.slug]);
      if (Number.isInteger(savedPosition) && savedPosition >= 0 && savedPosition <= maxIndex) startIndex = savedPosition;
    } catch {}
    if (startIndex === null && bookmarkValid) startIndex = savedBookmark;
    anchorRef.current = startIndex === null ? 0 : startIndex;
    if (startIndex !== null) {
      const start = desktop.matches ? Math.floor(startIndex / 2) * 2 : startIndex;
      setIndex(Math.min(start, maxIndex));
    }
    setPositionReady(true);
    return () => desktop.removeEventListener('change', apply);
  }, [book.slug, maxIndex]);

  useEffect(() => {
    if (!positionReady) return;
    try {
      const all = JSON.parse(localStorage.getItem('kr_positions') || '{}');
      const safe = all && typeof all === 'object' ? all : {};
      safe[book.slug] = anchorRef.current ?? index;
      localStorage.setItem('kr_positions', JSON.stringify(safe));
    } catch {}
  }, [book.slug, index, positionReady]);

  useEffect(() => {
    if (previousSpread.current === null) {
      previousSpread.current = spread;
      return;
    }
    if (previousSpread.current === spread) return;
    previousSpread.current = spread;
    const anchor = anchorRef.current;
    if (anchor === null || anchor === undefined) return;
    const next = spread ? Math.floor(anchor / 2) * 2 : anchor;
    setIndex(Math.max(0, Math.min(next, maxIndex)));
  }, [spread, maxIndex]);

  useEffect(() => {
    if (phase !== 'cover') return;
    const timer = setTimeout(() => setPhase('open'), reduced ? 0 : 760);
    return () => clearTimeout(timer);
  }, [phase, reduced]);

  useEffect(() => {
    const previous = document.activeElement;
    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => shellRef.current?.focus(), 30);
    const onFullscreen = () => setIsFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreen);
      document.body.style.overflow = bodyOverflow;
      clearTimeout(focusTimer);
      if (flipTimer.current) clearTimeout(flipTimer.current);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      if (previous && typeof previous.focus === 'function') {
        setTimeout(() => previous.focus(), 0);
      }
    };
  }, []);

  const finishFlip = useCallback((direction) => {
    const delta = direction === 'next' ? step : -step;
    setIndex((current) => {
      const next = Math.max(0, Math.min(maxIndex, current + delta));
      anchorRef.current = next;
      return next;
    });
    setFlip(null);
  }, [maxIndex, step]);

  const goNext = useCallback(() => {
    if (phase !== 'open' || flip || !canNext) return;
    setPhase('open');
    if (reduced) {
      const target = Math.min(maxIndex, index + step);
      anchorRef.current = target;
      setIndex(target);
      return;
    }
    setFlip('next');
  }, [canNext, flip, index, maxIndex, phase, reduced, step]);

  const goPrev = useCallback(() => {
    if (phase !== 'open' || flip || !canPrev) return;
    setPhase('open');
    if (reduced) {
      const target = Math.max(0, index - step);
      anchorRef.current = target;
      setIndex(target);
      return;
    }
    setFlip('prev');
  }, [canPrev, flip, index, maxIndex, phase, reduced, step]);

  useEffect(() => {
    if (!flip) return;
    const duration = reduced ? 0 : 470;
    flipTimer.current = setTimeout(() => finishFlip(flip), duration);
    return () => clearTimeout(flipTimer.current);
  }, [flip, finishFlip, reduced]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (phase === 'cover' && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        setPhase('open');
        return;
      }
      if (phase !== 'open') return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'Tab') {
        const shell = shellRef.current;
        if (!shell) return;
        const focusable = Array.from(
          shell.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.offsetParent !== null);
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
  }, [goNext, goPrev, onClose, phase]);

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    try {
      localStorage.setItem('kr_reader_theme', next);
    } catch {}
  }

  function changeFont(delta) {
    setFont((current) => {
      const next = Math.max(FONT_MIN, Math.min(FONT_MAX, current + delta));
      try {
        localStorage.setItem('kr_reader_font', String(next));
      } catch {}
      return next;
    });
  }

  function toggleBookmark() {
    const next = bookmark !== null && visibleIndexes.includes(bookmark) ? null : index;
    setBookmark(next);
    try {
      const all = readBookmarks();
      if (next === null) delete all[book.slug];
      else all[book.slug] = next;
      localStorage.setItem('kr_bookmarks', JSON.stringify(all));
    } catch {}
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await shellRef.current?.requestFullscreen();
    } catch {}
  }

  function onTouchStart(event) {
    const touch = event.changedTouches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  }

  function onTouchEnd(event) {
    if (!touchStart.current) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    if (dx < 0) goNext();
    else goPrev();
  }

  const isBookmarked = (absoluteIndex) => bookmark !== null && absoluteIndex === bookmark;
  const turnFront = flip === 'next' ? pages[spread ? index + 1 : index] : pages[index];
  const turnFrontIndex = flip === 'next' ? (spread ? index + 1 : index) : index;
  const spreadLabel = spread && pages[index + 1]
    ? `Pages ${index + 1}–${index + 2} of ${pages.length}`
    : `Page ${index + 1} of ${pages.length}`;
  const bookmarkActive = bookmark !== null && visibleIndexes.includes(bookmark);

  if (!pages.length) {
    return (
      <div className="reader-overlay" role="dialog" aria-modal="true" aria-label="Book reader">
        <div className="reader-shell" ref={shellRef} tabIndex={-1}>
          <div className="reader-empty">
            <h2>This book has no pages yet.</h2>
            <button type="button" className="btn btn-primary" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`reader-overlay ${phase === 'cover' ? 'is-cover-phase' : 'is-open-phase'}`} role="dialog" aria-modal="true" aria-label={`${book.title} — reading view`}>
      <div
        className={`reader-shell reader-theme-${theme}`}
        ref={shellRef}
        tabIndex={-1}
        style={{ '--reader-font': `${font}px` }}
      >
        <header className="reader-topbar">
          <button type="button" className="reader-close" onClick={onClose} aria-label="Close reader">
            <Icon name="close" size={19} />
            <span>Close</span>
          </button>
          <div className="reader-title-mini">
            <span>{book.title}</span>
            <small>{book.author}</small>
          </div>
          <div className="reader-tools" role="toolbar" aria-label="Reading controls">
            <div className="reader-tool-group">
              <button type="button" onClick={() => changeFont(-1)} disabled={font <= FONT_MIN} aria-label="Decrease text size">
                <span className="tool-letter small">A</span>
              </button>
              <button type="button" onClick={() => changeFont(1)} disabled={font >= FONT_MAX} aria-label="Increase text size">
                <span className="tool-letter">A</span>
              </button>
            </div>
            <button type="button" onClick={toggleTheme} aria-label={theme === 'light' ? 'Switch to dark reading mode' : 'Switch to light reading mode'} title={theme === 'light' ? 'Dark reading mode' : 'Light reading mode'}>
              <Icon name={theme === 'light' ? 'moon' : 'sun'} size={18} />
            </button>
            <button type="button" className={bookmarkActive ? 'is-active' : ''} onClick={toggleBookmark} aria-pressed={bookmarkActive} aria-label={bookmarkActive ? 'Remove bookmark from this page' : 'Bookmark this page'} title="Bookmark">
              <Icon name="bookmark" size={18} filled={bookmarkActive} />
            </button>
            <button type="button" onClick={toggleFullscreen} aria-label={isFull ? 'Exit full screen' : 'Enter full screen'} title="Full screen">
              <Icon name={isFull ? 'shrink' : 'expand'} size={18} />
            </button>
            {book.download_url && (
              <a href={book.download_url} className="reader-tool-link" aria-label="Download the book file" title="Download">
                <Icon name="download" size={18} />
              </a>
            )}
          </div>
        </header>

        <div
          className={`reader-stage ${phase === 'cover' ? 'show-cover' : 'show-pages'}`}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="reader-cover-stage" onClick={() => setPhase('open')} role="presentation">
            <div className="reader-cover-object">
              <BookCover book={book} className="reader-cover-img" />
              <span className="reader-cover-shadow" aria-hidden="true" />
            </div>
            <p className="reader-cover-hint">Click or press Enter to open</p>
          </div>

          <div className="reader-book-wrap">
            <div className={`reader-book ${spread ? 'is-spread' : 'is-single'} ${flip ? 'is-turning' : ''}`} ref={bookRef}>
              {visibleIndexes.map((pageIndex, position) => (
                <div className={`reader-page ${position === 1 ? 'is-right' : 'is-left'}`} key={pageIndex}>
                  <PageInner
                    page={pages[pageIndex]}
                    index={pageIndex}
                    pageNumber={pageIndex + 1}
                    book={book}
                    isBookmarked={isBookmarked(pageIndex)}
                  />
                </div>
              ))}
              {flip && (
                <div className={`turn-sheet turn-${flip}`} aria-hidden="true">
                  <div className="turn-face turn-front">
                    <PageInner
                      page={turnFront}
                      index={turnFrontIndex}
                      pageNumber={turnFrontIndex + 1}
                      book={book}
                      isBookmarked={isBookmarked(turnFrontIndex)}
                    />
                  </div>
                  <div className="turn-face turn-back" />
                </div>
              )}
            </div>
          </div>
        </div>

        <footer className="reader-bottombar">
          <button type="button" className="reader-nav reader-prev" onClick={goPrev} disabled={!canPrev || Boolean(flip) || phase !== 'open'}>
            <Icon name="arrowLeft" size={18} /> <span>Previous</span>
          </button>
          <div className="reader-progress">
            <div className="reader-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(progress)} aria-label="Reading progress">
              <span style={{ width: `${progress}%` }} />
            </div>
            <div className="reader-progress-meta">
              <span aria-live="polite">{spreadLabel}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <span className="keyboard-hint">Use ← → to turn pages</span>
          </div>
          <button type="button" className="reader-nav reader-next" onClick={goNext} disabled={!canNext || Boolean(flip) || phase !== 'open'}>
            <span>Next</span> <Icon name="arrowRight" size={18} />
          </button>
        </footer>
      </div>
    </div>
  );
}
