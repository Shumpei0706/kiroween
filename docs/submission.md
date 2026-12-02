# Kiroween 2026 handoff for the entrant

**Category:** Costume Contest. **Working title:** Two Ghost Painters. A child taps a visual difference, changes one word and watches two valid readings become one picture. The category's spooky interface can help explain how the instruction works.

## Dates and deliverables

Official rules checked November 30, 2026. The submission deadline is **December 4 at 2:00 p.m. Pacific / December 5 at 07:00 Japan time**. Judges need free access through **January 29, 2027 at 1:00 p.m. Pacific / January 30 at 06:00 Japan time**. Recheck the event site before submitting. [Official rules, sections 1, 4 and 6](https://kiroween.devpost.com/rules)

| Item | Status at handoff | Evidence to produce |
|---|---|---|
| Kiro development | Implemented and tested | Kiro CLI built the bilingual game in `501a616` and revised the stamp wording, repaint feedback and pass-to-a-friend activity in `f036428`. See the [night studio spec](../.kiro/specs/night-studio-handoff/) and [test record](implementation.md). |
| Public GitHub repository | [Shumpei0706/kiroween](https://github.com/Shumpei0706/kiroween) | Anonymous checks confirmed public main, source, images, tracked root .kiro, and GitHub recognition of the MIT code license at 0164cc7. The [artwork notice](../assets/README.md#artwork-notice) covers the bundled illustrations. |
| Working project URL | [Play the production game](https://two-ghost-painters.studio-gennai1.workers.dev/) | Published December 2, 2026 on Cloudflare Workers Static Assets. A fresh browser opened in English. Selecting **To the right** preserved the two original pictures until **Paint again**. After repainting, both star pairs appeared on the right and switching to Japanese preserved the result. |
| English submission | Upcoming | English description, judge instructions and narrated or captioned demo; provide English translations for submitted Japanese materials. Built With and development write-up identify features actually used |
| Public YouTube demo | Upcoming | Under three minutes, featuring the real app on its target device. Show a Kiro spec or useful implementation change. Use assets and audio cleared for publication |
| Credits | Requested separately | Development can begin on an existing Kiro plan. Credit correspondence, IDs, codes, and identity verification material stay out of the repo and video |

[Official credit FAQ and native-agent guidance](https://kiroween.devpost.com/details/credit-info) · [Kiro feature specs](https://kiro.dev/docs/specs/) · [Steering](https://kiro.dev/docs/steering/)

## Proposed demo beats

- 0–6s: Open on two pictures. “I asked two painters to draw two stars beside a ghost. They both listened. Why did the stars land on different sides?”
- 6–15s: Tap the star cluster. Change **beside** to **to the right of**, then paint. Hold on both pictures matching. Record the real interaction.
- 15–35s: Explain the classroom use in one sentence. Show a quantity-only round so the viewer sees the idea transfers beyond left/right. Only include features in the recorded build.
- 35–65s: Switch to a real Kiro artifact. Connect one acceptance condition to a test and the corresponding visible behavior. Distinguish initial Codex exploration, Claude Code design consultation, generated visual assets and actual Kiro engineering.
- 65–85s: Show the optional typed instruction and local processing. Finish on the judge's play link. Keep accounts, email tabs and credential screens outside the capture.

## Production handoff

The December 2 release serves the static build of `f036428` with the settings in [wrangler.jsonc](../wrangler.jsonc). Cloudflare deployment version: `99ff79f7-7454-431f-9640-3ceadef37a58`. The deployed site returned HTTPS 200 and its response included the configured Content Security Policy. In the production browser check, Ao's two stars changed from left to right while Beni's remained on the right.

For the Kiro write-up, use the documented layout test that detected overlapping stamps and the resulting size and placement fix. See the table above for the source release, artwork terms, and separate video and submission milestones.
