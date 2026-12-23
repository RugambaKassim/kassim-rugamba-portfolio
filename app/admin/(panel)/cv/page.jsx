import CvManager from '@/components/admin/CvManager';
import { getAdminDocuments } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default function AdminCvPage() {
  return <CvManager initialItems={getAdminDocuments()} />;
}
