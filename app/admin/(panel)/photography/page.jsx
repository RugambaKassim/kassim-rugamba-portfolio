import GalleryManager from '@/components/admin/GalleryManager';
import { getGallery } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminPhotographyPage() {
  const items = await (await getGallery(true));
  return <GalleryManager mediaType="image" initialItems={items} />;
}
