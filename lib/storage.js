import fs from 'node:fs';
import path from 'node:path';
import { getCloudflareEnv, UPLOADS_DIR } from './db';

export async function saveFile(key, buffer) {
  const env = await getCloudflareEnv();
  const bucket = env?.FILES;
  if (bucket) {
    await bucket.put(key, buffer);
    return;
  }
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOADS_DIR, key), buffer);
}

export async function readFile(key) {
  const env = await getCloudflareEnv();
  const bucket = env?.FILES;
  if (bucket) {
    const obj = await bucket.get(key);
    if (!obj) return null;
    const ab = await obj.arrayBuffer();
    return Buffer.from(ab);
  }
  const p = path.join(UPLOADS_DIR, path.basename(key));
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p);
}

export async function deleteFile(key) {
  const env = await getCloudflareEnv();
  const bucket = env?.FILES;
  if (bucket) {
    try { await bucket.delete(key); } catch {}
    return;
  }
  const p = path.join(UPLOADS_DIR, path.basename(key));
  try { fs.unlinkSync(p); } catch {}
}
