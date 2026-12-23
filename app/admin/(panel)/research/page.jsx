import ResearchManager from '@/components/admin/ResearchManager';
import { getResearch } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default function AdminResearchPage() {
  return <ResearchManager initialItems={getResearch(true)} />;
}
