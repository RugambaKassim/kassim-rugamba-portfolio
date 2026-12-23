import ResearchManager from '@/components/admin/ResearchManager';
import { getResearch } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminResearchPage() {
  const items = await (await getResearch(true));
  return <ResearchManager initialItems={items} />;
}
