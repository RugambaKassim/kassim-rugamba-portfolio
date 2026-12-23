import { notFound } from 'next/navigation';
import CrudManager from '@/components/admin/CrudManager';
import { getCollection, serializeCollectionRow } from '@/lib/collections';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

const ALLOWED = ['education', 'experience', 'leadership', 'awards', 'skills', 'languages'];

export default async function AdminCollectionPage({ params }) {
  const { collection } = await params;
  if (!ALLOWED.includes(collection)) notFound();
  const config = (await getCollection(collection));
  if (!config) notFound();
  const db = await getDb();
  const rows = await db.prepare(`SELECT * FROM ${config.table} ORDER BY ${config.order}`).all();
  const items = rows.map((row) => serializeCollectionRow(row, config));
  return <CrudManager type={collection} initialItems={items} />;
}
