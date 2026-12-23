import sanitizeHtml from 'sanitize-html';

const ALLOWED = {
  allowedTags: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h2', 'h3', 'blockquote', 'ul', 'ol', 'li', 'hr'],
  allowedAttributes: {},
  disallowedTagsMode: 'discard',
};

export function sanitizeBookHtml(html) {
  return sanitizeHtml(String(html || ''), ALLOWED).trim();
}

export function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function plainTextToHtml(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`)
    .join('\n');
}

export async function extractTextFromFile(originalName, buffer) {
  const ext = String(originalName || '').split('.').pop().toLowerCase();
  if (ext === 'txt') {
    return buffer.toString('utf8');
  }
  if (ext === 'pdf') {
    const mod = await import('pdf-parse/lib/pdf-parse.js');
    const pdfParse = mod.default || mod;
    const data = await pdfParse(buffer);
    return data.text || '';
  }
  if (ext === 'docx') {
    const mammoth = (await import('mammoth')).default || (await import('mammoth'));
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
  }
  throw Object.assign(new Error('Upload a PDF, DOCX or TXT file.'), { status: 400 });
}

export function paginateText(text, target = 1900) {
  const clean = String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/\u0000/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!clean) return [];
  const blocks = clean.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const pages = [];
  let current = [];
  let length = 0;

  const push = () => {
    if (current.length) {
      pages.push(plainTextToHtml(current.join('\n\n')));
      current = [];
      length = 0;
    }
  };

  for (const block of blocks) {
    if (block.length > target * 1.35) {
      push();
      const sentences = block.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [block];
      let chunk = '';
      for (const sentence of sentences) {
        if (chunk.length + sentence.length > target && chunk) {
          pages.push(plainTextToHtml(chunk.trim()));
          chunk = '';
        }
        chunk += sentence;
      }
      if (chunk.trim()) pages.push(plainTextToHtml(chunk.trim()));
      continue;
    }
    if (length + block.length > target && current.length) push();
    current.push(block);
    length += block.length + 2;
  }
  push();
  return pages;
}
