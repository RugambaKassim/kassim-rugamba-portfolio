import { getDb, logActivity } from '@/lib/db';
import { badRequest, notFound, parseId, readJson, serverError } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { id: rawId } = await params;
    const id = parseId(rawId);
    if (!id) return notFound();
    const body = await (await readJson(request));
    const status = body.status;
    if (!['new', 'read', 'archived'].includes(status)) return badRequest('Choose a valid message status.');
    const info = (await getDb()).prepare('UPDATE messages SET status = ? WHERE id = ?').run(status, id);
    if (!info.changes) return notFound();
    (await logActivity('updated', 'message', id, `Message marked ${status}`));
    return Response.json({ ok: true });
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { id: rawId } = await params;
    const id = parseId(rawId);
    if (!id) return notFound();
    const info = (await getDb()).prepare('DELETE FROM messages WHERE id = ?').run(id);
    if (!info.changes) return notFound();
    (await logActivity('deleted', 'message', id, 'Contact message removed'));
    return Response.json({ ok: true });
  } catch (error) {
    return serverError(error);
  }
}
