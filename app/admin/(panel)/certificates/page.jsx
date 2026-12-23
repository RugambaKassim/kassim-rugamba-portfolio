import CertificateManager from '@/components/admin/CertificateManager';
import { getAdminCertificates } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default function AdminCertificatesPage() {
  return <CertificateManager initialItems={getAdminCertificates()} />;
}
