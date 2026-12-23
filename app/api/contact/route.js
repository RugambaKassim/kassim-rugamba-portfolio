import crypto from 'node:crypto';
import { getDb, nowIso } from '@/lib/db';
import { isSameOrigin } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const buckets = (globalThis.__krContactBuckets ||= new Map());
const CATEGORIES = [
  'Research collaboration',
  'Internship',
  'Entrepreneurship',
  'Speaking invitation',
  'Mentorship',
  'Fellowship',
  'General inquiry',
];

function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  return (forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || 'local').trim();
}

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: 'Origin not allowed.' }, { status: 403 });
  }
  let body = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Enter your message details.' }, { status: 400 });
  }

  if (String(body.website || '').trim() !== '') {
    return Response.json({ error: 'The message could not be sent.' }, { status: 400 });
  }

  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const organization = String(body.organization || '').trim();
  const category = CATEGORIES.includes(body.subject_category) ? body.subject_category : null;
  const subject = String(body.subject || '').trim();
  const message = String(body.message || '').trim();

  if (name.length < 2 || name.length > 120) return Response.json({ error: 'Enter your full name.' }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
    return Response.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }
  if (organization.length > 160) return Response.json({ error: 'Organization name is too long.' }, { status: 400 });
  if (!category) return Response.json({ error: 'Choose a subject category.' }, { status: 400 });
  if (subject.length < 2 || subject.length > 180) return Response.json({ error: 'Enter a subject.' }, { status: 400 });
  if (message.length < 10 || message.length > 6000) {
    return Response.json({ error: 'Write a message between 10 and 6000 characters.' }, { status: 400 });
  }

  const ip = clientIp(request);
  const now = Date.now();
  const recent = (buckets.get(ip) || []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 4) {
    return Response.json({ error: 'You have sent several messages. Please try again later.' }, { status: 429 });
  }

  try {
    const db = (await getDb());
    db.prepare(
      `INSERT INTO messages (name, email, organization, subject_category, subject, message, status, ip_hash, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'new', ?, ?)`
    ).run(
      name,
      email,
      organization,
      category,
      subject,
      message,
      crypto.createHash('sha256').update(`${ip}:${process.env.SESSION_SECRET || 'local'}`).digest('hex').slice(0, 32),
      nowIso()
    );
    recent.push(now);
    buckets.set(ip, recent);
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error('Contact save failed', error);
    return Response.json({ error: 'Your message was not saved. Please try again.' }, { status: 500 });
  }
}
