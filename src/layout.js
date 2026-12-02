// Shared stage geometry. Units are percent of the square stage (cqw in CSS).
// Both canvases use the same ghost size and position.

export const GHOST = Object.freeze({ cx: 50, cy: 50, size: 26 });
export const STAMP_SIZE = 12;
export const HIT_SIZE = 30; // minimum group button box, in percent (also min 48px in CSS)

export const GROUP_CENTER = Object.freeze({
  left: { x: 20, y: 50 },
  right: { x: 80, y: 50 },
  above: { x: 50, y: 20 },
  below: { x: 50, y: 80 },
});

// Offsets of each stamp centre from the group centre. Three form a small triangle.
export function stampOffsets(count) {
  if (count === 1) return [{ dx: 0, dy: 0 }];
  if (count === 2) return [{ dx: -6.5, dy: 0 }, { dx: 6.5, dy: 0 }];
  if (count === 3) return [{ dx: 0, dy: -6 }, { dx: -6.5, dy: 6 }, { dx: 6.5, dy: 6 }];
  throw new RangeError('count must be 1-3');
}

export function ghostBox() {
  const h = GHOST.size / 2;
  return { x0: GHOST.cx - h, y0: GHOST.cy - h, x1: GHOST.cx + h, y1: GHOST.cy + h };
}

export function stampBoxes(place, count) {
  const c = GROUP_CENTER[place];
  const h = STAMP_SIZE / 2;
  return stampOffsets(count).map(({ dx, dy }) => ({
    x0: c.x + dx - h, y0: c.y + dy - h, x1: c.x + dx + h, y1: c.y + dy + h,
  }));
}

export function hitBox(place) {
  const c = GROUP_CENTER[place];
  const h = HIT_SIZE / 2;
  return { x0: c.x - h, y0: c.y - h, x1: c.x + h, y1: c.y + h };
}

export function overlaps(a, b) {
  return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
}
