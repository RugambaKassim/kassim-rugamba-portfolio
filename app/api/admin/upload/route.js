import { requireApiOwner } from '@/lib/auth';
import { saveUpload } from '@/lib/upload';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const form = await request.formData();
    const file = form.get('file');
    const allowedRaw = String(form.get('allowed') || '').trim();
    const allowed = allowedRaw ? allowedRaw.split(',').map((item) => item.trim()).filter(Boolean) : null;
    const media = await saveUpload(file, allowed);
    return Response.json({ ok: true, media: { ...media, url: `/api/admin/media/${media.id}` } }, { status: 201 });
  } catch (error) {
    console.error('Upload failed', error);
    return Response.json({ error: error?.message || 'Upload failed.' }, { status: error?.status || 500 });
  }
}
