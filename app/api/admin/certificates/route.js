import { getDb, logActivity } from '@/lib/db';
import { badRequest, cleanText, insertRecord, prepareFields, readJson, serverError } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getAdminCertificates } from '@/lib/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const CERTIFICATE_CATEGORIES = [
  'MIT Open Learning', 'Artificial Intelligence', 'Data Science', 'Programming', 'Leadership',
  'Entrepreneurship', 'Sustainability', 'Languages', 'Academic Recognition',
];

export const CERTIFICATE_FIELDS = [
  'title', 'institution', 'awarded_date', 'credential_id', 'verify_url', 'verify_public', 'category',
  'file_id', 'private_file_id', 'download_enabled', 'is_public', 'sort_order',
];

export function validateCertificateData(data) {
  if (data.title !== undefined && !String(data.title).trim()) return 'Certificate title is required.';
  if (data.category !== undefined && data.category && !CERTIFICATE_CATEGORIES.includes(data.category)) return 'Choose a valid category.';
  if (data.verify_url && !data.verify_url.startsWith('http://') && !data.verify_url.startsWith('https://')) return 'Verification links must start with https://';
  if (data.awarded_date && !/^\d{4}-\d{2}-\d{2}$/.test(data.awarded_date)) return 'Use the date format YYYY-MM-DD.';
  return '';
}

export async function GET(request) {
  const auth = await requireApiOwner(request);
  if (auth.error) return auth.error;
  return Response.json({ items: (await getAdminCertificates()) });
}

export async function POST(request) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const body = await (await readJson(request));
    const data = prepareFields(body, CERTIFICATE_FIELDS);
    if (!String(data.title || '').trim()) return badRequest('Certificate title is required.');
    const problem = validateCertificateData(data);
    if (problem) return badRequest(problem);
    if (!data.category) data.category = 'Academic Recognition';
    if (data.is_public === undefined) data.is_public = 0;
    if (data.verify_public === undefined) data.verify_public = 0;
    if (data.download_enabled === undefined) data.download_enabled = 1;
    if (data.sort_order === undefined) {
      data.sort_order = Number((await getDb()).prepare('SELECT COALESCE(MAX(sort_order), -1) AS max FROM certificates').get().max) + 1;
    }
    const id = (await insertRecord('certificates', data));
    (await logActivity('created', 'certificate', id, cleanText(data.title, 120)));
    return Response.json({ item: (await getAdminCertificates()).find((item) => item.id === id) }, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
