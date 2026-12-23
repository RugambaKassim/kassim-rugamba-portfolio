'use client';

import { useEffect, useRef, useState } from 'react';
import BookCover from './BookCover';
import BookReader from './BookReader';

const SHELF_EXCLUDED = new Set(['from-pressure-to-choice']);

function readPositions() {
  try {
    const parsed = JSON.parse(localStorage.getItem('kr_positions') || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function Bookshelf({ books, variant = 'public' }) {
  const isAdmin = variant === 'admin';
  const shelfBooks = (books || []).filter((entry) => !SHELF_EXCLUDED.has(entry.slug));
  const [activeId, setActiveId] = useState(null);
  const [book, setBook] = useState(null);
  const [error, setError] = useState('');
  const [positions, setPositions] = useState({});
  const triggerRef = useRef(null);

  useEffect(() => {
    setPositions(readPositions());
  }, [activeId]);

  async function openBook(entry, event) {
    if (activeId) return;
    triggerRef.current = event.currentTarget;
    setActiveId(entry.id);
    setError('');
    try {
      const response = await fetch(isAdmin ? `/api/admin/books/${entry.id}` : `/api/public/book/${entry.id}`);
      if (!response.ok) throw new Error('The book could not be opened.');
      const data = await response.json();
      const raw = isAdmin ? data.item : data.book;
      if (!raw) throw new Error('The book could not be opened.');
      setBook(
        isAdmin
          ? {
              ...raw,
              author: raw.author || 'Kassim Rugamba',
              cover_url: raw.cover_url || (raw.cover_media_id ? `/api/admin/media/${raw.cover_media_id}` : null),
              download_url: null,
            }
          : raw
      );
    } catch (err) {
      setError(err.message || 'The book could not be opened.');
      setActiveId(null);
      window.setTimeout(() => triggerRef.current?.focus(), 0);
    }
  }

  function closeBook() {
    setActiveId(null);
    setBook(null);
    setError('');
    window.setTimeout(() => triggerRef.current?.focus(), 30);
  }

  const hasBooks = shelfBooks.length > 0;

  return (
    <div className={`bookshelf ${activeId ? 'is-open' : ''} ${isAdmin ? 'bookshelf-admin' : ''}`} aria-busy={Boolean(activeId && !book)}>
      {hasBooks && <p className="shelf-invitation">Select a book to read</p>}
      {error && <p className="shelf-error" role="alert">{error}</p>}
      <div className="shelf-stage">
        {hasBooks ? (
          <div className="shelf-row">
            {shelfBooks.map((entry, index) => {
              const saved = Number(positions[entry.slug]);
              const hasResume = Number.isInteger(saved) && saved > 0 && saved < (entry.page_count || 1);
              return (
                <button
                  key={entry.id}
                  type="button"
                  className={`shelf-book ${activeId === entry.id ? 'is-picked' : ''}`}
                  style={{ '--lift': `${(index % 3) * 7}px` }}
                  onClick={(event) => openBook(entry, event)}
                  aria-label={`Open ${entry.title} by ${entry.author}`}
                  disabled={Boolean(activeId)}
                >
                  <span className="shelf-book-block">
                    <BookCover book={entry} />
                  </span>
                  <span className="shelf-book-caption">
                    <span>{entry.title}</span>
                    <small>
                      {hasResume ? `Resume · page ${saved + 1}` : `${entry.page_count} ${entry.page_count === 1 ? 'page' : 'pages'}`}
                    </small>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="shelf-empty">
            <div className="ghost-shelf" aria-hidden="true">
              <span className="ghost-book g1" /><span className="ghost-book g2" /><span className="ghost-book g3" />
            </div>
            <div className="shelf-empty-copy">
              <p className="shelf-kicker">The shelf is being bound.</p>
              <p>New essays are in preparation. Each one will appear here, complete and readable, when it is published.</p>
            </div>
          </div>
        )}
        <div className="shelf-plank" aria-hidden="true" />
      </div>
      {activeId && !book && (
        <div className="reader-loading" role="status">
          <span className="loading-mark">KR</span>
          <span>Opening the book…</span>
        </div>
      )}
      {activeId && book && <BookReader book={book} onClose={closeBook} />}
    </div>
  );
}
