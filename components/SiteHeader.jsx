'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from './Icon';

const NAV = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#research', label: 'Research' },
  { href: '#writing', label: 'Writing' },
  { href: '#contact', label: 'Contact' },
];

export default function SiteHeader({ profile, cvUrl }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => { if (window.innerWidth > 760) setOpen(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container nav">
        <Link href="/" className="brand" aria-label="Kassim Rugamba home">
          <span className="brand-mark">KR</span>
          <span className="brand-text">
            <span className="brand-name">Kassim Rugamba</span>
            <span className="brand-sub">Researcher · Entrepreneur · Leader · Writer</span>
          </span>
        </Link>
        <nav className="nav-links" aria-label="Primary navigation">
          {NAV.map((item) => (
            <a key={item.href} href={item.href}>{item.label}</a>
          ))}
        </nav>
        <div className="nav-actions">
          {cvUrl ? (
            <a className="nav-cta" href={cvUrl} download>
              Download CV <Icon name="download" size={15} />
            </a>
          ) : (
            <a className="nav-cta" href={`mailto:${profile.email}`}>
              Contact <Icon name="mail" size={15} />
            </a>
          )}
          <button type="button" className="mobile-nav-toggle" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label="Toggle navigation">
            <Icon name={open ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}</a>
          ))}
        </nav>
      )}
    </header>
  );
}
