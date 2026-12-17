# M17 conditions, part 1: the revised decisions list (2026-12-17)

Replaces the 19-item list sent on 2026-12-16 (`M17-conditions.md`, decisions 1 to 16, and `docs/design/m17-pass1-check.md`), after an independent review (`docs/design/m17-pass1-answer-review.md`). **Nothing here is approved.** Part A needs the user's answer. Part B says where every earlier decision stands: "default" means the recommendation goes into pass 2 unless the user objects.

## Part A: five choices that need you

1. **The save.** (a) Leave the current save (version 1, key `bridge-game.progress`) exactly as it is. Condition results go under their own key, `bridge-game.conditions`, with their own version number. A copy of the game that meets a newer version leaves it alone. (b) Move to save version 2. *Why (a):* today an older copy treats a version-2 save as corrupt, moves it aside (one slot) and starts fresh. A newer copy then reads that empty save, so every star is lost. Two downloaded copies probably share storage in Chrome. **Recommended: (a).**
2. **What "held" means and how the load steps up.** (a) A bridge holds a load if it passes by the normal rule and nothing breaks that hadn't already broken at 1.00×. The load rises in 5% steps, then a 1% refinement at the step where it fails. Shown as "It held 5.0 tonnes (1.40× the truck)". The cap is fixed in pass 2, after probing a full-budget First crossing (its best design holds 4.5×, so many players may tie at the cap). (b) 5% steps only (levels 4, 6, 7, 9 and 10 would score only 1.10× or 1.15×). (c) Nothing may break at all (a bridge that passes with members broken at the start would score below 1.00×). **Recommended: (a).**
3. **How the load grows.** (a) The level's own vehicles get heavier (mass × the step), the same idea as the playground's "heavier and heavier". (b) More vehicles are added in a convoy (a convoy of the same vehicle almost never matters, because the gap keeps the loads apart). **Recommended: (a).**
4. **Six levels with nothing starred.** Levels 1, 4, 6, 7, 9 and 10 have no workable heavier load (soil anchors pull out first, or the design isn't ready) and no challenge that changes the answer. You asked for conditions "each with their own stars". (a) Give "How much can it take?" its own three star lines on every level, set from the probes in pass 2, so every level has one starred condition. (b) Hunt for more heavier loads with seeded probes in pass 2 (the soil levels can't take one). (c) Accept that these six levels have only the score and no stars. **Recommended: (a).**
5. **Which heavier loads and challenges qualify.** (a) Keep the lessons check's 10% rule: it counts only if ignoring it costs at least 10% more, or leaves no design. The rivers' heavier loads cost only +9%, so pass 2 probes them at 1.6× to 1.75×, and drops any that can't reach 10%. River crossing's "No piers" (+9.6%) is dropped. (b) "The cheapest known design fails" is enough, so the rivers' loads stay at ×1.5 and "No piers" stays. *Why (a):* under (b) almost anything counts, which is not "the condition must change the answer". **Recommended: (a).**

## Part B: the original list, with where each decision stands

| # | Original decision | Where it stands |
|---|---|---|
| 1 | Unlock on any pass; result panel offers "How much can it take?" and, where there is one, "Try a heavier load"; one extra line on the tile | **Default.** Added: a way back into a heavier load without passing again (an entry on the tile and in the level note). |
| 2 | One heavier variant, on levels 2, 3, 5, 8 | **Default,** one per level at most, and only those that pass the rule in 5. The list is re-probed in pass 2. Two per level rejected: the probes don't support it and calibration time doubles. |
| 3 | "Held" = nothing broke; 5% steps; cap 5.00× | **Replaced by 2.** |
| 4 | Result-panel button plus personal best on the tile; playground later | **Default.** The playground is out of scope, so it doesn't matter now. |
| 5 | At most 3 challenges per level, only ones that change the answer, ticked | **Default,** using the rule in 5. The final list is set in pass 2 after the part-count probes. Having the same three everywhere is rejected: some would change nothing. |
| 6 | Condition stars count towards nothing in part 1 | **Default.** The real-bridges pack isn't designed yet, and this is easy to change later. |
| 7 | Hints work as usual on challenges; none in heavier loads | **Default,** corrected: a challenge isn't ticked after an *assisted* pass, using M8's meaning (hint 3 or 4 seen, or the solution loaded). Hint 4 needs a stored solution per variant, which costs size, so heavier loads have none and the hint button is hidden, with a one-line reason. |
| 8 | Leave `calibration` out of the single file at build time | **Default; not a player choice.** The game reads `reference`, not `calibration`, and the Vitest test that reads it uses the source files. Needed: only 5.7 KB is left. |
| 9 | ID M17; slices M17a, M17b, M17c | **Default.** M17 is free (no branch, no PR). Order: the frame and the score first, because they carry the save change and the size fix. |
| 10 | "Matters" = cheapest known design fails | **Replaced by 5.** |
| 11 | "Loaded truck (5.4 t)" | **Default.** Wording only; checked in the play-test. |
| 12 | The first time, your best passing design opens; afterwards, your last in that condition | **Default,** with two additions. The variant's budget is at least the base budget, so your own bridge can be tried. If it already holds, you get the stars at once ("It held. Make it cheaper"). |
| 13 | A challenge counts if the cheapest design breaks it | **Replaced by 5.** |
| 14 | The stress challenge uses Force Analysis's worst case, members only | **Default; engineering.** Soft ground and Marsh are re-probed without the anchors in pass 2. |
| 15 | Save version 2 | **Replaced by 1.** |
| 16 | Only your own designs set a personal best | **Default.** "Own" uses M8's meaning. An assisted pass shows its score, marked "not saved". |
| 17 | Tile: a full-width third row; ✓ and ○ for challenges, ★ for stars; two new buttons in their own row | **Default** (design check). Pass 2 adds a screenshot test of the tile and result panel at laptop and iPad sizes. |
| 18 | Banner with "Back to the normal level"; Test pulses, no auto-run; one updating line with Cancel; challenge rules under the stars | **Default** (design check). |
| 19 | Words: "Heavier load", "Challenges", "tonnes"; skip a mock-up | **Default.** |

**Also by default, not put to you:**
- Cards: the scaled level is used for "How much can it take?" in M17a, not only in M17c. Otherwise Force Analysis quotes the wrong figure (72% instead of 100%).
- The score ignores cost. Spending the whole budget scores higher, and that's accepted.
- Personal bests are per device: Chrome and Safari can differ at a bridge's limit until the same-physics-everywhere milestone.
- Levels passed before M17 show a score after the first run of "How much can it take?" on their saved best design.
- Calibration CI re-runs each variant's stored design (seconds) instead of re-optimising (3 to 5 minutes).
- Levels 9 and 10: conditions appear only after a pass. The criteria carry only "works or not", with no designs.

**Pass 2 also probes:** part-count limits on every level; Force Analysis limits on the two rivers; the rivers' heavier loads at 1.6× to 1.75×; Soft ground and Marsh stress without anchors; a full-budget First crossing; the score's search time in the browser.
