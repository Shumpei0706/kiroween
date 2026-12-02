import test from 'node:test';
import assert from 'node:assert/strict';
import { interpret } from '../src/model.js';
import { sentence } from '../src/language.js';
import { initialState, reduce, currentDiffs, isPending, CHALLENGES } from '../src/state.js';

const run = (s, ...actions) => actions.reduce(reduce, s);
const paintings = (s) => interpret(s.lastPainted);

test('R1: fresh launch is English, round 1, two paintings that differ in place', () => {
  const s = initialState();
  assert.equal(s.locale, 'en');
  assert.equal(sentence(s.lastPainted, 'en'), 'Use the star stamp beside the ghost twice.');
  assert.deepEqual(currentDiffs(s), ['place']);
  assert.equal(s.selectedHint, null);
});

test('DELTA: hint opens without changing paintings; same target from any stamp', () => {
  const s0 = initialState();
  const s1 = reduce(s0, { type: 'openHint' });
  assert.equal(s1.selectedHint, 'place');
  assert.deepEqual(s1.lastPainted, s0.lastPainted);
  assert.equal(s1.focus, 'cards');
  // two axes differ -> choose, then either axis can be selected
  const b = run(initialState(2, 'en'), { type: 'openHint' });
  assert.equal(b.selectedHint, 'choose');
  assert.equal(reduce(b, { type: 'chooseHint', axis: 'place' }).selectedHint, 'place');
  assert.equal(reduce(b, { type: 'chooseHint', axis: 'count' }).selectedHint, 'count');
  // choosing an axis that does not differ is ignored
  assert.equal(reduce(s1, { type: 'chooseHint', axis: 'count' }).selectedHint, 'place');
});

test('DRAFT: editing and cancelling does not repaint; painting updates both together', () => {
  let s = run(initialState(), { type: 'openHint' }, { type: 'setDraft', field: 'place', value: 'right' });
  assert.ok(isPending(s));
  assert.deepEqual(paintings(s), interpret({ place: 'side', shape: 'star', count: 2 }));
  s = reduce(s, { type: 'setDraft', field: 'place', value: 'side' });
  assert.ok(!isPending(s));
  assert.equal(reduce(s, { type: 'paint' }), s, 'paint is a no-op without a pending change');
  s = run(s, { type: 'setDraft', field: 'place', value: 'right' }, { type: 'paint' });
  assert.deepEqual(paintings(s).map((p) => p.place), ['right', 'right']);
  assert.deepEqual(currentDiffs(s), []);
  assert.equal(s.notice.type, 'matched');
  assert.equal(s.selectedHint, null);
  assert.equal(s.focus, 'next');
  assert.deepEqual(s.flash, ['place']);
  // fixture "first-revised"
  assert.deepEqual(s.lastPainted, { place: 'right', shape: 'star', count: 2 });
});

test('left works as well as right (either choice converges)', () => {
  const s = run(initialState(), { type: 'openHint' }, { type: 'setDraft', field: 'place', value: 'left' }, { type: 'paint' });
  assert.deepEqual(currentDiffs(s), []);
  assert.deepEqual(paintings(s).map((p) => p.place), ['left', 'left']);
});

test('invalid draft values are ignored', () => {
  const s0 = initialState();
  assert.equal(reduce(s0, { type: 'setDraft', field: 'place', value: 'diagonal' }), s0);
  assert.equal(reduce(s0, { type: 'setDraft', field: 'colour', value: 'red' }), s0);
});

test('round 2: any count chosen resolves; the other attributes persist', () => {
  for (const n of [1, 2, 3]) {
    let s = run(initialState(1), { type: 'openHint' });
    assert.equal(s.selectedHint, 'count');
    s = run(s, { type: 'setDraft', field: 'count', value: n }, { type: 'paint' });
    assert.deepEqual(currentDiffs(s), []);
    assert.deepEqual(s.lastPainted, { place: 'above', shape: 'heart', count: n });
  }
});

test('round 3: partial resolution in either order shows the remaining difference', () => {
  let s = run(initialState(2), { type: 'openHint' }, { type: 'chooseHint', axis: 'place' },
    { type: 'setDraft', field: 'place', value: 'left' }, { type: 'paint' });
  assert.deepEqual(currentDiffs(s), ['count']);
  assert.equal(s.selectedHint, 'count');
  assert.equal(s.notice.type, 'painted');
  assert.deepEqual(s.flash, ['place']);
  assert.equal(s.lastPainted.place, 'left');
  s = run(s, { type: 'setDraft', field: 'count', value: 3 }, { type: 'paint' });
  assert.deepEqual(s.lastPainted, { place: 'left', shape: 'flower', count: 3 });
  assert.deepEqual(currentDiffs(s), []);

  let t = run(initialState(2), { type: 'openHint' }, { type: 'chooseHint', axis: 'count' },
    { type: 'setDraft', field: 'count', value: 2 }, { type: 'paint' });
  assert.deepEqual(currentDiffs(t), ['place']);
  assert.equal(t.selectedHint, 'place');
  assert.equal(t.lastPainted.count, 2);
});

test('rounds go 1 -> 2 -> 3, then invite and replay to 1; each step resets hint, error, text and draft', () => {
  let s = run(initialState(), { type: 'openHint' }, { type: 'setDraft', field: 'place', value: 'left' });
  s = reduce(s, { type: 'next' });
  assert.equal(s.challengeIndex, 1);
  assert.equal(s.selectedHint, null);
  assert.ok(!isPending(s));
  assert.deepEqual(s.lastPainted, { ...CHALLENGES[1] });
  s = reduce(s, { type: 'next' });
  assert.equal(s.challengeIndex, 2);
  s = reduce(s, { type: 'next' });
  assert.equal(s.phase, 'invite', 'no silent wrap-around after round 3');
  assert.equal(s.challengeIndex, 2);
  s = reduce(s, { type: 'replay' });
  assert.equal(s.phase, 'rounds');
  assert.equal(s.challengeIndex, 0);
  // text discarded on next
  let t = run(initialState(), { type: 'openText' }, { type: 'setText', text: 'secret words' }, { type: 'next' });
  assert.equal(t.text, '');
  assert.equal(t.mode, 'cards');
  assert.equal(t.error, false);
});

test('STATE: language change keeps model and round, drops draft and free text', () => {
  let s = run(initialState(2), { type: 'openHint' }, { type: 'chooseHint', axis: 'place' },
    { type: 'setDraft', field: 'place', value: 'left' });
  s = reduce(s, { type: 'locale', locale: 'ja' });
  assert.equal(s.locale, 'ja');
  assert.equal(s.challengeIndex, 2);
  assert.deepEqual(s.draft, s.lastPainted);
  assert.deepEqual(s.lastPainted, { ...CHALLENGES[2] });
  let t = run(initialState(), { type: 'openText' }, { type: 'setText', text: 'x' }, { type: 'locale', locale: 'ja' });
  assert.equal(t.text, '');
  assert.equal(t.mode, 'cards');
  assert.equal(reduce(initialState(), { type: 'locale', locale: 'fr' }).locale, 'en');
});

test('STATE: returning to cards discards free text', () => {
  const s = run(initialState(), { type: 'openText' }, { type: 'setText', text: 'private words' }, { type: 'closeText' });
  assert.equal(s.text, '');
  assert.equal(s.mode, 'cards');
  assert.ok(!JSON.stringify(s).includes('private'));
});

test('typed mode starts from the current card sentence, in the current language', () => {
  assert.equal(reduce(initialState(), { type: 'openText' }).text, 'Use the star stamp beside the ghost twice.');
  assert.equal(
    reduce(initialState(0, 'ja'), { type: 'openText' }).text,
    'おばけの よこに ほしを ふたつ かいて。',
  );
});

test('RECOVERY: valid -> unsupported -> corrected; last paintings never vanish; error has no input', () => {
  let s = run(initialState(), { type: 'openText' }, { type: 'setText', text: 'Draw two stars to the right of the ghost.' }, { type: 'submitText' });
  assert.deepEqual(s.lastPainted, { place: 'right', shape: 'star', count: 2 });
  assert.equal(s.error, false);
  const before = s.lastPainted;
  s = run(s, { type: 'setText', text: 'Draw SECRET-NAME cars somewhere' }, { type: 'submitText' });
  assert.equal(s.error, true);
  assert.deepEqual(s.lastPainted, before);
  assert.equal(s.notice.type, 'error');
  assert.ok(!JSON.stringify(s.notice).includes('SECRET'));
  s = run(s, { type: 'setText', text: 'Draw one heart above the ghost' }, { type: 'submitText' });
  assert.equal(s.error, false);
  assert.deepEqual(s.lastPainted, { place: 'above', shape: 'heart', count: 1 });
  assert.equal(s.text, 'Use the heart stamp above the ghost once.');
});

test('RECOVERY: escaping the error via cards works', () => {
  let s = run(initialState(), { type: 'openText' }, { type: 'setText', text: '???' }, { type: 'submitText' });
  assert.equal(s.error, true);
  s = reduce(s, { type: 'closeText' });
  assert.equal(s.error, false);
  assert.equal(s.mode, 'cards');
});

test('typed Japanese input paints the same model as cards', () => {
  const s = run(initialState(0, 'ja'), { type: 'openText' },
    { type: 'setText', text: 'おばけの右側に花を３個描いて' }, { type: 'submitText' });
  assert.deepEqual(s.lastPainted, { place: 'right', shape: 'flower', count: 3 });
});

test('typed submit in cards mode is ignored; same sentence reports unchanged', () => {
  const s0 = initialState();
  assert.equal(reduce(s0, { type: 'submitText' }), s0);
  const s = run(s0, { type: 'openText' }, { type: 'submitText' });
  assert.equal(s.notice.type, 'unchanged');
});

test('PRINT: only the painter whose picture changed is marked; the mark is one-shot data', () => {
  // round 3 (side flower any): choosing left changes Beni only; Ao is already left, count unchanged
  let s = run(initialState(2), { type: 'openHint' }, { type: 'chooseHint', axis: 'place' },
    { type: 'setDraft', field: 'place', value: 'left' }, { type: 'paint' });
  assert.deepEqual(s.printed, ['beni']);
  // round 1 side -> right changes Ao only (Beni already right)
  s = run(initialState(), { type: 'openHint' }, { type: 'setDraft', field: 'place', value: 'right' }, { type: 'paint' });
  assert.deepEqual(s.printed, ['ao']);
  // a change that moves both
  s = run(initialState(), { type: 'showAll' }, { type: 'setDraft', field: 'shape', value: 'heart' }, { type: 'paint' });
  assert.deepEqual(s.printed, ['ao', 'beni']);
  // language switch and next never print
  assert.deepEqual(reduce(s, { type: 'locale', locale: 'ja' }).printed, []);
  assert.deepEqual(reduce(s, { type: 'next' }).printed, []);
});

test('WORD: clicking a differing word opens that axis (also from round 3 and from typed mode)', () => {
  const r3 = initialState(2);
  assert.equal(reduce(r3, { type: 'chooseHint', axis: 'place' }).selectedHint, 'place');
  assert.equal(reduce(r3, { type: 'chooseHint', axis: 'count' }).selectedHint, 'count');
  const typed = run(initialState(), { type: 'openText' }, { type: 'setText', text: 'private' }, { type: 'chooseHint', axis: 'place' });
  assert.equal(typed.mode, 'cards');
  assert.equal(typed.text, '');
  assert.equal(typed.selectedHint, 'place');
});

test('HANDOFF: invite -> compose -> preview/apply -> friend explores the composed puzzle', () => {
  let s = run(initialState(2), { type: 'next' });
  assert.equal(s.phase, 'invite');
  assert.equal(s.notice.type, 'invite');
  assert.equal(reduce(s, { type: 'openHint' }), s, 'play actions are inert on the invite panel');
  s = reduce(s, { type: 'startCompose' });
  assert.equal(s.phase, 'compose');
  const lastBefore = { ...s.lastPainted };
  // preview only: composing never changes the painted pair
  s = run(s, { type: 'setDraft', field: 'shape', value: 'heart' }, { type: 'setDraft', field: 'place', value: 'above' }, { type: 'setDraft', field: 'count', value: 2 });
  assert.deepEqual(s.lastPainted, lastBefore);
  assert.equal(reduce(s, { type: 'applyCompose' }), s, 'a puzzle with no difference cannot be handed over');
  s = run(s, { type: 'setDraft', field: 'count', value: 0 }, { type: 'applyCompose' });
  assert.equal(s.phase, 'friend');
  assert.deepEqual(s.lastPainted, { place: 'above', shape: 'heart', count: 0 });
  assert.deepEqual(currentDiffs(s), ['count']);
  assert.equal(s.notice.type, 'handoff');
  // friend refines: any count resolves; matched is real, not claimed
  assert.deepEqual(currentDiffs(run(s, { type: 'openHint' })), ['count']);
  s = run(s, { type: 'openHint' }, { type: 'setDraft', field: 'count', value: 3 }, { type: 'paint' });
  assert.deepEqual(currentDiffs(s), []);
  assert.deepEqual(s.printed, ['ao']);
  // friend can compose another puzzle or replay round 1
  assert.equal(reduce(s, { type: 'next' }).phase, 'compose');
  const again = reduce(s, { type: 'replay' });
  assert.equal(again.phase, 'rounds');
  assert.equal(again.challengeIndex, 0);
  assert.deepEqual(again.lastPainted, { ...CHALLENGES[0] });
});

test('HANDOFF: back from compose, locale keeps the draft, invite is not a win state', () => {
  let s = run(initialState(2), { type: 'next' }, { type: 'startCompose' }, { type: 'setDraft', field: 'shape', value: 'flower' });
  const ja = reduce(s, { type: 'locale', locale: 'ja' });
  assert.equal(ja.phase, 'compose');
  assert.equal(ja.draft.shape, 'flower');
  assert.equal(reduce(s, { type: 'cancelCompose' }).phase, 'invite');
  // an unsolved round 3 reaches the invitation without any matched notice
  const unsolved = run(initialState(2), { type: 'next' });
  assert.notEqual(unsolved.notice.type, 'matched');
  assert.equal(JSON.stringify(unsolved.notice).includes('matched'), false);
});

test('matched state can be re-edited and differences return', () => {
  let s = run(initialState(), { type: 'openHint' }, { type: 'setDraft', field: 'place', value: 'right' }, { type: 'paint' });
  s = run(s, { type: 'showAll' }, { type: 'setDraft', field: 'place', value: 'side' }, { type: 'paint' });
  assert.deepEqual(currentDiffs(s), ['place']);
  // match announced only on the transition into a match
  s = run(s, { type: 'setDraft', field: 'place', value: 'left' }, { type: 'paint' });
  assert.equal(s.notice.type, 'matched');
  s = run(s, { type: 'setDraft', field: 'shape', value: 'heart' }, { type: 'paint' });
  assert.equal(s.notice.type, 'repainted');
});

test('opening the hint when matched opens the all-words editor', () => {
  const s = run(initialState(), { type: 'openHint' }, { type: 'setDraft', field: 'place', value: 'right' }, { type: 'paint' }, { type: 'openHint' });
  assert.equal(s.selectedHint, 'all');
});
