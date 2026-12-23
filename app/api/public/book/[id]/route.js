import { getPublishedBookById } from '@/lib/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return Response.json({ error: 'Book not found.' }, { status: 404 });
  const book = (await getPublishedBookById(numericId));
  if (!book) return Response.json({ error: 'Book not found.' }, { status: 404 });
  return Response.json({ book });
}
