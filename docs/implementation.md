# Implementation record

Spec: `.kiro/specs/two-ghost-painters/` (requirements, design, tasks). All examples are invented.
Local implementation branch: `codex/kiro-implementation`. Run `git log --oneline -- src/app.js` to find the implementation commit.
Environment: macOS, Node v24.22.1, npm 11.19.1.

## What was built

Static bilingual (en default, ja) game: three rounds, card editor, optional typed mode on the same finite parser, all seven supplied WebP files. Modules: `src/model.js`, `language.js`, `strings.js`, `layout.js`, `state.js` (pure) and `src/app.js` (DOM). `public/` holds the page and CSS. `scripts/build.mjs` copies to `dist/`; `scripts/preview.mjs` serves `dist/` only on 127.0.0.1:4186 with CSP headers.

## Executed by the implementing agent

| Check | Command | Result |
|---|---|---|
| Automated tests | `npm test` | 44 tests, 44 pass, 0 fail (last run after the review fixes below) |
| Build | `npm run build` | `dist/` created with index.html, styles.css, src/, 7 images |
| First run | `npm test` | 41/42 pass; layout test failed because three 13%-wide stamps overlapped. Stamp size was reduced to 12% and offsets adjusted; 42/42 then passed. |

Test-to-requirement map: MODEL, fixture rounds (tests/model.test.mjs); LOCALE 120 round trips and PARSE fixtures (tests/language.test.mjs); DELTA, DRAFT, RECOVERY, STATE (tests/state.test.mjs, reducer level); layout no-overlap (tests/layout.test.mjs); LOCAL source guards, CSP, 7-image use, Japanese purity, localization guards (tests/static.test.mjs); build output and preview server headers/traversal (tests/build.test.mjs).

## Not executed by the implementing agent

- The agent's attempt to screenshot the app in headless Chrome was declined, so it never drove the page. Layout at 360 px / 1000 px, focus rings, the underline overlap animation, 200 % text, reduced motion, offline mode, screen reader output and Japanese IME are unverified by the agent.
- DOM code (`src/app.js`) has no automated behavioural test. Tests inspect its source text and test the reducer it renders from.

## Observed by Codex in desktop Chrome (not reproduced by the agent)

Codex performed an independent desktop Chrome check at http://127.0.0.1:4186/ (an existing preview): Beni star > To the right keeps the drawings until Paint again, then both are right; switching to Japanese preserved both; typed `おばけの右側に花を３個描いて` produced three flowers on the right in both. The same check found two defects when switching from the matched English state to Japanese: the old English live-region text stayed, and the credit line stayed English.

## Fixes made from that report and the reviews

| Finding | Source | Fix | Verified by |
|---|---|---|---|
| Stale English live text after language change; credit always English | Codex browser check | `draw()` clears the live region and sets its `lang` when no notice is pending; credit now `t.credit` with `lang` | tests/static.test.mjs source guards (the browser result is not re-checked) |
| Footer paragraph had no `lang` attribute | both reviews | `lang` added | source guard |
| Default port | Codex | `preview.mjs` defaults to 4186 | static test |

## Review results

- local-review ran. Its confirmed finding was the footer `lang` attribute (the root `lang` was already updated, so the impact is small). It also listed missing behavioural tests: IME composition, focus management, live-region debounce. Those remain open because the repo has no DOM test harness (no jsdom, by design).
- lesson-review failed once with a service load error, then ran on retry. Its only concrete finding was the same footer `lang`. Its report said all traces passed by source inspection and ran no browser checks. Some of its citations (for example an IME test in tests/state.test.mjs) refer to tests that do not exist; treat its "PASS" list as unverified claims, not evidence.

## Manual checks still to do (record date, commit and result here)

M1 fresh load shows English sentence and two paintings, no title screen. M2 Beni star tap > hint > right > Paint again > Next. M3 keyboard-only run of rounds 1-3, visible focus on paper and on the beni button, 48 px targets. M4 round 3 place first then count, underline overlap once, no sound; reduced-motion shows no movement. M5 Japanese IME: convert with Enter does not submit; a separate Enter does. M6 after load, go offline, repaint and switch language; check no requests in DevTools Network. M7 360 px, landscape and 200 % text: nothing clipped. M8 only the images in use load (print-studio only at >= 720 px). M9 screen reader: one live announcement per change.

Nothing here claims that children learned anything; the target age range is a design hypothesis.
