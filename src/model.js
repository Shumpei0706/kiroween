// Pure model: instructions, the two painters' readings, and their differences.
// Directions are the viewer's directions. count 0 means "any number", never "draw none".

export const PLACES = Object.freeze(['side', 'left', 'right', 'above', 'below']);
export const SHAPES = Object.freeze(['star', 'flower', 'heart']);
export const COUNTS = Object.freeze([0, 1, 2, 3]);
export const AXES = Object.freeze(['place', 'count']);

export function isInstruction(v) {
  return (
    v !== null &&
    typeof v === 'object' &&
    PLACES.includes(v.place) &&
    SHAPES.includes(v.shape) &&
    COUNTS.includes(v.count)
  );
}

export function sameInstruction(a, b) {
  return a.place === b.place && a.shape === b.shape && a.count === b.count;
}

// Returns [Ao, Beni]. Order is fixed.
export function interpret(instruction) {
  if (!isInstruction(instruction)) throw new TypeError('invalid instruction');
  const { place, shape, count } = instruction;
  const places = place === 'side' ? ['left', 'right'] : [place, place];
  const counts = count === 0 ? [1, 3] : [count, count];
  return [
    { place: places[0], shape, count: counts[0] },
    { place: places[1], shape, count: counts[1] },
  ];
}

// Differences between two paintings, in the order place -> count.
export function differences(paintings) {
  const [a, b] = paintings;
  const out = [];
  if (a.place !== b.place) out.push('place');
  if (a.count !== b.count) out.push('count');
  return out;
}

export function allInstructions() {
  const out = [];
  for (const place of PLACES) {
    for (const shape of SHAPES) {
      for (const count of COUNTS) out.push({ place, shape, count });
    }
  }
  return out;
}

export function isPainting(p) {
  return (
    p !== null &&
    typeof p === 'object' &&
    ['left', 'right', 'above', 'below'].includes(p.place) &&
    SHAPES.includes(p.shape) &&
    [1, 2, 3].includes(p.count)
  );
}
