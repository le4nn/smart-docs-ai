import fs from 'node:fs/promises';
import path from 'node:path';

export async function ensureDir(dir: string) {
  try {
    await fs.mkdir(dir, { recursive: true });
  } catch (e) {
    // ignore
  }
}

export function safeJoin(base: string, target: string) {
  const p = path.join(base, target);
  const rel = path.relative(base, p);
  if (rel.startsWith('..')) throw new Error('Path traversal');
  return p;
}
