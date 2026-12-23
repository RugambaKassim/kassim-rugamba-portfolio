import CertificateManager from '@/components/admin/CertificateManager';
import { getAdminCertificates } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminCertificatesPage() {
  const items = await (await getAdminCertificates());
  return <CertificateManager initialItems={items} />;
}
