import GalleryManager from '@/components/admin/GalleryManager';
import { getGallery } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default function AdminPhotographyPage() {
  return <GalleryManager mediaType="image" initialItems={getGallery(true)} />;
}
