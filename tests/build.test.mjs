import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync, readdirSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { build } from '../scripts/build.mjs';
import { createServer } from '../scripts/preview.mjs';

async function withBuild(fn) {
  const out = path.join(mkdtempSync(path.join(os.tmpdir(), 'tgp-')), 'tgp-dist');
  await build({ out });
  try {
    await fn(out);
  } finally {
    await rm(path.dirname(out), { recursive: true, force: true });
  }
}

test('build output contains the page, modules, styles and all 7 images', async () => {
  await withBuild((out) => {
    for (const f of ['index.html', 'styles.css', 'src/app.js', 'src/state.js', 'src/model.js', 'src/language.js', 'src/layout.js', 'src/strings.js']) {
      assert.ok(existsSync(path.join(out, f)), f);
    }
    assert.ok(existsSync(path.join(out, '_headers')), '_headers is published for Cloudflare static assets');
    const art = readdirSync(path.join(out, 'art')).sort();
    assert.deepEqual(art, [
      'flower.webp', 'heart.webp', 'painter-ao.webp', 'painter-beni.webp', 'print-studio.webp', 'scene-ghost.webp', 'star.webp',
    ]);
    assert.ok(!existsSync(path.join(out, '.git')));
    assert.ok(!existsSync(path.join(out, 'docs')));
    assert.ok(!existsSync(path.join(out, 'fixtures')));
  });
});

test('build refuses to clean an unrelated directory', async () => {
  await assert.rejects(() => build({ out: os.tmpdir() }));
});

test('LOCAL preview server: security headers, assets, and no traversal or dotfiles', async () => {
  await withBuild(async (out) => {
    const server = createServer(out);
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const base = `http://127.0.0.1:${server.address().port}`;
    try {
      const res = await fetch(`${base}/`);
      assert.equal(res.status, 200);
      const csp = res.headers.get('content-security-policy');
      assert.match(csp, /connect-src 'none'/);
      assert.match(csp, /frame-ancestors 'none'/);
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
      const html = await res.text();
      assert.match(html, /Two Ghost Painters/);
      for (const f of ['art/star.webp', 'art/painter-ao.webp', 'src/app.js', 'styles.css']) {
        const r = await fetch(`${base}/${f}`);
        assert.equal(r.status, 200, f);
        await r.arrayBuffer();
      }
      for (const bad of ['/../package.json', '/%2e%2e/package.json', '/.git/config', '/src/../../package.json', '/art/', '/nope.html', '/%00']) {
        const r = await fetch(`${base}${bad}`);
        assert.equal(r.status, 404, bad);
        await r.arrayBuffer();
      }
      const post = await fetch(`${base}/`, { method: 'POST' });
      assert.equal(post.status, 405);
      await post.arrayBuffer();
    } finally {
      server.close();
    }
  });
});
