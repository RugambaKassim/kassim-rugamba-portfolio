import CvManager from '@/components/admin/CvManager';
import { getAdminDocuments } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminCvPage() {
  const items = await (await getAdminDocuments());
  return <CvManager initialItems={items} />;
}
