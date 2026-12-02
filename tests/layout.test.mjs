import test from 'node:test';
import assert from 'node:assert/strict';
import { ghostBox, stampBoxes, hitBox, overlaps, GROUP_CENTER, GHOST } from '../src/layout.js';

const PLACES = ['left', 'right', 'above', 'below'];

test('ghost is centred at 50%/50% with 26% width', () => {
  assert.deepEqual([GHOST.cx, GHOST.cy, GHOST.size], [50, 50, 26]);
  assert.deepEqual(GROUP_CENTER.left, { x: 20, y: 50 });
  assert.deepEqual(GROUP_CENTER.right, { x: 80, y: 50 });
  assert.deepEqual(GROUP_CENTER.above, { x: 50, y: 20 });
  assert.deepEqual(GROUP_CENTER.below, { x: 50, y: 80 });
});

test('no stamp or hit area overlaps the ghost, and all stay inside the stage', () => {
  const ghost = ghostBox();
  for (const place of PLACES) {
    assert.ok(!overlaps(hitBox(place), ghost), `hit ${place}`);
    for (const count of [1, 2, 3]) {
      for (const b of stampBoxes(place, count)) {
        assert.ok(!overlaps(b, ghost), `${place} ${count}`);
        assert.ok(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= 100 && b.y1 <= 100, `${place} ${count} inside`);
      }
    }
  }
});

test('stamps in one group do not overlap each other', () => {
  for (const place of PLACES) {
    for (const count of [2, 3]) {
      const boxes = stampBoxes(place, count);
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) assert.ok(!overlaps(boxes[i], boxes[j]), `${place} ${count}`);
      }
    }
  }
});
