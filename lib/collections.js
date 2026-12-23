export const COLLECTIONS = {
  education: {
    label: 'Education',
    singular: 'education entry',
    table: 'education',
    order: 'sort_order ASC, id ASC',
    fields: ['institution', 'degree', 'period', 'description', 'bullets', 'sort_order', 'published'],
    json: ['bullets'],
    bool: ['published'],
  },
  experience: {
    label: 'Experience',
    singular: 'experience entry',
    table: 'experience',
    order: 'sort_order ASC, id ASC',
    fields: ['role', 'organization', 'period', 'summary', 'bullets', 'certificate_media_id', 'sort_order', 'published'],
    json: ['bullets'],
    bool: ['published'],
  },
  leadership: {
    label: 'Leadership',
    singular: 'leadership entry',
    table: 'leadership',
    order: 'sort_order ASC, id ASC',
    fields: ['role', 'organization', 'period', 'description', 'bullets', 'logo_media_id', 'photo_media_id', 'credential_media_id', 'sort_order', 'published'],
    json: ['bullets'],
    bool: ['published'],
  },
  awards: {
    label: 'Awards',
    singular: 'award',
    table: 'awards',
    order: 'sort_order ASC, id ASC',
    fields: ['title', 'description', 'sort_order', 'published'],
    json: [],
    bool: ['published'],
  },
  skills: {
    label: 'Skills',
    singular: 'skill group',
    table: 'skills',
    order: 'sort_order ASC, id ASC',
    fields: ['category', 'skills', 'sort_order'],
    json: [],
    bool: [],
  },
  languages: {
    label: 'Languages',
    singular: 'language',
    table: 'languages',
    order: 'sort_order ASC, id ASC',
    fields: ['name', 'level', 'sort_order'],
    json: [],
    bool: [],
  },
};

export function getCollection(type) {
  return Object.prototype.hasOwnProperty.call(COLLECTIONS, type) ? COLLECTIONS[type] : null;
}

export function serializeCollectionRow(row, config) {
  if (!row) return row;
  const out = { ...row };
  for (const key of config.json) {
    try {
      out[key] = JSON.parse(row[key] || '[]');
    } catch {
      out[key] = [];
    }
  }
  for (const key of config.bool) out[key] = Boolean(row[key]);
  return out;
}
