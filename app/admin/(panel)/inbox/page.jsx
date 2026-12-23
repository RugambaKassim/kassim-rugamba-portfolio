import InboxManager from '@/components/admin/InboxManager';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function AdminInboxPage() {
  const messages = getDb().prepare('SELECT * FROM messages ORDER BY created_at DESC, id DESC').all();
  return <InboxManager initialItems={messages} />;
}
