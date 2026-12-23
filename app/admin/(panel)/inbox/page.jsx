import InboxManager from '@/components/admin/InboxManager';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminInboxPage() {
  const db = await getDb();
  const messages = await db.prepare('SELECT * FROM messages ORDER BY created_at DESC, id DESC').all();
  return <InboxManager initialItems={messages} />;
}
