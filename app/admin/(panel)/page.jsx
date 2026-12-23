import Link from 'next/link';
import Icon from '@/components/Icon';
import { getAdminOverview } from '@/lib/queries';

export const dynamic = 'force-dynamic';

function formatWhen(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
}

export default async function AdminOverviewPage() {
  const data = await (await getAdminOverview());
  const stats = [
    ['Published projects', data.publishedProjects, '/admin/projects', 'arrowUpRight'],
    ['Draft projects', data.draftProjects, '/admin/projects', 'edit'],
    ['Public certificates', data.publicCertificates, '/admin/certificates', 'shield'],
    ['Published books', data.publicBooks, '/admin/books', 'book'],
    ['Draft essays', data.draftBooks, '/admin/books', 'book'],
    ['Research publications', data.publishedResearch, '/admin/research', 'book'],
    ['New messages', data.newMessages, '/admin/inbox', 'inbox'],
    ['Gallery items', data.galleryItems, '/admin/photography', 'eye'],
  ];
  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Overview</p>
          <h1>Good to see you, Kassim.</h1>
          <p>Here is the current state of the website. All figures come from the live database.</p>
        </div>
        <Link href="/" target="_blank" className="btn btn-outline btn-small">Open website <Icon name="arrowUpRight" size={15} /></Link>
      </div>

      <div className="admin-stats">
        {stats.map(([label, value, href, icon]) => (
          <Link href={href} className="admin-stat" key={label}>
            <span className="admin-stat-icon"><Icon name={icon} size={18} /></span>
            <strong>{value}</strong>
            <span className="admin-stat-label">{label}</span>
          </Link>
        ))}
      </div>

      <div className="admin-two-col">
        <section className="admin-card">
          <div className="admin-card-head">
            <h2>Recent updates</h2>
            <span className="admin-muted">Last 8 changes</span>
          </div>
          {data.recent.length === 0 ? (
            <p className="admin-empty">No changes have been recorded yet. Your edits will appear here.</p>
          ) : (
            <ul className="admin-activity">
              {data.recent.map((item) => (
                <li key={item.id}>
                  <span className="admin-activity-dot" />
                  <div>
                    <p><strong>{item.action}</strong> {item.entity}{item.detail ? ` — ${item.detail}` : ''}</p>
                    <span>{formatWhen(item.created_at)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <h2>Latest messages</h2>
            <Link href="/admin/inbox" className="admin-text-link">Open inbox <Icon name="arrowRight" size={14} /></Link>
          </div>
          {data.recentMessages.length === 0 ? (
            <p className="admin-empty">No messages yet. New contact form messages will appear here.</p>
          ) : (
            <ul className="admin-mini-messages">
              {data.recentMessages.map((message) => (
                <li key={message.id}>
                  <div>
                    <strong>{message.name}</strong>
                    <span>{message.subject}</span>
                  </div>
                  <em className={`admin-status status-${message.status}`}>{message.status}</em>
                </li>
              ))}
            </ul>
          )}
          <div className="admin-quick-links">
            <Link href="/admin/books"><Icon name="book" size={15} /> Add or publish an essay</Link>
            <Link href="/admin/certificates"><Icon name="shield" size={15} /> Upload a certificate</Link>
            <Link href="/admin/cv"><Icon name="download" size={15} /> Set the public CV</Link>
            <Link href="/admin/profile"><Icon name="user" size={15} /> Update portrait and bio</Link>
          </div>
        </section>
      </div>
    </>
  );
}
