import { getSettings, logActivity, setSetting } from '@/lib/db';
import { badRequest, cleanText, readJson, serverError } from '@/lib/api-helpers';
import { requireApiOwner } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const KEYS = [
  'site_title',
  'site_description',
  'hero_label',
  'contact_intro',
  'footer_tagline',
  'accent_color',
  'forest_color',
  'gold_color',
  'projects_intro',
];

export async function GET(request) {
  const auth = await requireApiOwner(request);
  if (auth.error) return auth.error;
  return Response.json({ settings: (await getSettings()) });
}

export async function PATCH(request) {
  const auth = await requireApiOwner(request, { mutation: true });
  if (auth.error) return auth.error;
  try {
    const body = await (await readJson(request));
    let changed = 0;
    for (const key of KEYS) {
      if (!Object.prototype.hasOwnProperty.call(body, key)) continue;
      const value = cleanText(body[key], key === 'contact_intro' || key === 'site_description' ? 5000 : 500);
      if (key.endsWith('_color') && !/^#[0-9a-fA-F]{6}$/.test(value)) return badRequest('Colors must use a six-digit hex value.');
      if (key === 'site_title' && !value.trim()) return badRequest('Site title is required.');
      setSetting(key, value);
      changed += 1;
    }
    if (!changed) return badRequest('No changes to save.');
    (await logActivity('updated', 'settings', 'site', 'Website settings updated'));
    return Response.json({ ok: true, settings: (await getSettings()) });
  } catch (error) {
    return serverError(error);
  }
}
