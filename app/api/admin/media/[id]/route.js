import { requireApiOwner } from '@/lib/auth';
import { getMedia, mediaResponse } from '@/lib/upload';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  const auth = await requireApiOwner(request);
  if (auth.error) return auth.error;
  const { id } = await params;
  const media = (await getMedia(id));
  if (!media) return Response.json({ error: 'File not found.' }, { status: 404 });
  const url = new URL(request.url);
  return (await mediaResponse(media, {
    download: url.searchParams.get('download') === '1',
    cache: 'private, max-age=60',
  }));
}
