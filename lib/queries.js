import { getDb, getSettings, parseJson } from './db';

const PUBLIC_SETTING_KEYS = [
  'site_title', 'site_description', 'hero_label', 'contact_intro',
  'footer_tagline', 'accent_color', 'forest_color', 'gold_color', 'projects_intro',
];

export async function getProfile() {
  const db = await getDb();
  const row = await db.prepare('SELECT * FROM profile WHERE id = 1').get();
  if (!row) return null;
  const text = (value) => String(value || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return {
    ...row,
    introParagraphs: text(row.intro),
    bioParagraphs: [row.bio1, row.bio2, row.bio3, row.bio4, row.bio5].filter(Boolean),
    portrait: row.portrait_media_id ? `/api/public/portrait?v=${encodeURIComponent(row.updated_at)}` : null,
  };
}

export async function getPublicSettings() {
  const all = await (await getSettings());
  return Object.fromEntries(PUBLIC_SETTING_KEYS.map((key) => [key, all[key] || '']));
}

export async function getEducation(includeHidden = false) {
  const db = await getDb();
  const where = includeHidden ? '' : 'WHERE published = 1';
  const rows = await db.prepare(`SELECT * FROM education ${where} ORDER BY sort_order ASC, id ASC`).all();
  return rows.map((row) => ({ ...row, bullets: parseJson(row.bullets) }));
}

export async function getExperience(includeHidden = false) {
  const db = await getDb();
  const where = includeHidden ? '' : 'WHERE published = 1';
  const rows = await db.prepare(`SELECT * FROM experience ${where} ORDER BY sort_order ASC, id ASC`).all();
  return rows.map((row) => ({
    ...row,
    bullets: parseJson(row.bullets),
    certificate_url: row.certificate_media_id ? `/api/public/experience/${row.id}/certificate` : null,
  }));
}

function mapProject(row, { detail = false } = {}) {
  if (!row) return row;
  const gallery = parseJson(row.gallery).map((mediaId) => ({
    mediaId,
    url: `/api/public/project/${row.id}/gallery/${mediaId}`,
  }));
  const documents = parseJson(row.documents)
    .filter((doc) => doc && doc.mediaId)
    .map((doc) => ({
      mediaId: doc.mediaId,
      title: doc.title || 'Supporting document',
      url: `/api/public/project/${row.id}/document/${doc.mediaId}`,
    }));
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    role: row.role,
    category: row.category,
    program: row.program,
    stage: row.stage,
    summary: row.summary,
    description: row.description,
    features: parseJson(row.features),
    contribution: row.contribution,
    featured: Boolean(row.featured),
    status: row.status,
    sort_order: row.sort_order,
    updated_at: row.updated_at,
    cover: row.cover_media_id
      ? `/api/public/project/${row.id}/cover?v=${encodeURIComponent(row.updated_at)}`
      : `/art/${row.cover_art || 'greenconnect'}.png`,
    coverIsUploaded: Boolean(row.cover_media_id),
    gallery: detail ? gallery : [],
    documents: detail ? documents : [],
    video_url: row.video_media_id
      ? `/api/public/project/${row.id}/video?v=${encodeURIComponent(row.updated_at)}`
      : row.video_url || '',
    live_url: row.live_url || '',
  };
}

export async function getProjects(includeHidden = false) {
  const db = await getDb();
  const where = includeHidden ? "WHERE status != 'archived'" : "WHERE status = 'published'";
  const rows = await db.prepare(`SELECT * FROM projects ${where} ORDER BY sort_order ASC, id ASC`).all();
  return rows.map((row) => mapProject(row));
}

export async function getProjectBySlug(slug) {
  const db = await getDb();
  const row = await db.prepare("SELECT * FROM projects WHERE slug = ? AND status = 'published'").get(slug);
  return mapProject(row, { detail: true });
}

export async function getAdminProjects() {
  const db = await getDb();
  const rows = await db.prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC').all();
  return rows.map((row) => ({
    ...row,
    features: parseJson(row.features),
    gallery: parseJson(row.gallery),
    documents: parseJson(row.documents),
    featured: Boolean(row.featured),
    cover: row.cover_media_id ? `/api/admin/media/${row.cover_media_id}` : `/art/${row.cover_art || 'greenconnect'}.png`,
    video_url: row.video_media_id ? `/api/admin/media/${row.video_media_id}` : row.video_url || '',
  }));
}

function mapResearch(row) {
  if (!row) return row;
  return {
    ...row,
    contributions: parseJson(row.contributions),
    featured: Boolean(row.featured),
    pdf_url: row.pdf_media_id ? `/api/public/research/${row.id}/pdf` : null,
  };
}

export async function getResearch(includeHidden = false) {
  const db = await getDb();
  const where = includeHidden ? "WHERE status != 'archived'" : "WHERE status = 'published'";
  const rows = await db.prepare(`SELECT * FROM research ${where} ORDER BY sort_order ASC, id ASC`).all();
  return rows.map(mapResearch);
}

export async function getResearchBySlug(slug) {
  const db = await getDb();
  const row = await db.prepare("SELECT * FROM research WHERE slug = ? AND status = 'published'").get(slug);
  return row ? mapResearch(row) : null;
}

function bookMeta(row) {
  if (!row) return row;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    author: row.author,
    description: row.description,
    cover_color: row.cover_color,
    accent_color: row.accent_color,
    motif: row.motif,
    status: row.status,
    allow_download: Boolean(row.allow_download),
    sort_order: row.sort_order,
    page_count: row.page_count ?? 0,
    updated_at: row.updated_at,
    cover_url: row.cover_media_id
      ? `/api/public/book/${row.id}/cover?v=${encodeURIComponent(row.updated_at)}`
      : null,
    file_url: row.file_media_id ? `/api/public/book/${row.id}/file?v=${encodeURIComponent(row.updated_at)}` : null,
    download_url:
      row.file_media_id && row.allow_download
        ? `/api/public/book/${row.id}/download?v=${encodeURIComponent(row.updated_at)}`
        : null,
  };
}

export async function getPublishedBooks() {
  const db = await getDb();
  const rows = await db.prepare(
    `SELECT b.*, (SELECT COUNT(*) FROM book_pages p WHERE p.book_id = b.id) AS page_count
     FROM books b
     WHERE b.status = 'published'
       AND b.slug != 'from-pressure-to-choice'
       AND (SELECT COUNT(*) FROM book_pages p WHERE p.book_id = b.id) > 0
     ORDER BY b.sort_order ASC, b.id ASC`
  ).all();
  return rows.map(bookMeta);
}

export async function getPublishedBookById(id) {
  const db = await getDb();
  const row = await db.prepare(
    `SELECT b.*, (SELECT COUNT(*) FROM book_pages p WHERE p.book_id = b.id) AS page_count
     FROM books b WHERE b.id = ? AND b.status = 'published' AND b.slug != 'from-pressure-to-choice'`
  ).get(id);
  if (!row || !row.page_count) return null;
  const pages = await db.prepare('SELECT id, page_number, content_html FROM book_pages WHERE book_id = ? ORDER BY sort_order ASC, id ASC').all(row.id);
  return { ...bookMeta(row), pages };
}

export async function getAdminBooks() {
  const db = await getDb();
  const rows = await db.prepare(
    `SELECT b.*, (SELECT COUNT(*) FROM book_pages p WHERE p.book_id = b.id) AS page_count
     FROM books b ORDER BY b.sort_order ASC, b.id ASC`
  ).all();
  return rows.map((row) => ({
    ...bookMeta(row),
    editorial_notes: row.editorial_notes || '',
    cover_media_id: row.cover_media_id,
    cover_url: row.cover_media_id ? `/api/admin/media/${row.cover_media_id}` : null,
    file_media_id: row.file_media_id,
    gallery: [],
  }));
}

export async function getAdminBookById(id) {
  const db = await getDb();
  const row = await db.prepare('SELECT * FROM books WHERE id = ?').get(id);
  if (!row) return null;
  const pages = await db.prepare('SELECT id, page_number, content_html FROM book_pages WHERE book_id = ? ORDER BY sort_order ASC, id ASC').all(row.id);
  return {
    ...row,
    editorial_notes: row.editorial_notes || '',
    allow_download: Boolean(row.allow_download),
    cover_url: row.cover_media_id ? `/api/admin/media/${row.cover_media_id}` : null,
    file_url: row.file_media_id ? `/api/admin/media/${row.file_media_id}` : null,
    download_url: null,
    page_count: pages.length,
    pages,
  };
}

export async function getCertificates(includeHidden = false) {
  const db = await getDb();
  const where = includeHidden ? '' : 'WHERE c.is_public = 1';
  const rows = await db.prepare(
    `SELECT c.*, m.mime AS file_mime FROM certificates c LEFT JOIN media m ON m.id = c.file_id ${where} ORDER BY c.sort_order ASC, c.id ASC`
  ).all();
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    institution: row.institution,
    awarded_date: row.awarded_date,
    credential_id: row.credential_id,
    verify_url: row.verify_public ? row.verify_url : '',
    category: row.category,
    file_mime: row.file_mime || '',
    file_url: row.file_id ? `/api/public/certificate/${row.id}/file?v=${encodeURIComponent(row.updated_at)}` : null,
    download_url:
      row.file_id && row.download_enabled
        ? `/api/public/certificate/${row.id}/file?download=1&v=${encodeURIComponent(row.updated_at)}`
        : null,
    has_file: Boolean(row.file_id),
    download_enabled: Boolean(row.download_enabled),
    is_public: Boolean(row.is_public),
    sort_order: row.sort_order,
  }));
}

export async function getAdminCertificates() {
  const db = await getDb();
  const rows = await db.prepare(
    `SELECT c.*, m.mime AS file_mime, pm.mime AS private_mime
     FROM certificates c
     LEFT JOIN media m ON m.id = c.file_id
     LEFT JOIN media pm ON pm.id = c.private_file_id
     ORDER BY c.sort_order ASC, c.id ASC`
  ).all();
  return rows.map((row) => ({
    ...row,
    file_url: row.file_id ? `/api/admin/media/${row.file_id}` : null,
    private_file_url: row.private_file_id ? `/api/admin/media/${row.private_file_id}` : null,
    verify_public: Boolean(row.verify_public),
    download_enabled: Boolean(row.download_enabled),
    is_public: Boolean(row.is_public),
    has_private_file: Boolean(row.private_file_id),
  }));
}

export async function getLeadership(includeHidden = false) {
  const db = await getDb();
  const where = includeHidden ? '' : 'WHERE published = 1';
  const rows = await db.prepare(`SELECT * FROM leadership ${where} ORDER BY sort_order ASC, id ASC`).all();
  return rows.map((row) => ({
    ...row,
    bullets: parseJson(row.bullets),
    published: Boolean(row.published),
    logo_media_id: row.logo_media_id,
    photo_media_id: row.photo_media_id,
    credential_media_id: row.credential_media_id,
    logo_url: row.logo_media_id ? `/api/public/leadership/${row.id}/logo` : null,
    photo_url: row.photo_media_id ? `/api/public/leadership/${row.id}/photo` : null,
    credential_url: row.credential_media_id ? `/api/public/leadership/${row.id}/credential` : null,
  }));
}

export async function getAwards(includeHidden = false) {
  const db = await getDb();
  const where = includeHidden ? '' : 'WHERE published = 1';
  return await db.prepare(`SELECT * FROM awards ${where} ORDER BY sort_order ASC, id ASC`).all();
}

export async function getSkills(includeHidden = false) {
  const db = await getDb();
  return await db.prepare('SELECT * FROM skills ORDER BY sort_order ASC, id ASC').all();
}

export async function getLanguages() {
  const db = await getDb();
  return await db.prepare('SELECT * FROM languages ORDER BY sort_order ASC, id ASC').all();
}

export async function getGallery(includeHidden = false) {
  const db = await getDb();
  const where = includeHidden ? '' : 'WHERE published = 1';
  const rows = await db.prepare(`SELECT * FROM gallery ${where} ORDER BY sort_order ASC, id ASC`).all();
  return rows.map((row) => ({
    ...row,
    published: Boolean(row.published),
    url: row.media_id ? `/api/public/gallery/${row.id}?v=${encodeURIComponent(row.updated_at)}` : null,
  }));
}

export async function getPublicDocuments() {
  const db = await getDb();
  return await db.prepare('SELECT * FROM documents WHERE is_public = 1 AND media_id IS NOT NULL ORDER BY is_default DESC, sort_order ASC, id ASC').all();
}

export async function getAdminDocuments() {
  const db = await getDb();
  const rows = await db.prepare('SELECT * FROM documents ORDER BY is_default DESC, sort_order ASC, id ASC').all();
  return rows.map((row) => ({
    ...row,
    is_public: Boolean(row.is_public),
    is_default: Boolean(row.is_default),
    url: row.media_id ? `/api/admin/media/${row.media_id}` : null,
  }));
}

export async function getDefaultCv() {
  const docs = await (await getPublicDocuments());
  return docs[0] || null;
}

export async function getAdminOverview() {
  const db = await getDb();
  const one = async (sql) => (await db.prepare(sql).get()).count;
  return {
    publishedProjects: await one("SELECT COUNT(*) AS count FROM projects WHERE status = 'published'"),
    draftProjects: await one("SELECT COUNT(*) AS count FROM projects WHERE status != 'published'"),
    publicCertificates: await one('SELECT COUNT(*) AS count FROM certificates WHERE is_public = 1'),
    publicBooks: await one("SELECT COUNT(*) AS count FROM books WHERE status = 'published'"),
    draftBooks: await one("SELECT COUNT(*) AS count FROM books WHERE status != 'published'"),
    publishedResearch: await one("SELECT COUNT(*) AS count FROM research WHERE status = 'published'"),
    newMessages: await one("SELECT COUNT(*) AS count FROM messages WHERE status = 'new'"),
    galleryItems: await one('SELECT COUNT(*) AS count FROM gallery WHERE published = 1'),
    recent: await db.prepare('SELECT * FROM activity_log ORDER BY id DESC LIMIT 8').all(),
    recentMessages: await db.prepare('SELECT * FROM messages ORDER BY id DESC LIMIT 4').all(),
  };
}

