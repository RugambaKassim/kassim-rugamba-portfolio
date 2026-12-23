import { getDb, logActivity } from '@/lib/db';
import { badRequest, cleanText, notFound, parseId, prepareFields, readJson, serverError, updateRecord } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';
import { getAdminCertificates } from '@/lib/queries';
import { CERTIFICATE_FIELDS, validateCertificateData } from '../route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const { id: rawId } = await params;
    const id = parseId(rawId);
    if (!id) return notFound();
    const db = (await getDb());
    const existing = db.prepare('SELECT * FROM certificates WHERE id = ?').get(id);
    if (!existing) return notFound();
    const body = await (await readJson(request));
    const data = prepareFields(body, CERTIFICATE_FIELDS);
    const problem = validateCertificateData(data);
    if (problem) return badRequest(problem);
    if (Object.prototype.hasOwnProperty.call(data, 'category') && !data.category) data.category = 'Academic Recognition';
    (await updateRecord('certificates', id, data));
    (await logActivity('updated', 'certificate', id, cleanText(data.title || existing.title, 120)));
    return Response.json({ item: (await getAdminCertificates()).find((item) => item.id === id) });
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
    const db = (await getDb());
    const existing = db.prepare('SELECT * FROM certificates WHERE id = ?').get(id);
    if (!existing) return notFound();
    db.prepare('DELETE FROM certificates WHERE id = ?').run(id);
    (await logActivity('deleted', 'certificate', id, cleanText(existing.title, 120)));
    return Response.json({ ok: true });
  } catch (error) {
    return serverError(error);
  }
}
