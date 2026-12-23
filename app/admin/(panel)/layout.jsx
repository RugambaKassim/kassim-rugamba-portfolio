import AdminShell from '@/components/admin/AdminShell';
import { requireOwner } from '@/lib/auth';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Studio',
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }) {
  const user = await requireOwner();
  const newMessages = (await getDb()).prepare("SELECT COUNT(*) AS count FROM messages WHERE status = 'new'").get().count;
  return (
    <AdminShell user={user} newMessages={newMessages}>
      {children}
    </AdminShell>
  );
}
