// Pure reducer. `lastPainted` (what the pictures show) is separate from `draft`
// (what the cards say) and from `text` (free typing; lives only here, in memory).

import { interpret, differences, sameInstruction, isInstruction, PLACES, SHAPES, COUNTS } from './model.js';
import { sentence, parse, LOCALES } from './language.js';

export const CHALLENGES = Object.freeze([
  Object.freeze({ place: 'side', shape: 'star', count: 2 }),
  Object.freeze({ place: 'above', shape: 'heart', count: 0 }),
  Object.freeze({ place: 'side', shape: 'flower', count: 0 }),
]);

export function initialState(challengeIndex = 0, locale = 'en') {
  const base = CHALLENGES[challengeIndex];
  return {
    locale,
    challengeIndex,
    lastPainted: { ...base },
    draft: { ...base },
    mode: 'cards', // 'cards' | 'text'
    text: '',
    selectedHint: null, // null | 'choose' | 'place' | 'count' | 'all'
    error: false,
    flash: [], // axes whose underlines should meet once, on the next render only
    focus: null, // key the view should focus after the next render
    notice: null, // { type, n } consumed by the view's single live region
    noticeN: 0,
  };
}

export const currentDiffs = (s) => differences(interpret(s.lastPainted));
export const isPending = (s) => !sameInstruction(s.draft, s.lastPainted);
export const initialAxes = (s) => differences(interpret(CHALLENGES[s.challengeIndex]));

const FIELDS = { place: PLACES, shape: SHAPES, count: COUNTS };

function notice(s, type) {
  const n = s.noticeN + 1;
  return { ...s, notice: { type, n }, noticeN: n };
}

function paintWith(state, next, textMode) {
  const before = currentDiffs(state);
  const after = differences(interpret(next));
  const flash = before.filter((a) => !after.includes(a));
  let hint = state.selectedHint;
  let focus;
  if (hint && hint !== 'all') {
    hint = after.length === 0 ? null : after.length === 1 ? after[0] : 'choose';
  }
  if (textMode) focus = 'text';
  else if (after.length === 0) focus = 'next';
  else if (hint === 'choose') focus = 'choose';
  else if (hint) focus = 'cards';
  else focus = 'see';
  const type = after.length > 0 ? 'painted' : before.length > 0 ? 'matched' : 'repainted';
  return notice(
    {
      ...state,
      lastPainted: { ...next },
      draft: { ...next },
      selectedHint: textMode ? null : hint,
      error: false,
      flash,
      focus,
      text: textMode ? sentence(next, state.locale) : '',
    },
    type,
  );
}

export function reduce(state, action) {
  switch (action.type) {
    case 'locale': {
      if (!LOCALES.includes(action.locale) || action.locale === state.locale) return state;
      return {
        ...state,
        locale: action.locale,
        draft: { ...state.lastPainted },
        mode: 'cards',
        text: '',
        error: false,
        flash: [],
        notice: null,
        focus: null,
      };
    }
    case 'openHint': {
      const diffs = currentDiffs(state);
      const base = { ...state, mode: 'cards', text: '', error: false };
      if (diffs.length === 0) return { ...base, selectedHint: 'all', focus: 'cards' };
      if (diffs.length === 1) return { ...base, selectedHint: diffs[0], focus: 'cards' };
      return { ...base, selectedHint: 'choose', focus: 'choose' };
    }
    case 'chooseHint': {
      if (!currentDiffs(state).includes(action.axis)) return state;
      return { ...state, selectedHint: action.axis, focus: 'cards' };
    }
    case 'showAll':
      return { ...state, mode: 'cards', text: '', error: false, selectedHint: 'all', focus: 'cards' };
    case 'closeHint':
      return {
        ...state,
        selectedHint: null,
        focus: currentDiffs(state).length > 0 ? 'see' : 'change',
      };
    case 'setDraft': {
      const allowed = FIELDS[action.field];
      if (!allowed || !allowed.includes(action.value)) return state;
      return { ...state, draft: { ...state.draft, [action.field]: action.value } };
    }
    case 'paint': {
      if (state.mode !== 'cards' || !isPending(state)) return state;
      return paintWith(state, state.draft, false);
    }
    case 'openText':
      return {
        ...state,
        mode: 'text',
        text: sentence(state.draft, state.locale),
        selectedHint: null,
        error: false,
        focus: 'text',
      };
    case 'closeText':
      return { ...state, mode: 'cards', text: '', error: false, focus: 'mode' };
    case 'setText':
      return typeof action.text === 'string' ? { ...state, text: action.text } : state;
    case 'submitText': {
      if (state.mode !== 'text') return state;
      const parsed = parse(state.text, state.locale);
      if (!parsed || !isInstruction(parsed)) {
        return notice({ ...state, error: true, focus: 'text' }, 'error');
      }
      if (sameInstruction(parsed, state.lastPainted)) {
        return notice(
          { ...state, draft: { ...parsed }, text: sentence(parsed, state.locale), error: false, focus: 'text' },
          'unchanged',
        );
      }
      return paintWith(state, parsed, true);
    }
    case 'next': {
      const idx = (state.challengeIndex + 1) % CHALLENGES.length;
      const fresh = initialState(idx, state.locale);
      return notice({ ...fresh, noticeN: state.noticeN, focus: 'see' }, 'next');
    }
    default:
      return state;
  }
}
