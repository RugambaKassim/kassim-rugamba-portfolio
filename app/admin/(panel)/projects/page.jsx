import ProjectManager from '@/components/admin/ProjectManager';
import { getAdminProjects } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const items = await (await getAdminProjects());
  return <ProjectManager initialItems={items} />;
}
