// Local static preview of dist/ only. Binds to 127.0.0.1. Serves no dotfiles and nothing outside dist/.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DIST = path.resolve(here, '..', 'dist');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
};

export const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
};

export function createServer(dist = DEFAULT_DIST) {
  const base = path.resolve(dist);
  return http.createServer(async (req, res) => {
    const fail = (code) => {
      res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS });
      res.end(code === 404 ? 'Not found' : 'Method not allowed');
    };
    if (req.method !== 'GET' && req.method !== 'HEAD') return fail(405);
    let rel;
    try {
      rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
      return fail(404);
    }
    if (rel.endsWith('/')) rel += 'index.html';
    const parts = rel.split('/').filter(Boolean);
    if (rel.includes('\0') || parts.some((p) => p.startsWith('.') || p === '..')) return fail(404);
    const file = path.join(base, ...parts);
    if (!file.startsWith(base + path.sep)) return fail(404);
    const type = TYPES[path.extname(file)];
    if (!type) return fail(404);
    try {
      if (!(await stat(file)).isFile()) return fail(404);
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length, ...SECURITY_HEADERS });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch {
      fail(404);
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4186);
  const server = createServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`Two Ghost Painters preview: http://127.0.0.1:${port}/ (serving dist/)`);
  });
}
