import { getDb, parseJson } from '@/lib/db';
import { getDefaultCv } from '@/lib/queries';
import { getMedia, mediaResponse } from '@/lib/upload';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function jsonError(message, status = 404) {
  return Response.json({ error: message }, { status });
}

export async function GET(request, { params }) {
  const { path = [] } = await params;
  const db = (await getDb());
  const url = new URL(request.url);
  const download = url.searchParams.get('download') === '1';
  const [kind, rawId, sub, extra] = path;
  const id = Number(rawId);
  const hasId = Number.isInteger(id) && id > 0;

  if (kind === 'portrait') {
    const profile = db.prepare('SELECT portrait_media_id FROM profile WHERE id = 1').get();
    const media = (await getMedia(profile?.portrait_media_id));
    if (!media) return jsonError('Portrait not found.');
    return (await mediaResponse(media, { cache: 'public, max-age=300' }));
  }

  if (kind === 'cv') {
    const doc = (await getDefaultCv());
    if (!doc) return jsonError('No public CV is available.');
    const media = (await getMedia(doc.media_id));
    if (!media) return jsonError('CV file not found.');
    return (await mediaResponse(media, { download: url.searchParams.get('preview') !== '1', cache: 'public, max-age=60' }));
  }

  if (kind === 'book' && hasId) {
    const book = db
      .prepare(
        `SELECT b.*, (SELECT COUNT(*) FROM book_pages p WHERE p.book_id = b.id) AS page_count
         FROM books b WHERE b.id = ? AND b.status = 'published'`
      )
      .get(id);
    if (!book || !book.page_count) return jsonError('Book not found.');
    if (sub === 'cover') {
      const media = (await getMedia(book.cover_media_id));
      if (!media) return jsonError('Cover not found.');
      return (await mediaResponse(media, { cache: 'public, max-age=300' }));
    }
    if (sub === 'file' || sub === 'download') {
      if (!book.allow_download) return jsonError('Download is not enabled for this book.', 403);
      const media = (await getMedia(book.file_media_id));
      if (!media) return jsonError('This book has no downloadable file.');
      return (await mediaResponse(media, { download: sub === 'download' || download, cache: 'public, max-age=60' }));
    }
  }

  if (kind === 'certificate' && hasId && sub === 'file') {
    const cert = db.prepare('SELECT * FROM certificates WHERE id = ? AND is_public = 1').get(id);
    if (!cert || !cert.file_id) return jsonError('Certificate not found.');
    if (download && !cert.download_enabled) return jsonError('Download is not enabled for this certificate.', 403);
    const media = (await getMedia(cert.file_id));
    if (!media) return jsonError('Certificate file not found.');
    return (await mediaResponse(media, { download, cache: 'public, max-age=300' }));
  }

  if (kind === 'project' && hasId) {
    const project = db.prepare("SELECT * FROM projects WHERE id = ? AND status = 'published'").get(id);
    if (!project) return jsonError('Project not found.');
    if (sub === 'cover') {
      const media = (await getMedia(project.cover_media_id));
      if (!media) return jsonError('Cover not found.');
      return (await mediaResponse(media, { cache: 'public, max-age=300' }));
    }
    if (sub === 'video') {
      const media = (await getMedia(project.video_media_id));
      if (!media) return jsonError('Video not found.');
      return (await mediaResponse(media, { cache: 'public, max-age=300' }));
    }
    if (sub === 'gallery' && extra) {
      const allowed = parseJson(project.gallery);
      if (!allowed.includes(extra)) return jsonError('Image not found.');
      const media = (await getMedia(extra));
      if (!media) return jsonError('Image not found.');
      return (await mediaResponse(media, { cache: 'public, max-age=300' }));
    }
    if (sub === 'document' && extra) {
      const docs = parseJson(project.documents);
      if (!docs.some((doc) => doc && doc.mediaId === extra)) return jsonError('Document not found.');
      const media = (await getMedia(extra));
      if (!media) return jsonError('Document not found.');
      return (await mediaResponse(media, { cache: 'public, max-age=60' }));
    }
  }

  if (kind === 'research' && hasId && sub === 'pdf') {
    const research = db.prepare("SELECT * FROM research WHERE id = ? AND status = 'published'").get(id);
    const media = (await getMedia(research?.pdf_media_id));
    if (!media) return jsonError('Paper not found.');
    return (await mediaResponse(media, { cache: 'public, max-age=300' }));
  }

  if (kind === 'experience' && hasId && sub === 'certificate') {
    const entry = db.prepare('SELECT * FROM experience WHERE id = ? AND published = 1').get(id);
    const media = (await getMedia(entry?.certificate_media_id));
    if (!media) return jsonError('Certificate not found.');
    return (await mediaResponse(media, { cache: 'public, max-age=60' }));
  }

  if (kind === 'leadership' && hasId) {
    const entry = db.prepare('SELECT * FROM leadership WHERE id = ? AND published = 1').get(id);
    if (!entry) return jsonError('Entry not found.');
    const map = { logo: 'logo_media_id', photo: 'photo_media_id', credential: 'credential_media_id' };
    const media = map[sub] ? (await getMedia(entry[map[sub]])) : null;
    if (!media) return jsonError('File not found.');
    return (await mediaResponse(media, { cache: 'public, max-age=300' }));
  }

  if (kind === 'gallery' && hasId) {
    const item = db.prepare('SELECT * FROM gallery WHERE id = ? AND published = 1').get(id);
    const media = (await getMedia(item?.media_id));
    if (!media) return jsonError('Media not found.');
    return (await mediaResponse(media, { cache: 'public, max-age=300' }));
  }

  return jsonError('Not found.');
}
