# Night studio and friend handoff (second feature spec)

Status: implemented in the working tree; tests were not run by the writing agent (see docs/implementation.md, "Second pass"). Examples are invented.

## R1 English stamp wording
1. WHEN the number is unspecified THE sentence SHALL read "Use the heart stamp above the ghost." and the word "stamp" is the number word.
2. WHEN a number is given THE sentence SHALL end "once", "twice" or "three times" (no plural noun).
3. THE parser SHALL round-trip all 60 instructions in English and Japanese, and SHALL still accept legacy "Draw ..." forms (including numerals) and numeric "Use ... 2 times" forms.
4. THE typed text SHALL never reach the DOM except as the input value, and SHALL not be stored, logged or sent.

## R2 Night frame and interaction
1. THE page SHALL use a deep night ink frame with bright paper panels and stages; painter portraits and names stay outside the drawing.
2. Focus rings SHALL be visible on night and paper; interactive text and cards SHALL be at least 48 px (buttons 56 px) at 360 px width.
3. WHEN a word that differs between the two painters is clicked, focused+Enter/Space or tapped THE matching axis editor SHALL open (both axes in round 3). The stamp group still opens the hint.
4. WHILE a draft is pending THE draft sentence SHALL be shown in a dashed "not painted yet" box with the changed term emphasised (highlight, bold, underline bar) and the paint button SHALL carry a distinct ring.
5. WHEN paint changes a painter's picture THAT painter's stamps SHALL play a 200 ms print once; an unchanged painter SHALL not move, even when the DOM is rebuilt. Reduced motion SHALL be static.

## R3 After round 3
1. THE next action in round 3 SHALL NOT wrap around; it SHALL show an invitation to compose a puzzle or play challenge 1 again, with no win claim.
2. Compose SHALL use the existing place, shape and number cards with a live preview of both paintings; "Hand to a friend" SHALL be disabled until the two painters would differ.
3. After handoff THE same device SHALL play the composed puzzle with the normal hint, edit and paint loop; the friend can compose another puzzle or replay challenge 1.

## R4 Static hosting
1. `public/_headers` SHALL set CSP (including `frame-ancestors 'none'`), nosniff, no-referrer, frame and permission hardening, equal to the page meta CSP plus `frame-ancestors`.
2. Layout SHALL use classes, not inline or CSSOM styles, so the CSP needs no `unsafe-inline`.

## Tests
tests/language.test.mjs, state.test.mjs, static.test.mjs, build.test.mjs.
