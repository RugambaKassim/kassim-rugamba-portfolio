import BookManager from '@/components/admin/BookManager';
import { getAdminBooks } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default function AdminBooksPage() {
  return <BookManager initialItems={getAdminBooks()} />;
}
