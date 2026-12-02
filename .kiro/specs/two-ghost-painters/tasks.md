# Tasks: Two Ghost Painters

Status is updated as work is done. Evidence: docs/implementation.md.

- [x] 1. Model: Instruction, interpret, differences; fixtures rounds + 60-combo scan (R2, R3) - tests/model.test.mjs
- [x] 2. Language: sentence segments en/ja, parser grammar, 120 round trips, parser fixtures (R9-R11) - tests/language.test.mjs
- [x] 3. Layout constants and no-overlap check (R15) - tests/layout.test.mjs
- [x] 4. State reducer: draft vs lastPainted, hints, partial/match, text recovery, rounds, locale (R4-R8, R12) - tests/state.test.mjs
- [x] 5. First visible loop in the browser: page, styles, DOM renderer, first round (R1, R14)
- [x] 6. Rounds 2 and 3, count cards, partial resolution, underline overlap (R6, R8)
- [x] 7. Typed mode with IME guard and recovery (R12, R13)
- [x] 8. Japanese UI strings and captions (R9)
- [x] 9. Static guards, CSP, build, preview server (R16, R17) - tests/static.test.mjs, tests/build.test.mjs
- [x] 10. Independent reviews (lesson-review, local-review) run; confirmed findings fixed (see docs/implementation.md)
- [ ] 11. Manual: real-browser demo steps, keyboard, 360 px, 200% text, offline, screen reader (docs/implementation.md "Manual checks")
