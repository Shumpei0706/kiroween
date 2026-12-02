import test from 'node:test';
import assert from 'node:assert/strict';
import { allInstructions } from '../src/model.js';
import { sentence, sentenceSegments, parse, LOCALES } from '../src/language.js';
// Segments carry `field` (place | shape | count | null) for changed-word emphasis.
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

test('English: stamp wording has no plural contradiction; Japanese has no ASCII letters', () => {
  const times = { 1: 'once', 2: 'twice', 3: 'three times' };
  for (const ins of allInstructions()) {
    const en = sentence(ins, 'en');
    const place = { side: 'beside', left: 'to the left of', right: 'to the right of', above: 'above', below: 'below' }[ins.place];
    const tail = ins.count === 0 ? '.' : ` ${times[ins.count]}.`;
    assert.equal(en, `Use the ${ins.shape} stamp ${place} the ghost${tail}`);
    assert.doesNotMatch(en, /stars|flowers|hearts|\bone (star|flower|heart)/);
    assert.doesNotMatch(sentence(ins, 'ja'), /[A-Za-z]/);
  }
  assert.equal(sentence({ place: 'above', shape: 'heart', count: 0 }, 'en'), 'Use the heart stamp above the ghost.');
});

test('English: the count word is "stamp" when unspecified, else the times phrase', () => {
  const words = (ins) => sentenceSegments(ins, 'en').filter((s) => s.axis === 'count').map((s) => s.t);
  assert.deepEqual(words({ place: 'side', shape: 'star', count: 0 }), ['stamp']);
  assert.deepEqual(words({ place: 'side', shape: 'star', count: 1 }), ['once']);
  assert.deepEqual(words({ place: 'side', shape: 'star', count: 2 }), ['twice']);
  assert.deepEqual(words({ place: 'side', shape: 'star', count: 3 }), ['three times']);
});

test('PARSE: legacy Draw forms (including numerals) and numeric Use forms are accepted', () => {
  assert.deepEqual(parse('Draw hearts above the ghost.', 'en'), { place: 'above', shape: 'heart', count: 0 });
  assert.deepEqual(parse('Draw 2 flowers to the left of the ghost', 'en'), { place: 'left', shape: 'flower', count: 2 });
  assert.deepEqual(parse('Draw one star below the ghost.', 'en'), { place: 'below', shape: 'star', count: 1 });
  assert.deepEqual(parse('Use the star stamp beside the ghost 2 times', 'en'), { place: 'side', shape: 'star', count: 2 });
  assert.deepEqual(parse('use the heart stamp above the ghost 1 time.', 'en'), { place: 'above', shape: 'heart', count: 1 });
  assert.deepEqual(parse('Use the heart stamp above the ghost three times', 'en'), { place: 'above', shape: 'heart', count: 3 });
  assert.equal(parse('Use the heart stamp above the ghost four times', 'en'), null);
  assert.equal(parse('Use the heart stamp above the ghost once twice', 'en'), null);
  assert.equal(parse('Use the car stamp above the ghost', 'en'), null);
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
