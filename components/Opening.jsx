'use client';

import { useEffect, useState } from 'react';

export default function Opening() {
  const [open, setOpen] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const seen = sessionStorage.getItem('kr_opening_seen');
    if (seen === '1') {
      setOpen(false);
      return;
    }
    const timer = setTimeout(() => {
      setOpen(false);
      sessionStorage.setItem('kr_opening_seen', '1');
    }, 1700);
    const readyTimer = setTimeout(() => setReady(true), 100);
    return () => {
      clearTimeout(timer);
      clearTimeout(readyTimer);
    };
  }, []);

  if (!open) return null;

  return (
    <div className={`opening ${ready ? 'is-ready' : ''}`} role="presentation" aria-hidden="true">
      <div className="opening-mark">
        <span className="opening-kr">KR</span>
        <span className="opening-line" />
        <span className="opening-name">Kassim Rugamba</span>
      </div>
    </div>
  );
}
