// Pure language layer: instruction -> sentence segments, and a fixed finite grammar
// parser (sentence -> instruction | null). No regex is built from user text, and
// the raw input is never returned or echoed.

import { isInstruction } from './model.js';

export const MAX_LENGTH = 80;

export const LOCALES = Object.freeze(['en', 'ja']);

const EN = {
  place: {
    side: 'beside',
    left: 'to the left of',
    right: 'to the right of',
    above: 'above',
    below: 'below',
  },
  shape: { star: 'star', flower: 'flower', heart: 'heart' },
  // Spoken after the place: "Use the heart stamp above the ghost twice."
  times: { 1: 'once', 2: 'twice', 3: 'three times' },
};

const JA = {
  place: { side: 'よこ', left: 'ひだり', right: 'みぎ', above: 'うえ', below: 'した' },
  shape: { star: 'ほし', flower: 'はな', heart: 'ハート' },
  count: { 1: 'ひとつ', 2: 'ふたつ', 3: 'みっつ' },
};

// Segment: { t: text, axis: 'place' | 'count' | null, field?: 'place' | 'shape' | 'count' }.
// `axis` marks the word that can be read two ways; `field` names the instruction
// field the text shows. Joining t gives the sentence.
export function sentenceSegments(instruction, locale) {
  if (!isInstruction(instruction)) throw new TypeError('invalid instruction');
  const { place, shape, count } = instruction;
  const seg = (t, axis = null, field = null) => ({ t, axis, field });
  if (locale === 'ja') {
    const out = [
      seg('おばけの '),
      seg(JA.place[place], 'place', 'place'),
      seg('に '),
      seg(JA.shape[shape], count === 0 ? 'count' : null, 'shape'),
      seg('を '),
    ];
    if (count !== 0) out.push(seg(JA.count[count], 'count', 'count'), seg(' '));
    out.push(seg('かいて。'));
    return out;
  }
  // The word "stamp" is the number word when no number is given: one word can
  // always be pointed at, and the sentence is never plural by accident.
  const out = [
    seg('Use the '),
    seg(EN.shape[shape], null, 'shape'),
    seg(' '),
    count === 0 ? seg('stamp', 'count', 'count') : seg('stamp'),
    seg(' '),
    seg(EN.place[place], 'place', 'place'),
    seg(' the ghost'),
  ];
  if (count !== 0) out.push(seg(' '), seg(EN.times[count], 'count', 'count'));
  out.push(seg('.'));
  return out;
}

export function sentence(instruction, locale) {
  return sentenceSegments(instruction, locale).map((s) => s.t).join('');
}

// ---- parser ----

const EN_RE =
  /^draw (?:(one|two|three|1|2|3) )?(stars?|flowers?|hearts?) (beside|to the left of|to the right of|above|below) the ghost$/;

// Current form: "use the heart stamp above the ghost [once|twice|three times]".
const EN_USE_RE =
  /^use the (star|flower|heart) stamp (beside|to the left of|to the right of|above|below) the ghost(?: (once|twice|(?:one|1) time|(?:two|three|2|3) times))?$/;
const EN_TIMES = {
  once: 1, twice: 2, 'one time': 1, '1 time': 1, 'two times': 2, '2 times': 2, 'three times': 3, '3 times': 3,
};

const EN_PLACE = {
  beside: 'side',
  'to the left of': 'left',
  'to the right of': 'right',
  above: 'above',
  below: 'below',
};
const EN_COUNT = { one: 1, two: 2, three: 3, 1: 1, 2: 2, 3: 3 };
const EN_SHAPE = { star: 'star', flower: 'flower', heart: 'heart' };

const JA_RE =
  /^(?:おばけ|お化け)の(よこ|横|みぎ|右|ひだり|左|うえ|上|した|下)(?:側|がわ)?に(ほし|星|はな|花|ハート)を(ひとつ|ふたつ|みっつ|[一二三123](?:つ|個|こ|コ))?(?:かいて|描いて)$/u;

const JA_PLACE = {
  よこ: 'side', 横: 'side',
  みぎ: 'right', 右: 'right',
  ひだり: 'left', 左: 'left',
  うえ: 'above', 上: 'above',
  した: 'below', 下: 'below',
};
const JA_SHAPE = { ほし: 'star', 星: 'star', はな: 'flower', 花: 'flower', ハート: 'heart' };
const JA_COUNT_HEAD = { ひ: 1, 一: 1, 1: 1, ふ: 2, 二: 2, 2: 2, み: 3, 三: 3, 3: 3 };

function normalize(text, locale) {
  let s = text.normalize('NFKC');
  if (locale === 'ja') {
    s = s.replace(/\s+/gu, '');
    s = s.replace(/[。.]$/u, '');
  } else {
    s = s.toLowerCase().replace(/\s+/g, ' ').trim();
    s = s.replace(/\.$/, '').trim();
  }
  return s;
}

// Returns a normalized Instruction or null. Never throws, never returns the input.
export function parse(text, locale) {
  if (typeof text !== 'string' || text.length === 0 || text.length > MAX_LENGTH) return null;
  if (locale !== 'en' && locale !== 'ja') return null;
  let s;
  try {
    s = normalize(text, locale);
  } catch {
    return null;
  }
  if (s.length === 0 || s.length > MAX_LENGTH) return null;

  if (locale === 'ja') {
    const m = JA_RE.exec(s);
    if (!m) return null;
    const count = m[3] === undefined ? 0 : JA_COUNT_HEAD[m[3][0]];
    return { place: JA_PLACE[m[1]], shape: JA_SHAPE[m[2]], count };
  }
  const u = EN_USE_RE.exec(s);
  if (u) {
    return { place: EN_PLACE[u[2]], shape: EN_SHAPE[u[1]], count: u[3] === undefined ? 0 : EN_TIMES[u[3]] };
  }
  // Legacy "Draw two stars beside the ghost." forms stay accepted.
  const m = EN_RE.exec(s);
  if (!m) return null;
  const count = m[1] === undefined ? 0 : EN_COUNT[m[1]];
  return { place: EN_PLACE[m[3]], shape: EN_SHAPE[m[2].replace(/s$/, '')], count };
}
