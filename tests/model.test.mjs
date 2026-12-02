import test from 'node:test';
import assert from 'node:assert/strict';
import { interpret, differences, allInstructions, isPainting, isInstruction } from '../src/model.js';
import { CHALLENGES } from '../src/state.js';
import { fixtures } from './helpers.mjs';

test('fixture rounds: paintings and differences match', () => {
  for (const round of fixtures.rounds) {
    const paintings = interpret(round.input);
    assert.deepEqual(paintings, round.paintings, round.id);
    assert.deepEqual(differences(paintings), round.differences, round.id);
  }
});

test('the three shipped challenges match the fixture opening inputs', () => {
  const byId = Object.fromEntries(fixtures.rounds.map((r) => [r.id, r.input]));
  assert.deepEqual({ ...CHALLENGES[0] }, byId.first);
  assert.deepEqual({ ...CHALLENGES[1] }, byId.quantity);
  assert.deepEqual({ ...CHALLENGES[2] }, byId.both);
});

test('MODEL: 60 combinations are valid, deterministic, 36 match and 24 differ', () => {
  const all = allInstructions();
  assert.equal(all.length, 60);
  let same = 0;
  let differ = 0;
  for (const ins of all) {
    assert.ok(isInstruction(ins));
    const first = interpret(ins);
    const second = interpret(ins);
    assert.deepEqual(first, second);
    assert.equal(first.length, 2);
    for (const p of first) {
      assert.ok(isPainting(p), JSON.stringify(ins));
      assert.equal(p.shape, ins.shape);
      if (ins.place !== 'side') assert.equal(p.place, ins.place);
      if (ins.count !== 0) assert.equal(p.count, ins.count);
    }
    if (ins.place === 'side') {
      assert.deepEqual(first.map((p) => p.place), ['left', 'right']);
    }
    if (ins.count === 0) assert.deepEqual(first.map((p) => p.count), [1, 3]);
    if (differences(first).length === 0) same++;
    else differ++;
  }
  assert.equal(same, 36);
  assert.equal(differ, 24);
});

test('differences are ordered place then count', () => {
  const d = differences(interpret({ place: 'side', shape: 'flower', count: 0 }));
  assert.deepEqual(d, ['place', 'count']);
});

test('interpret rejects invalid instructions', () => {
  assert.throws(() => interpret({ place: 'x', shape: 'star', count: 1 }));
  assert.throws(() => interpret(null));
});
