// Static build: public/ + src/ + assets/art/ -> dist/. No bundler, no dependencies.
import { cp, mkdir, rm, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '..');

export async function build({ out = path.join(ROOT, 'dist') } = {}) {
  const resolved = path.resolve(out);
  // Only clean directories this script owns: ./dist or a temp dir named tgp-*.
  if (resolved !== path.join(ROOT, 'dist') && !path.basename(resolved).startsWith('tgp-')) {
    throw new Error(`refusing to clean ${resolved}`);
  }
  await rm(resolved, { recursive: true, force: true });
  await mkdir(resolved, { recursive: true });
  await cp(path.join(ROOT, 'public'), resolved, { recursive: true });
  await cp(path.join(ROOT, 'src'), path.join(resolved, 'src'), { recursive: true });
  await mkdir(path.join(resolved, 'art'), { recursive: true });
  for (const f of await readdir(path.join(ROOT, 'assets', 'art'))) {
    if (f.endsWith('.webp')) await cp(path.join(ROOT, 'assets', 'art', f), path.join(resolved, 'art', f));
  }
  return resolved;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = await build();
  console.log(`built ${path.relative(ROOT, out)}/`);
}
