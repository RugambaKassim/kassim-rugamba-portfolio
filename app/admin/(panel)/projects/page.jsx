import ProjectManager from '@/components/admin/ProjectManager';
import { getAdminProjects } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default function AdminProjectsPage() {
  return <ProjectManager initialItems={getAdminProjects()} />;
}
