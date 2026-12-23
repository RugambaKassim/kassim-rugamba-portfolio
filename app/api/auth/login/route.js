import { createSession, isSameOrigin, verifyCredentials } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const attempts = (globalThis.__krLoginAttempts ||= new Map());

function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  return (forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || 'local').trim();
}

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: 'Origin not allowed.' }, { status: 403 });
  }
  const ip = clientIp(request);
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((time) => now - time < 15 * 60 * 1000);
  if (recent.length >= 8) {
    return Response.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });
  }
  recent.push(now);
  attempts.set(ip, recent);

  let body = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Enter your email and password.' }, { status: 400 });
  }
  const email = String(body.email || '').trim();
  const password = String(body.password || '');
  const user = await verifyCredentials(email, password);
  if (!user) {
    return Response.json({ error: 'The email or password is not correct.' }, { status: 401 });
  }
  attempts.delete(ip);
  const forwardedProto = request.headers.get('x-forwarded-proto') || '';
  const secure = forwardedProto.includes('https') || request.url.startsWith('https://');
  await createSession(user.id, secure);
  return Response.json({ ok: true, user: { name: user.name, email: user.email } });
}
