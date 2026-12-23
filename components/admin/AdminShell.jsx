'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Icon from '@/components/Icon';

const ITEMS = [
  ['/admin', 'Overview', 'home'],
  ['/admin/profile', 'Personal Profile', 'user'],
  ['/admin/homepage', 'Homepage', 'eye'],
  ['/admin/education', 'Education', 'book'],
  ['/admin/experience', 'Experience', 'shield'],
  ['/admin/projects', 'Projects', 'arrowUpRight'],
  ['/admin/research', 'Research', 'book'],
  ['/admin/books', 'My Books', 'book'],
  ['/admin/certificates', 'Certificates', 'shield'],
  ['/admin/leadership', 'Leadership', 'user'],
  ['/admin/awards', 'Awards', 'check'],
  ['/admin/skills', 'Skills', 'settings'],
  ['/admin/languages', 'Languages', 'chat'],
  ['/admin/photography', 'Photography', 'eye'],
  ['/admin/videos', 'Videos', 'play'],
  ['/admin/cv', 'CV Management', 'download'],
  ['/admin/inbox', 'Contact Inbox', 'inbox'],
  ['/admin/appearance', 'Website Appearance', 'palette'],
  ['/admin/settings', 'Settings', 'settings'],
];

export default function AdminShell({ user, newMessages = 0, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function signOut() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    router.replace('/admin/login');
    router.refresh();
  }

  const isActive = (href) => (href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${open ? 'is-open' : ''}`}>
        <div className="admin-sidebar-head">
          <Link href="/admin" className="admin-brand">KR<span>.</span> <small>Studio</small></Link>
          <button type="button" className="admin-sidebar-close" onClick={() => setOpen(false)} aria-label="Close menu"><Icon name="close" size={20} /></button>
        </div>
        <nav className="admin-nav" aria-label="Administration">
          {ITEMS.map(([href, label, icon]) => (
            <Link key={href} href={href} className={isActive(href) ? 'is-active' : ''} aria-current={isActive(href) ? 'page' : undefined}>
              <Icon name={icon} size={16} />
              <span>{label}</span>
              {href === '/admin/inbox' && newMessages > 0 && <em>{newMessages}</em>}
            </Link>
          ))}
        </nav>
        <div className="admin-sidebar-foot">
          <p className="admin-user"><span>Signed in as</span>{user.email}</p>
          <Link href="/" target="_blank" className="admin-view-site">View website <Icon name="arrowUpRight" size={14} /></Link>
          <button type="button" className="admin-signout" onClick={signOut}><Icon name="logout" size={15} /> Sign out</button>
        </div>
      </aside>
      {open && <button type="button" className="admin-sidebar-scrim" onClick={() => setOpen(false)} aria-label="Close menu" />}
      <div className="admin-main">
        <div className="admin-mobile-bar">
          <Link href="/admin" className="admin-brand">KR<span>.</span> <small>Studio</small></Link>
          <button type="button" className="admin-mobile-toggle" onClick={() => setOpen(true)} aria-label="Open administration menu"><Icon name="menu" size={22} /></button>
        </div>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
