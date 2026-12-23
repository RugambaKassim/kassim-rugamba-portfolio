import { getDb, logActivity } from '@/lib/db';
import { badRequest, cleanText, insertRecord, parseId, prepareFields, readJson, serverError, uniqueSlug, updateRecord } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getAdminProjects } from '@/lib/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const PROJECT_FIELDS = [
  'slug', 'title', 'role', 'category', 'program', 'stage', 'summary', 'description', 'features',
  'contribution', 'cover_art', 'cover_media_id', 'gallery', 'documents', 'video_url', 'video_media_id',
  'live_url', 'featured', 'status', 'sort_order',
];
const STATUSES = ['published', 'draft', 'archived'];
const ART = ['greenconnect', 'safe-mama', 'agrisimu', 'bridge'];

export function validateProjectData(data, existing = null) {
  if (data.title !== undefined && !String(data.title).trim()) return 'Project title is required.';
  if (data.status !== undefined && !STATUSES.includes(data.status)) return 'Choose a valid project status.';
  if (data.cover_art !== undefined && data.cover_art && !ART.includes(data.cover_art)) return 'Choose a valid built-in illustration.';
  for (const field of ['live_url', 'video_url']) {
    if (data[field] && !data[field].startsWith('http://') && !data[field].startsWith('https://')) return 'Links must start with https://';
  }
  if (!existing && data.status === undefined) data.status = 'draft';
  return '';
}

export async function GET(request) {
  const auth = await requireApiOwner(request);
  if (auth.error) return auth.error;
  return Response.json({ items: (await getAdminProjects()) });
}

export async function POST(request) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const body = await (await readJson(request));
    const data = prepareFields(body, PROJECT_FIELDS);
    if (!String(data.title || '').trim()) return badRequest('Project title is required.');
    const problem = validateProjectData(data);
    if (problem) return badRequest(problem);
    data.slug = (await uniqueSlug('projects', data.slug || data.title));
    data.slug = data.slug || (await uniqueSlug('projects', 'project'));
    for (const field of ['features', 'gallery', 'documents']) if (data[field] === undefined) data[field] = '[]';
    if (data.status === undefined) data.status = 'draft';
    if (data.sort_order === undefined) {
      data.sort_order = Number((await getDb()).prepare('SELECT COALESCE(MAX(sort_order), -1) AS max FROM projects').get().max) + 1;
    }
    const id = (await insertRecord('projects', data));
    (await logActivity('created', 'project', id, cleanText(data.title, 120)));
    return Response.json({ item: (await getAdminProjects()).find((p) => p.id === id) }, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
