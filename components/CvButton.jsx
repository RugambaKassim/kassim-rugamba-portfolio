'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Icon from './Icon';

export default function CvButton({ href, email, className = 'btn btn-outline', label = 'Download CV', compact = false }) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    dialogRef.current?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (href) {
    return (
      <a className={className} href={href} download>
        {label} {!compact && <Icon name="download" size={17} />}
      </a>
    );
  }

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {label} {!compact && <Icon name="download" size={17} />}
      </button>
      {open && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
          <div className="mini-modal" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} ref={dialogRef}>
            <button type="button" className="modal-close" onClick={() => setOpen(false)} aria-label="Close dialog">
              <Icon name="close" size={20} />
            </button>
            <p className="mini-modal-kicker">Curriculum Vitae</p>
            <h2 id={titleId}>Request a copy.</h2>
            <p>
              The CV is not available for public download yet. Send a short request by email and I will share the right version with you.
            </p>
            {email && (
              <a className="btn btn-primary" href={`mailto:${email}?subject=CV%20request`}>
                Email Kassim <Icon name="arrowUpRight" size={17} />
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
