## M32, the result's line about forces and "What does this mean?" (B-098): built on `claude/bridge-m32-build` (2026-12-30); no PR; the user plays it first
- **What:** AC-M32-01 to 09 and 11 ([M32-result-lines.md](../acceptance/M32-result-lines.md)). New: `learning/result-forces.ts`, `ui/result-forces.ts`, `game/help-link.ts`.
- **Choice made:** the view's "What does this mean?" sits under How hard?'s scale (under the key in the other views): beside the tabs it wrapped their labels on the iPad.
- **Size:** 645,127 bytes, +4,139 on `main` ed7b5c9 (limit 4,300).
- **Outside levels:** Create and Discover get no count and no link in Help me fix it (`tests/unit/learning/fix-places.test.ts`).
- **Revisions built (2026-12-30, the user agreed):** "Estimate:" in Why, a small "?" by the label, the Help outline outside the entry. Unit tests, M32 and the strip's guard tests rerun after the last trim.
- **After the user's play-test (2026-12-30):** AC-M32-11 (`Game.leaveWithTip`) and the large circled "?". M32 (34 logic, 35 browser) and all M23 browser specs with the M13 warning and M30/M31 size specs (298) pass.
- **Checked:** M32 (29 logic, 31 browser), unit tests (750), lint, typecheck, the patched earlier tests and the README's guard tests. **Not run:** the full regression (M23's and M30's Help specs included), WebKit, a real iPad.
- **Left:** the user's play-test (AC-M32-10), so M32 stays `in-progress`. Card B-098.
