// DOM layer only. Renders from the reducer state. Text reaches the DOM only through
// textContent / setAttribute with fixed strings, never as markup. No network,
// storage, cookies, console or URL state.

import { interpret, differences } from './model.js';
import { sentenceSegments, sentence } from './language.js';
import { STRINGS } from './strings.js';
import { CHALLENGES, initialState, reduce, currentDiffs, isPending, initialAxes, playing } from './state.js';

// Stage geometry (ghost, stamp and hit sizes, group centres, stamp offsets) lives
// in layout.js and is mirrored by classes in styles.css, so the strict CSP needs
// no inline style. tests/static.test.mjs checks that the two agree.

const root = document.getElementById('app');
const live = document.getElementById('live');

let state = initialState(0, 'en');
let composing = false;
let lastNoticeN = 0;
let liveTimer = 0;

// ---------- tiny element helper ----------
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'key') el.dataset.key = v;
    else if (k === 'a') for (const [an, av] of Object.entries(v)) el.setAttribute(an, av);
    else if (k === 'on') for (const [en, fn] of Object.entries(v)) el.addEventListener(en, fn);
    else el[k] = v;
  }
  append(el, kids);
  return el;
}
function append(el, kids) {
  for (const kid of kids) {
    if (kid === null || kid === undefined || kid === false) continue;
    if (Array.isArray(kid)) append(el, kid);
    else el.append(kid);
  }
}

function dispatch(action, render = true) {
  state = reduce(state, action);
  if (render) draw();
}

function setLive(text) {
  clearTimeout(liveTimer);
  live.textContent = '';
  liveTimer = setTimeout(() => {
    live.textContent = text;
  }, 40);
}

function noticeText(t) {
  const { type } = state.notice;
  const a = t.announce;
  switch (type) {
    case 'matched': return a.matched;
    case 'repainted': return a.repainted;
    case 'painted': return a.painted(null, currentDiffs(state));
    case 'next':
      return a.next(state.challengeIndex + 1, CHALLENGES.length, sentence(state.lastPainted, state.locale));
    case 'unchanged': return a.unchanged;
    case 'invite': return a.invite;
    case 'compose': return a.compose;
    case 'handoff': return a.handoff;
    case 'error': return t.error;
    default: return '';
  }
}

// ---------- pieces ----------
// opts.underline: show the version-gap underlines and make differing words buttons.
// opts.against: an instruction; words that differ from it are marked as changed.
function sentenceEl(instruction, locale, opts = {}) {
  const t = STRINGS[locale];
  const diffs = opts.underline ? currentDiffs(state) : [];
  const axes = opts.underline ? initialAxes(state) : [];
  const changed = new Set();
  if (opts.against) {
    for (const f of ['place', 'shape', 'count']) if (instruction[f] !== opts.against[f]) changed.add(f);
  }
  const p = h('p', { class: 'sentence', a: { lang: locale } });
  for (const seg of sentenceSegments(instruction, locale)) {
    const isChanged = (seg.field && changed.has(seg.field)) || (seg.axis && changed.has(seg.axis));
    if (!seg.axis) {
      p.append(isChanged ? h('mark', { class: 'chg' }, seg.t) : seg.t);
      continue;
    }
    let cls = 'w';
    if (opts.underline) {
      if (diffs.includes(seg.axis)) cls += ' gap';
      else if (axes.includes(seg.axis)) {
        cls += ' meet';
        if (state.flash.includes(seg.axis)) cls += ' flash';
      }
    }
    if (opts.underline && diffs.includes(seg.axis) && playing(state)) {
      p.append(
        h(
          'button',
          {
            type: 'button',
            class: `${cls} word-btn`,
            key: `word-${seg.axis}`,
            a: { 'aria-label': `${seg.t}. ${t.wordAction(seg.axis)}` },
            on: { click: () => dispatch({ type: 'chooseHint', axis: seg.axis }) },
          },
          seg.t,
        ),
      );
    } else {
      p.append(h(isChanged ? 'mark' : 'span', { class: isChanged ? `${cls} chg` : cls }, seg.t));
    }
  }
  return p;
}

function stage(who, painting, hinted, t, matched, interactive, printed) {
  const caption = t.caption(t.painter[who], painting);
  const props = {
    class: `group at-${painting.place}${hinted ? ' hinted' : ''}`,
    key: `stamp-${who}`,
  };
  if (interactive) {
    props.type = 'button';
    props.a = { 'aria-label': `${caption} ${matched ? t.stampChange : t.stampSee}` };
    props.on = { click: () => dispatch({ type: 'openHint' }) };
  } else {
    props.a = { role: 'img', 'aria-label': caption };
  }
  const group = h(interactive ? 'button' : 'div', props);
  Array.from({ length: painting.count }).forEach((_, i) => {
    group.append(
      h('img', {
        class: `stamp p${painting.count}-${i}${printed ? ' print' : ''}`,
        src: `art/${painting.shape}.webp`,
        alt: '',
        a: { draggable: 'false' },
      }),
    );
  });
  const ghost = h('img', { class: 'ghost', src: 'art/scene-ghost.webp', alt: '', a: { draggable: 'false' } });
  const st = h('div', { class: 'stage' }, ghost, group);
  return h(
    'figure',
    { class: `painter ${who}`, a: { role: 'group', 'aria-label': t.paintingLabel(t.painter[who]) } },
    h(
      'div',
      { class: 'plate' },
      h('img', { class: 'portrait', src: `art/painter-${who}.webp`, alt: '', width: 40, height: 40 }),
      h('span', { class: 'name' }, t.painter[who]),
    ),
    st,
    h('figcaption', { class: 'caption', a: { lang: state.locale } }, caption),
  );
}

function radioGroup(field, values, t, legendText, extraClass = '') {
  const set = h('fieldset', { class: `cards ${extraClass}` }, h('legend', {}, legendText));
  const row = h('div', { class: 'card-row' });
  for (const v of values) {
    const id = `card-${field}-${v}`;
    const input = h('input', {
      type: 'radio',
      name: `card-${field}`,
      id,
      value: String(v),
      checked: state.draft[field] === v,
      key: id,
      on: { change: () => dispatch({ type: 'setDraft', field, value: v }) },
    });
    const face = h('span', { class: 'face' });
    if (field === 'shape') {
      face.append(h('img', { src: `art/${v}.webp`, alt: '', width: 28, height: 28 }));
    }
    face.append(t.option[field][v]);
    row.append(h('label', { class: 'card', htmlFor: id }, input, face));
  }
  set.append(row);
  return set;
}

function editor(t, diffs) {
  const hint = state.selectedHint;
  if (!hint) return null;
  const sec = h('section', { class: 'editor', a: { 'aria-labelledby': 'editor-head' } });
  if (hint === 'choose') {
    sec.append(
      h('h2', { id: 'editor-head' }, t.choose),
      h(
        'div',
        { class: 'choices' },
        ...diffs.map((axis) =>
          h(
            'button',
            { type: 'button', class: 'btn secondary', key: `choose-${axis}`, on: { click: () => dispatch({ type: 'chooseHint', axis }) } },
            t.axisName[axis],
          ),
        ),
      ),
    );
  } else if (hint === 'place') {
    sec.append(
      h('h2', { id: 'editor-head' }, t.placeHead),
      h('p', {}, t.placeBody),
      radioGroup('place', ['left', 'right'], t, t.legend.place),
    );
  } else if (hint === 'count') {
    sec.append(
      h('h2', { id: 'editor-head' }, t.countHead),
      h('p', {}, t.countBody(state.lastPainted.shape)),
      radioGroup('count', [1, 2, 3], t, t.legend.count),
    );
  } else {
    sec.append(
      h('h2', { id: 'editor-head' }, t.allHead),
      radioGroup('place', ['side', 'left', 'right', 'above', 'below'], t, t.legend.place),
      radioGroup('shape', ['star', 'flower', 'heart'], t, t.legend.shape),
      radioGroup('count', [0, 1, 2, 3], t, t.legend.count),
    );
  }
  const resolved = initialAxes(state).filter((a) => !diffs.includes(a));
  if (hint !== 'all' && hint !== 'choose') {
    if (resolved.length > 0) sec.append(h('p', { class: 'status-line' }, t.nowSame(resolved), ' ', t.stillDifferent(diffs)));
    sec.append(
      h(
        'button',
        { type: 'button', class: 'btn link', key: 'more', on: { click: () => dispatch({ type: 'showAll' }) } },
        t.moreWords,
      ),
    );
  }
  sec.append(
    h('button', { type: 'button', class: 'btn link', key: 'close', on: { click: () => dispatch({ type: 'closeHint' }) } }, t.close),
  );
  return sec;
}

function textEditor(t) {
  const input = h('input', {
    type: 'text',
    id: 'free-text',
    key: 'text',
    class: 'text-input',
    a: {
      autocomplete: 'off',
      autocapitalize: 'off',
      autocorrect: 'off',
      spellcheck: 'false',
      enterkeyhint: 'go',
      lang: state.locale,
      'aria-describedby': state.error ? 'free-help free-error' : 'free-help',
      'aria-invalid': state.error ? 'true' : 'false',
    },
    on: {
      input: (e) => dispatch({ type: 'setText', text: e.target.value }, false),
      compositionstart: () => {
        composing = true;
      },
      compositionend: () => {
        // Safari sends the confirming Enter keydown after compositionend.
        setTimeout(() => {
          composing = false;
        }, 60);
      },
      keydown: (e) => {
        if (e.key !== 'Enter') return;
        if (e.isComposing || composing || e.keyCode === 229) return;
        e.preventDefault();
        dispatch({ type: 'submitText' });
      },
    },
  });
  input.value = state.text;
  return h(
    'section',
    { class: 'editor', a: { 'aria-labelledby': 'free-label' } },
    h('label', { id: 'free-label', htmlFor: 'free-text', class: 'field-label' }, t.inputLabel),
    input,
    h('p', { id: 'free-help', class: 'help' }, t.inputHelp),
    state.error ? h('p', { id: 'free-error', class: 'error' }, t.error) : null,
  );
}

// ---------- page ----------
function build() {
  const t = STRINGS[state.locale];
  const diffs = currentDiffs(state);
  const matched = diffs.length === 0;
  const pending = isPending(state);
  const [ao, beni] = interpret(state.lastPainted);
  const hinted = state.selectedHint === 'place' || state.selectedHint === 'count' || state.selectedHint === 'choose';

  const langs = h(
    'div',
    { class: 'lang', a: { role: 'group', 'aria-label': t.langLabel } },
    ...['en', 'ja'].map((code) =>
      h(
        'button',
        {
          type: 'button',
          class: 'lang-btn',
          key: `lang-${code}`,
          a: { lang: code, 'aria-pressed': String(state.locale === code) },
          on: { click: () => dispatch({ type: 'locale', locale: code }) },
        },
        t.langName[code],
      ),
    ),
  );

  const header = h(
    'header',
    { class: 'top' },
    h('div', { class: 'top-row' }, h('h1', {}, t.title), langs),
    playing(state) && (pending || state.mode === 'text' || state.error) ? h('p', { class: 'lang-note' }, t.langNote) : null,
  );

  const phase = state.phase;
  const isPlay = playing(state);
  const label =
    phase === 'friend'
      ? `${t.friendLabel} · ${t.latest}`
      : `${t.challenge(state.challengeIndex + 1, CHALLENGES.length)} · ${t.latest}`;
  const lastRound = phase === 'rounds' && state.challengeIndex === CHALLENGES.length - 1;

  if (phase === 'invite') {
    return [
      header,
      h(
        'main',
        { class: 'play' },
        h(
          'section',
          { class: 'panel invite', a: { 'aria-labelledby': 'invite-head' } },
          h('h2', { id: 'invite-head' }, t.inviteHead),
          h('p', {}, t.inviteBody),
          h(
            'div',
            { class: 'actions' },
            h('button', { type: 'button', class: 'btn primary', key: 'compose', on: { click: () => dispatch({ type: 'startCompose' }) } }, t.compose),
            h('button', { type: 'button', class: 'btn secondary', key: 'replay', on: { click: () => dispatch({ type: 'replay' }) } }, t.replay),
          ),
        ),
      ),
    ];
  }

  if (phase === 'compose') {
    const [cAo, cBeni] = interpret(state.draft);
    const gaps = differences([cAo, cBeni]);
    const sec = h(
      'section',
      { class: 'editor', a: { 'aria-labelledby': 'editor-head' } },
      h('h2', { id: 'editor-head' }, t.compose),
      radioGroup('place', ['side', 'left', 'right', 'above', 'below'], t, t.legend.place),
      radioGroup('shape', ['star', 'flower', 'heart'], t, t.legend.shape),
      radioGroup('count', [0, 1, 2, 3], t, t.legend.count),
      h('p', { class: gaps.length ? 'status-line' : 'error' }, gaps.length ? t.composeGap(gaps) : t.needGap),
    );
    return [
      header,
      h(
        'main',
        { class: 'play' },
        h(
          'section',
          { class: 'panel current', a: { 'aria-label': t.composeLabel } },
          h('p', { class: 'label' }, t.composeLabel),
          sentenceEl(state.draft, state.locale),
        ),
        h(
          'div',
          { class: 'spread' },
          stage('ao', cAo, false, t, false, false, false),
          stage('beni', cBeni, false, t, false, false, false),
        ),
        h(
          'div',
          { class: 'panel controls' },
          sec,
          h(
            'div',
            { class: 'actions' },
            h(
              'button',
              {
                type: 'button',
                class: 'btn primary ready',
                key: 'handoff',
                disabled: gaps.length === 0,
                on: { click: () => dispatch({ type: 'applyCompose' }) },
              },
              t.handoff,
            ),
            h('button', { type: 'button', class: 'btn secondary', key: 'back', on: { click: () => dispatch({ type: 'cancelCompose' }) } }, t.composeBack),
          ),
        ),
      ),
    ];
  }

  const current = h(
    'section',
    { class: 'panel current', a: { 'aria-label': t.latest } },
    h('p', { class: 'label' }, label),
    phase === 'friend' ? h('p', { class: 'friend-note' }, t.friendNote) : null,
    sentenceEl(state.lastPainted, state.locale, { underline: true }),
    state.mode === 'cards' && pending
      ? h(
          'div',
          { class: 'draft' },
          h('p', { class: 'label proof' }, t.newRequest),
          sentenceEl(state.draft, state.locale, { against: state.lastPainted }),
        )
      : null,
    !matched ? h('p', { class: 'discover' }, t.discover) : h('p', { class: 'matched' }, t.matched),
  );

  const spread = h(
    'div',
    { class: 'spread' },
    stage('ao', ao, hinted, t, matched, isPlay, state.printed.includes('ao')),
    stage('beni', beni, hinted, t, matched, isPlay, state.printed.includes('beni')),
  );

  const tools = h(
    'div',
    { class: 'tools' },
    !matched
      ? h('button', { type: 'button', class: 'btn secondary', key: 'see', on: { click: () => dispatch({ type: 'openHint' }) } }, t.see)
      : h('button', { type: 'button', class: 'btn secondary', key: 'change', on: { click: () => dispatch({ type: 'showAll' }) } }, t.change),
  );

  const paintBtn = h(
    'button',
    {
      type: 'button',
      class: `btn primary${state.mode === 'text' || pending ? ' ready' : ''}`,
      key: 'paint',
      disabled: state.mode === 'cards' && !pending,
      on: { click: () => dispatch({ type: state.mode === 'text' ? 'submitText' : 'paint' }) },
    },
    t.paint,
  );
  const nextBtn = h(
    'button',
    { type: 'button', class: `btn ${matched ? 'primary' : 'secondary'}`, key: 'next', on: { click: () => dispatch({ type: 'next' }) } },
    phase === 'friend' ? t.another : lastRound ? t.finish : t.next,
  );
  const replayBtn = phase === 'friend'
    ? h('button', { type: 'button', class: 'btn link', key: 'replay', on: { click: () => dispatch({ type: 'replay' }) } }, t.replay)
    : null;
  const modeBtn = h(
    'button',
    {
      type: 'button',
      class: 'btn link',
      key: 'mode',
      on: { click: () => dispatch({ type: state.mode === 'text' ? 'closeText' : 'openText' }) },
    },
    state.mode === 'text' ? t.cardMode : t.typeMode,
  );

  return [
    header,
    h(
      'main',
      { class: 'play' },
      current,
      spread,
      h(
        'div',
        { class: 'panel controls' },
        state.mode === 'text' ? null : tools,
        state.mode === 'text' ? textEditor(t) : editor(t, diffs),
        h('div', { class: 'actions' }, paintBtn, nextBtn),
        h('div', { class: 'mode' }, modeBtn, replayBtn),
      ),
    ),
  ];
}

function applyFocus(prevKey) {
  let key = state.focus || prevKey;
  let el = null;
  if (state.focus === 'cards') {
    el = root.querySelector('.editor input[type=radio]:checked') || root.querySelector('.editor input[type=radio]');
  } else if (state.focus === 'choose') {
    el = root.querySelector('[data-key^="choose-"]');
  } else if (key) {
    el = root.querySelector(`[data-key="${key}"]`);
  }
  if (!el || el.disabled) el = root.querySelector('[data-key="next"]');
  if (el) {
    el.focus();
    if (el.type === 'text') el.setSelectionRange(el.value.length, el.value.length);
  }
}

function draw() {
  const t = STRINGS[state.locale];
  const prevKey = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null;
  const hadFocusInApp = root.contains(document.activeElement);
  document.documentElement.lang = state.locale;
  document.title = t.title;
  root.replaceChildren(...build());
  if (hadFocusInApp || state.focus) applyFocus(prevKey);
  live.lang = state.locale;
  if (!state.notice) {
    // language change or round reset: drop any stale announcement in the old language
    clearTimeout(liveTimer);
    live.textContent = '';
  } else if (state.notice.n !== lastNoticeN) {
    lastNoticeN = state.notice.n;
    setLive(noticeText(t));
  }
  // One-render effects: later re-renders must not replay the print or the underline meet.
  state = { ...state, focus: null, flash: [], printed: [] };
}

draw();
