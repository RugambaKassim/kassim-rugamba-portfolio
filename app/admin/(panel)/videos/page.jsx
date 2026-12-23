import GalleryManager from '@/components/admin/GalleryManager';
import { getGallery } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default function AdminVideosPage() {
  return <GalleryManager mediaType="video" initialItems={getGallery(true)} />;
}
