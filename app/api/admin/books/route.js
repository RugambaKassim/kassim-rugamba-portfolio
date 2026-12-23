import { getDb, logActivity } from '@/lib/db';
import { badRequest, cleanText, insertRecord, prepareFields, readJson, serverError, uniqueSlug } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getAdminBookById, getAdminBooks } from '@/lib/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const BOOK_FIELDS = [
  'slug', 'title', 'subtitle', 'author', 'description', 'cover_color', 'accent_color', 'motif',
  'editorial_notes', 'cover_media_id', 'file_media_id', 'status', 'allow_download', 'sort_order',
];
const MOTIFS = ['baobab', 'waves', 'branches', 'network'];
const STATUSES = ['draft', 'published'];

export function validateBookData(data) {
  if (data.title !== undefined && !String(data.title).trim()) return 'Book title is required.';
  if (data.status !== undefined && !STATUSES.includes(data.status)) return 'Choose a valid book status.';
  if (data.motif !== undefined && !MOTIFS.includes(data.motif)) return 'Choose a valid cover motif.';
  for (const key of ['cover_color', 'accent_color']) {
    if (data[key] !== undefined && !/^#[0-9a-fA-F]{6}$/.test(data[key])) return 'Cover colors must use a six-digit hex value.';
  }
  return '';
}

export async function GET(request) {
  const auth = await requireApiOwner(request);
  if (auth.error) return auth.error;
  return Response.json({ items: (await getAdminBooks()) });
}

export async function POST(request) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const body = await (await readJson(request));
    const data = prepareFields(body, BOOK_FIELDS);
    if (!String(data.title || '').trim()) return badRequest('Book title is required.');
    const problem = validateBookData(data);
    if (problem) return badRequest(problem);
    data.slug = (await uniqueSlug('books', data.slug || data.title));
    if (data.author === undefined || !data.author) data.author = 'Kassim Rugamba';
    data.status = data.status || 'draft';
    if (data.sort_order === undefined) {
      data.sort_order = Number((await getDb()).prepare('SELECT COALESCE(MAX(sort_order), -1) AS max FROM books').get().max) + 1;
    }
    const id = (await insertRecord('books', data));
    (await logActivity('created', 'book', id, cleanText(data.title, 120)));
    return Response.json({ item: (await getAdminBookById(id)) }, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
