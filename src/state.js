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
    phase: 'rounds', // 'rounds' | 'invite' | 'compose' | 'friend'
    start: { ...base }, // the puzzle as first shown; decides which words count as "met"
    printed: [], // painters whose stamps changed on the last paint (one render only)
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
export const initialAxes = (s) => differences(interpret(s.start));
export const playing = (s) => s.phase === 'rounds' || s.phase === 'friend';

const FIELDS = { place: PLACES, shape: SHAPES, count: COUNTS };
const COMPOSE_START = Object.freeze({ place: 'side', shape: 'star', count: 0 });

function startCompose(state) {
  return notice(
    {
      ...state,
      phase: 'compose',
      draft: { ...COMPOSE_START },
      selectedHint: null,
      mode: 'cards',
      text: '',
      error: false,
      flash: [],
      printed: [],
      focus: 'cards',
    },
    'compose',
  );
}

function notice(s, type) {
  const n = s.noticeN + 1;
  return { ...s, notice: { type, n }, noticeN: n };
}

function paintWith(state, next, textMode) {
  const before = currentDiffs(state);
  const after = differences(interpret(next));
  const flash = before.filter((a) => !after.includes(a));
  const was = interpret(state.lastPainted);
  const now = interpret(next);
  const printed = ['ao', 'beni'].filter((_, i) => !sameInstruction(was[i], now[i]));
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
      printed,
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
        draft: state.phase === 'compose' ? state.draft : { ...state.lastPainted },
        mode: 'cards',
        text: '',
        error: false,
        flash: [],
        printed: [],
        notice: null,
        focus: null,
      };
    }
    case 'openHint': {
      if (!playing(state)) return state;
      const diffs = currentDiffs(state);
      const base = { ...state, mode: 'cards', text: '', error: false };
      if (diffs.length === 0) return { ...base, selectedHint: 'all', focus: 'cards' };
      if (diffs.length === 1) return { ...base, selectedHint: diffs[0], focus: 'cards' };
      return { ...base, selectedHint: 'choose', focus: 'choose' };
    }
    case 'chooseHint': {
      if (!playing(state) || !currentDiffs(state).includes(action.axis)) return state;
      return { ...state, mode: 'cards', text: '', error: false, selectedHint: action.axis, focus: 'cards' };
    }
    case 'showAll':
      if (!playing(state)) return state;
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
      if (!playing(state) || state.mode !== 'cards' || !isPending(state)) return state;
      return paintWith(state, state.draft, false);
    }
    case 'openText':
      if (!playing(state)) return state;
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
      if (state.mode !== 'text' || !playing(state)) return state;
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
      if (state.phase === 'friend') return startCompose(state);
      if (state.phase !== 'rounds') return state;
      if (state.challengeIndex === CHALLENGES.length - 1) {
        // No silent wrap-around: invite the player to make a puzzle (or replay).
        return notice(
          {
            ...state,
            phase: 'invite',
            draft: { ...state.lastPainted },
            selectedHint: null,
            mode: 'cards',
            text: '',
            error: false,
            flash: [],
            printed: [],
            focus: 'compose',
          },
          'invite',
        );
      }
      const fresh = initialState(state.challengeIndex + 1, state.locale);
      return notice({ ...fresh, noticeN: state.noticeN, focus: 'see' }, 'next');
    }
    case 'replay': {
      const fresh = initialState(0, state.locale);
      return notice({ ...fresh, noticeN: state.noticeN, focus: 'see' }, 'next');
    }
    case 'startCompose':
      return state.phase === 'invite' ? startCompose(state) : state;
    case 'cancelCompose':
      if (state.phase !== 'compose') return state;
      return { ...state, phase: 'invite', draft: { ...state.lastPainted }, focus: 'compose' };
    case 'applyCompose': {
      if (state.phase !== 'compose' || differences(interpret(state.draft)).length === 0) return state;
      return notice(
        {
          ...state,
          phase: 'friend',
          start: { ...state.draft },
          lastPainted: { ...state.draft },
          selectedHint: null,
          mode: 'cards',
          text: '',
          error: false,
          flash: [],
          printed: [],
          focus: 'see',
        },
        'handoff',
      );
    }
    default:
      return state;
  }
}
