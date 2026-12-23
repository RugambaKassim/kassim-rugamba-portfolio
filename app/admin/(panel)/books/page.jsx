import BookManager from '@/components/admin/BookManager';
import { getAdminBooks } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminBooksPage() {
  const items = await (await getAdminBooks());
  return <BookManager initialItems={items} />;
}
