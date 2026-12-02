# Requirements: Two Ghost Painters (first-round Feature Spec)

Source documents: README.md, .kiro/steering/project.md, docs/product.md, docs/interaction.md,
docs/engineering.md, docs/acceptance.md, fixtures/acceptance.json.
All example sentences are invented. "Left/right" are always the viewer's directions.

## User story

As an early reader (about 6-9, design hypothesis only, untested) sitting next to a teacher, I want to see two
painters follow the same sentence differently, change one word, and watch both pictures agree, so that I can
explain which word was open to two readings.

## Requirements

Each requirement lists the automated test file that checks it (`tests/`) and any manual check that remains.

| ID | Requirement (EARS) | Verified by |
|---|---|---|
| R1 | WHEN the page first loads, THE app SHALL show the English sentence "Draw two stars beside the ghost." and both paintings immediately, with no title screen. | tests/state.test.mjs (initial state), manual M1 |
| R2 | THE app SHALL interpret an Instruction (place side/left/right/above/below, shape star/flower/heart, count 0-3) into two paintings (Ao then Beni): side -> left/right, count 0 -> 1/3, explicit values copied; shape always as written, count 1-3, place never side. | tests/model.test.mjs (MODEL, fixture rounds) |
| R3 | THE app SHALL compute differences (place, then count) from the two paintings only, and the same data SHALL drive the underlined words, hints and captions. | tests/model.test.mjs, tests/state.test.mjs |
| R4 | WHEN a stamp group or "See what is different" is activated, THE app SHALL open a hint for the differing axis without changing the paintings; WHEN both axes differ, THE app SHALL ask which to look at. | tests/state.test.mjs (DELTA) |
| R5 | THE app SHALL keep the last painted Instruction separate from the editable draft; editing, hinting and focus movement SHALL NOT change the paintings; "Paint again" SHALL update both paintings together; reverting the draft SHALL remove the "not painted yet" display. | tests/state.test.mjs (DRAFT) |
| R6 | WHEN an axis differed and no longer does, THE app SHALL overlap the two underlines of its word (once, about 180 ms, static under reduced motion) and SHALL show only the remaining difference. | tests/state.test.mjs (resolved axes), manual M4 |
| R7 | WHEN both paintings match, THE app SHALL announce it once, show "Now both paintings follow your plan.", and SHALL NOT play sound or show a completion screen. | tests/state.test.mjs |
| R8 | THE app SHALL provide three rounds (side/star/2, above/heart/any, side/flower/any) matching fixtures, loop 3 -> 1, and reset hint, error and unapplied text on round change. | tests/model.test.mjs, tests/state.test.mjs (STATE) |
| R9 | THE app SHALL support English (default) and Japanese; changing language SHALL keep the painted model and round, regenerate sentences, and discard drafts and free text. | tests/language.test.mjs (LOCALE), tests/state.test.mjs |
| R10 | All 60 card combinations SHALL round-trip through a sentence and the parser in both languages (120 checks); English uses singular for one and plural otherwise; Japanese output has no ASCII letters. | tests/language.test.mjs |
| R11 | THE typed mode SHALL accept only the fixed finite grammar (NFKC, lowercase, <= 80 UTF-16 units before and after normalisation) and reject empty, unknown, over-long, multi-instruction and malformed input with null. | tests/language.test.mjs (PARSE, fixtures) |
| R12 | WHEN typed input is rejected, THE app SHALL keep the last paintings and sentence, show a fixed example below the field, and SHALL NOT copy the raw input into any message. WHEN accepted, THE app SHALL draw from the enumerated values only. | tests/state.test.mjs (RECOVERY) |
| R13 | THE app SHALL NOT submit while an IME composition is active (isComposing, keyCode 229, compositionend guard). | tests/static.test.mjs (source guard), manual M5 |
| R14 | THE app SHALL make all actions available by keyboard, with 48 px targets, one button per stamp group (never per star), visible focus on light and dark backgrounds, one polite live region, text captions for each painting, and reduced-motion support. | tests/static.test.mjs (markup/CSS guards), manual M3 |
| R15 | THE scene (ghost, paper, stamp positions and size) SHALL be identical on both canvases; portraits and names SHALL sit outside the drawing; stamp groups SHALL never overlap the ghost. | tests/layout.test.mjs |
| R16 | THE app SHALL be fully static and local: no network calls, storage, cookies, console output, URL state or dynamic HTML from typed text; CSP default-src 'none' with self-only scripts, styles and images; connect-src 'none'. | tests/static.test.mjs, tests/build.test.mjs (LOCAL), manual M6 |
| R17 | THE build SHALL copy only public/, src/ and assets/art into dist/, and the preview server SHALL serve only dist/ with security headers. | tests/build.test.mjs |

## Out of scope (not built)

Speech synthesis, image generation at runtime, accounts, sharing, scores, timers, teacher dashboard, PWA/offline install.
