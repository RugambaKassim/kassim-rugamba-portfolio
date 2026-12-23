import { getDb, logActivity } from '@/lib/db';
import { badRequest, cleanText, insertRecord, prepareFields, readJson, serverError, uniqueSlug } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getResearch } from '@/lib/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const RESEARCH_FIELDS = [
  'slug', 'title', 'role', 'organization', 'year', 'type', 'summary', 'contributions', 'external_url',
  'pdf_media_id', 'featured', 'status', 'sort_order',
];
const STATUSES = ['published', 'draft', 'archived'];

export function validateResearchData(data) {
  if (data.title !== undefined && !String(data.title).trim()) return 'Research title is required.';
  if (data.status !== undefined && !STATUSES.includes(data.status)) return 'Choose a valid publication status.';
  if (data.external_url && !data.external_url.startsWith('http://') && !data.external_url.startsWith('https://')) return 'Links must start with https://';
  return '';
}

export async function GET(request) {
  const auth = await requireApiOwner(request);
  if (auth.error) return auth.error;
  return Response.json({ items: (await getResearch(true)) });
}

export async function POST(request) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const body = await (await readJson(request));
    const data = prepareFields(body, RESEARCH_FIELDS);
    if (!String(data.title || '').trim()) return badRequest('Research title is required.');
    const problem = validateResearchData(data);
    if (problem) return badRequest(problem);
    data.slug = (await uniqueSlug('research', data.slug || data.title));
    if (data.contributions === undefined) data.contributions = '[]';
    if (data.status === undefined) data.status = 'draft';
    if (data.sort_order === undefined) {
      data.sort_order = Number((await getDb()).prepare('SELECT COALESCE(MAX(sort_order), -1) AS max FROM research').get().max) + 1;
    }
    const id = (await insertRecord('research', data));
    (await logActivity('created', 'research', id, cleanText(data.title, 120)));
    return Response.json({ item: (await getResearch(true)).find((item) => item.id === id) }, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
