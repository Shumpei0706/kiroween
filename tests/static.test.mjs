import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { read, ROOT } from './helpers.mjs';
import { STRINGS } from '../src/strings.js';
import { allInstructions } from '../src/model.js';

const srcFiles = readdirSync(path.join(ROOT, 'src')).filter((f) => f.endsWith('.js'));
const allSrc = srcFiles.map((f) => [f, read(`src/${f}`)]);

test('LOCAL: source uses no network, storage, console, URL or dynamic-markup APIs', () => {
  const banned = [
    /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /WebSocket/, /EventSource/, /\bimport\s*\(/,
    /localStorage/, /sessionStorage/, /indexedDB/, /document\.cookie/, /\bconsole\./,
    /innerHTML/, /outerHTML/, /insertAdjacentHTML/, /document\.write/, /\beval\s*\(/, /new Function/,
    /location\./, /history\./, /URLSearchParams/, /setAttribute\(\s*['"]style/, /setAttribute\(\s*['"]on/,
    /navigator\./, /Worker/, /serviceWorker/,
  ];
  for (const [file, src] of allSrc) {
    for (const re of banned) assert.doesNotMatch(src, re, `${file} matches ${re}`);
  }
});

test('LOCAL: only the app module touches the DOM, and the raw text is never rendered into messages', () => {
  for (const [file, src] of allSrc) {
    if (file !== 'app.js') assert.doesNotMatch(src, /\bdocument\b|\bwindow\b/, file);
  }
  const app = read('src/app.js');
  // state.text may only be used for the input value
  const uses = app.match(/state\.text/g) || [];
  assert.equal(uses.length, 1, 'state.text is used once, for input.value');
  assert.match(app, /input\.value = state\.text/);
});

test('page: CSP, no inline script/style, local assets only, language default en', () => {
  const html = read('public/index.html');
  assert.match(html, /<html lang="en">/);
  assert.match(html, /default-src 'none'/);
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /script-src 'self'/);
  assert.match(html, /style-src 'self'/);
  assert.match(html, /object-src 'none'/);
  assert.match(html, /base-uri 'none'/);
  assert.match(html, /form-action 'none'/);
  assert.doesNotMatch(html, /<style|<script(?![^>]*src=)|\son\w+=|style=|https?:\/\//i);
  const css = read('public/styles.css');
  assert.doesNotMatch(css, /https?:\/\/|@import|@font-face/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test('every image the code or CSS references exists in assets/art, and all 7 are used', () => {
  const text = allSrc.map(([, s]) => s).join('\n') + read('public/styles.css');
  const used = new Set();
  for (const m of text.matchAll(/art\/(?:\$\{[^}]+\}|[\w-]+)\.webp|art\/painter-\$\{[^}]+\}\.webp/g)) used.add(m[0]);
  assert.ok(used.size > 0);
  const expected = ['flower', 'heart', 'star', 'painter-ao', 'painter-beni', 'scene-ghost', 'print-studio'];
  for (const name of expected) assert.ok(existsSync(path.join(ROOT, 'assets/art', `${name}.webp`)), name);
  const src = text;
  for (const shape of ['star', 'flower', 'heart']) assert.ok(existsSync(path.join(ROOT, `assets/art/${shape}.webp`)));
  assert.match(src, /art\/\$\{painting\.shape\}\.webp/);
  assert.match(src, /art\/\$\{v\}\.webp/);
  assert.match(src, /art\/painter-\$\{who\}\.webp/);
  assert.match(src, /art\/scene-ghost\.webp/);
  assert.match(src, /art\/print-studio\.webp/);
});

test('accessibility guards in source and CSS', () => {
  const app = read('src/app.js');
  const css = read('public/styles.css');
  assert.match(app, /aria-label/);
  assert.match(app, /alt: ''/, 'decorative images have empty alt');
  assert.match(app, /e\.isComposing/);
  assert.match(app, /keyCode === 229/);
  assert.match(app, /compositionend/);
  assert.match(app, /autocomplete: 'off'/);
  assert.match(app, /spellcheck: 'false'/);
  assert.doesNotMatch(app, /maxlength/i);
  assert.match(css, /min-height: 48px/);
  assert.match(css, /max\(48px/);
  assert.match(css, /:focus-visible/);
  assert.equal((read('public/index.html').match(/aria-live/g) || []).length, 1, 'one live region');
  assert.doesNotMatch(app, /aria-live|role: 'alert'/);
  assert.doesNotMatch(app, /<form|createElement\('form'/);
});

test('Japanese UI strings contain no ASCII words in sentences, cards or captions', () => {
  const ja = STRINGS.ja;
  const strings = [
    ja.langNote, ja.latest, ja.newRequest, ja.discover, ja.see, ja.change, ja.paint, ja.next, ja.matched,
    ja.choose, ja.placeHead, ja.placeBody, ja.countHead, ja.moreWords, ja.close, ja.typeMode, ja.cardMode,
    ja.inputLabel, ja.inputHelp, ja.error, ja.stampSee, ja.stampChange,
    ...Object.values(ja.option.place), ...Object.values(ja.option.shape), ...Object.values(ja.option.count),
    ...Object.values(ja.legend), ...Object.values(ja.axisName), ...Object.values(ja.painter),
  ];
  for (const s of strings) assert.doesNotMatch(s, /[A-Za-z]/, s);
  for (const ins of allInstructions()) {
    if (ins.place === 'side') continue;
    for (const count of [1, 2, 3]) {
      assert.doesNotMatch(ja.caption(ja.painter.ao, { ...ins, place: ins.place, count }), /[A-Za-z]/);
    }
    assert.doesNotMatch(ja.countBody(ins.shape), /[A-Za-z]/);
  }
});

test('error messages carry no placeholders for input', () => {
  assert.equal(typeof STRINGS.en.error, 'string');
  assert.equal(typeof STRINGS.ja.error, 'string');
});

test('custom agents/specs exist under .kiro', () => {
  for (const f of ['requirements.md', 'design.md', 'tasks.md']) {
    assert.ok(existsSync(path.join(ROOT, '.kiro/specs/two-ghost-painters', f)), f);
  }
});

test('localization guards: no footer; stale live text is cleared', () => {
  const app = read('src/app.js');
  assert.doesNotMatch(app, /footer|t\.credit/);
  assert.doesNotMatch(app, /STRINGS\.en\./, 'no hard-coded English strings in the view');
  assert.match(app, /live\.lang = state\.locale/);
  assert.match(app, /if \(!state\.notice\) \{[^}]*live\.textContent = ''/s);
});

test('preview default port is 4186', () => {
  assert.match(read('scripts/preview.mjs'), /process\.env\.PORT \|\| 4186/);
});

test('STYLE: strict CSP needs no inline or CSSOM styles; CSS geometry mirrors layout.js', async () => {
  const app = read('src/app.js');
  assert.doesNotMatch(app, /\.style\b|cssText|style:|'style'/);
  const css = read('public/styles.css');
  const { GHOST, STAMP_SIZE, HIT_SIZE, GROUP_CENTER, stampOffsets } = await import('../src/layout.js');
  assert.match(css, new RegExp(`\\.ghost \\{[^}]*width: ${GHOST.size}%`));
  assert.match(css, new RegExp(`width: ${STAMP_SIZE}cqw`));
  assert.match(css, new RegExp(`width: max\\(48px, ${HIT_SIZE}%\\)`));
  for (const [place, c] of Object.entries(GROUP_CENTER)) {
    assert.match(css, new RegExp(`\\.at-${place} \\{ left: ${c.x}%; top: ${c.y}%; \\}`), place);
  }
  for (const count of [1, 2, 3]) {
    stampOffsets(count).forEach(({ dx, dy }, i) => {
      assert.match(css, new RegExp(`\\.p${count}-${i} \\{ --dx: ${dx}; --dy: ${dy}; \\}`), `p${count}-${i}`);
    });
  }
});

test('STYLE: night frame, paper panels, bright focus ring, print motion respects reduced motion', () => {
  const css = read('public/styles.css');
  assert.match(css, /--night: #16212c/);
  assert.match(css, /\.panel \{[^}]*background: var\(--paper\)/);
  assert.match(css, /box-shadow: 0 0 0 6px var\(--glow\)/);
  assert.match(css, /\.stamp\.print \{ animation: print 200ms/);
  assert.match(css, /prefers-reduced-motion: reduce[^}]*animation: none/s);
  assert.match(css, /\.word-btn \{[^}]*min-height: 44px/s);
  assert.match(css, /\.btn \{[^}]*min-height: 56px/s);
});

test('INTERACTION: differing words are buttons; only changed painters print; one-shot effects reset', () => {
  const app = read('src/app.js');
  assert.match(app, /word-btn/);
  assert.match(app, /dispatch\(\{ type: 'chooseHint', axis: seg\.axis \}\)/);
  assert.match(app, /state\.printed\.includes\('ao'\)/);
  assert.match(app, /state\.printed\.includes\('beni'\)/);
  assert.match(app, /printed: \[\]/);
  assert.match(app, /against: state\.lastPainted/);
  assert.match(app, /type: 'startCompose'/);
  assert.match(app, /type: 'applyCompose'/);
  assert.match(app, /type: 'replay'/);
});

test('HEADERS: public/_headers carries CSP with frame-ancestors none and hardening headers', () => {
  const headers = read('public/_headers');
  assert.match(headers, /^\/\*\n/);
  const csp = headers.match(/Content-Security-Policy: (.+)/)[1];
  for (const d of ["default-src 'none'", "script-src 'self'", "style-src 'self'", "img-src 'self'", "connect-src 'none'",
    "object-src 'none'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'"]) {
    assert.ok(csp.includes(d), d);
  }
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|\*|https?:/);
  assert.match(headers, /X-Content-Type-Options: nosniff/);
  assert.match(headers, /Referrer-Policy: no-referrer/);
  assert.match(headers, /X-Frame-Options: DENY/);
  // the page's meta CSP and the header CSP agree apart from frame-ancestors (not allowed in meta)
  const meta = read('public/index.html').match(/Content-Security-Policy" content="([^"]+)"/)[1];
  assert.equal(`${meta}; frame-ancestors 'none'`, csp);
});

test('bilingual handoff strings exist and the Japanese ones have no ASCII letters', () => {
  const keys = ['finish', 'friendLabel', 'friendNote', 'inviteHead', 'inviteBody', 'compose', 'replay', 'composeLabel',
    'needGap', 'handoff', 'composeBack', 'another'];
  for (const k of keys) {
    assert.equal(typeof STRINGS.en[k], 'string', `en.${k}`);
    assert.equal(typeof STRINGS.ja[k], 'string', `ja.${k}`);
    assert.doesNotMatch(STRINGS.ja[k], /[A-Za-z]/, `ja.${k}`);
  }
  for (const k of ['invite', 'compose', 'handoff']) {
    assert.doesNotMatch(STRINGS.ja.announce[k], /[A-Za-z]/);
    assert.doesNotMatch(STRINGS.en.announce[k], /\b(won|win|solved|correct)\b/i);
  }
  for (const axis of ['place', 'count']) {
    assert.doesNotMatch(STRINGS.ja.wordAction(axis), /[A-Za-z]/);
  }
  assert.doesNotMatch(STRINGS.en.inviteBody + STRINGS.en.inviteHead, /\b(won|win|solved|correct)\b/i);
});
