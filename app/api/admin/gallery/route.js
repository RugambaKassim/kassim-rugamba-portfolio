import { getDb, logActivity } from '@/lib/db';
import { badRequest, cleanText, insertRecord, prepareFields, readJson, serverError } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getGallery } from '@/lib/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GALLERY_CATEGORIES = [
  'Academic life', 'Research', 'Entrepreneurship', 'International experiences', 'Conferences',
  'Leadership', 'Community engagement', 'Football', 'Personal moments',
];

export const GALLERY_FIELDS = ['title', 'caption', 'category', 'media_type', 'date_taken', 'media_id', 'focal_point', 'sort_order', 'published'];

export function validateGalleryData(data) {
  if (data.category !== undefined && data.category && !GALLERY_CATEGORIES.includes(data.category)) return 'Choose a valid gallery category.';
  if (data.media_type !== undefined && !['image', 'video'].includes(data.media_type)) return 'Choose image or video.';
  if (data.date_taken && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(data.date_taken)) return 'Use a date like 2026 or 2026-10-19.';
  if (data.focal_point !== undefined && !/^\d{1,3}% \d{1,3}%$/.test(data.focal_point)) return 'Focal point must look like 50% 50%.';
  return '';
}

export async function GET(request) {
  const auth = await requireApiOwner(request);
  if (auth.error) return auth.error;
  return Response.json({ items: (await getGallery(true)) });
}

export async function POST(request) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const body = await (await readJson(request));
    const data = prepareFields(body, GALLERY_FIELDS);
    const problem = validateGalleryData(data);
    if (problem) return badRequest(problem);
    if (!data.category) data.category = 'Personal moments';
    if (!data.media_type) data.media_type = 'image';
    if (!data.focal_point) data.focal_point = '50% 50%';
    if (data.published === undefined) data.published = 1;
    if (data.sort_order === undefined) {
      data.sort_order = Number((await getDb()).prepare('SELECT COALESCE(MAX(sort_order), -1) AS max FROM gallery').get().max) + 1;
    }
    const id = (await insertRecord('gallery', data));
    (await logActivity('created', 'gallery', id, cleanText(data.title || data.category, 100)));
    return Response.json({ item: (await getGallery(true)).find((item) => item.id === id) }, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
