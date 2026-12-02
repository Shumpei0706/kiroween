import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const fixtures = JSON.parse(readFileSync(path.join(ROOT, 'fixtures', 'acceptance.json'), 'utf8'));
export const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
