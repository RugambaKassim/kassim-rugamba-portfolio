import { destroySession, isSameOrigin } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: 'Origin not allowed.' }, { status: 403 });
  }
  await destroySession();
  return Response.json({ ok: true });
}
