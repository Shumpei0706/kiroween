import test from 'node:test';
import assert from 'node:assert/strict';
import { allInstructions } from '../src/model.js';
import { sentence, sentenceSegments, parse, LOCALES } from '../src/language.js';
import { fixtures } from './helpers.mjs';

test('LOCALE: 60 instructions round-trip in each language (120 checks)', () => {
  let checks = 0;
  for (const locale of LOCALES) {
    for (const ins of allInstructions()) {
      const text = sentence(ins, locale);
      assert.deepEqual(parse(text, locale), ins, `${locale}: ${text}`);
      checks++;
    }
  }
  assert.equal(checks, 120);
});

test('English: singular for one, plural otherwise; Japanese has no ASCII letters', () => {
  for (const ins of allInstructions()) {
    const en = sentence(ins, 'en');
    if (ins.count === 1) assert.match(en, new RegExp(`one ${ins.shape} `));
    else assert.match(en, new RegExp(`${ins.shape}s `));
    assert.doesNotMatch(sentence(ins, 'ja'), /[A-Za-z]/);
  }
});

test('segments join to the sentence and mark place and count words', () => {
  for (const locale of LOCALES) {
    for (const ins of allInstructions()) {
      const segs = sentenceSegments(ins, locale);
      assert.equal(segs.map((s) => s.t).join(''), sentence(ins, locale));
      assert.equal(segs.filter((s) => s.axis === 'place').length, 1);
      assert.equal(segs.filter((s) => s.axis === 'count').length, 1);
    }
  }
});

test('PARSE: fixtures (accepts, rejects)', () => {
  for (const c of fixtures.parser) {
    assert.deepEqual(parse(c.text, c.locale), c.expect, `${c.locale}: ${c.text.slice(0, 30)}`);
  }
});

test('PARSE: limits, odd input and locale isolation', () => {
  assert.equal(parse('Draw two stars beside the ghost.'.padEnd(81, ' '), 'en'), null);
  assert.equal(parse(undefined, 'en'), null);
  assert.equal(parse(42, 'en'), null);
  assert.equal(parse('Draw two stars beside the ghost.', 'fr'), null);
  assert.equal(parse('Draw two stars beside the ghost.', 'ja'), null);
  assert.equal(parse('おばけの よこに ほしを ふたつ かいて。', 'en'), null);
  assert.deepEqual(parse('  DRAW   TWO STARS  BESIDE THE GHOST  ', 'en'), { place: 'side', shape: 'star', count: 2 });
  assert.deepEqual(parse('Draw 3 hearts below the ghost', 'en'), { place: 'below', shape: 'heart', count: 3 });
  assert.equal(parse('Draw two stars beside the ghost..', 'en'), null);
  assert.equal(parse('Draw two stars beside the ghost. ', 'en') !== null, true);
  assert.equal(parse('Draw stars beside the ghost. Draw stars beside the ghost.', 'en'), null);
  assert.equal(parse('<img src=x onerror=1>', 'en'), null);
  assert.deepEqual(parse('お化けの左に星を二つ描いて', 'ja'), { place: 'left', shape: 'star', count: 2 });
  assert.deepEqual(parse('おばけの みぎがわに ハートを 1こ かいて', 'ja'), { place: 'right', shape: 'heart', count: 1 });
  // NFKC expansion beyond the limit must be rejected after normalisation too.
  assert.equal(parse('㈱'.repeat(41), 'en'), null);
  // Half-width katakana is normalised.
  assert.deepEqual(parse('おばけの うえに ﾊｰﾄを かいて', 'ja'), { place: 'above', shape: 'heart', count: 0 });
});

test('parser results never carry input text', () => {
  const r = parse('Draw two stars beside the ghost.', 'en');
  assert.deepEqual(Object.keys(r).sort(), ['count', 'place', 'shape']);
});
