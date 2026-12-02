# Design: Two Ghost Painters

## Stack

Plain HTML, CSS and ES modules; local WebP. Node 24 only for tests, build (copy) and preview. No dependencies.

```
public/index.html, public/styles.css   page shell and styles
src/model.js       Instruction, interpret(), differences()            (pure)
src/language.js    sentence segments, parse(), per-locale words        (pure)
src/strings.js     UI strings en/ja, captions                          (pure)
src/layout.js      shared stage coordinates for stamps and ghost       (pure)
src/state.js       reducer: lastPainted vs draft, hints, text, rounds  (pure)
src/app.js         DOM only: render from state, events, focus, live    (browser)
assets/art/*.webp  copied to dist/art
scripts/build.mjs  public + src + art -> dist
scripts/preview.mjs static server for dist only, with CSP headers
```

Spec requirement -> module: R2,R3 model; R9-R11 language; R4-R8,R12 state; R15 layout; R13,R14,R16 app + public.

## Data

- Instruction `{place, shape, count}`. count 0 means "any number".
- State `{locale, challengeIndex, lastPainted, draft, mode: cards|text, text, selectedHint: null|choose|place|count|all, error, flash[], focus, notice}`.
- `lastPainted` alone feeds paintings, caption, current sentence and differences. `draft` feeds only the "New request" line and cards. `text` lives only in the state while typing; it is never rendered into messages, DOM attributes, URLs or storage, and is dropped on language change, return to cards and round change.

## Interaction flow

1. Load: round 1, en, cards, two paintings, differing word "beside" underlined with a solid and a dashed line.
2. Stamp group or "See what is different" -> `openHint`. One differing axis -> hint for it, focus on its cards. Two -> choice buttons.
3. Card change -> `setDraft` (no repaint). "Paint again" is enabled only when the draft differs from lastPainted.
4. Paint -> both paintings update. Resolved axes overlap their underlines; the hint follows the remaining axis; at zero differences the matched message is announced once and focus moves to "Next challenge".
5. Typed mode: initial text is the draft sentence. Enter (not composing) or "Paint again" parses. Failure keeps paintings and shows the fixed example. Success paints directly.

## Rendering

Every painting is HTML: a square stage (container query units) with the ghost at 50%/50% width 26%, one `button` per stamp group centred at (20,50), (80,50), (50,20) or (50,80), min 48 px hit area. Three stamps form a small triangle. Portraits and names sit in a header above the stage. No `innerHTML`; all text through `textContent`. Styles are set through CSSOM only (CSP forbids inline style attributes).

## Privacy and security

CSP in `<meta>` and in the preview headers. No fetch, XHR, storage, cookie, console, beacon, WebSocket. Language is not persisted. Input has `autocomplete=off`, `spellcheck=false`, and no `maxlength` (so over-long paste is rejected by the parser instead of silently truncated into a valid sentence).

## Proposed (not built)

Text-to-speech, saved progress, extra rounds, classroom observation protocol.
