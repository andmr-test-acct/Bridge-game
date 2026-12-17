# M17 conditions, part 1: PARKED 2026-12-17 (how to pick it up again)

**Status:** parked by the user on 2026-12-17 ("agreed, let's park this"). **Nothing in M17 is approved.** No criteria, tests or code exist. The draft and its evidence stay on the branch. `tests/milestones.json` doesn't list M17 (leave it unlisted until criteria are approved).

**Why parked.** The ladder gives six pass-or-fail rungs on five levels (1, 2, 3 (two), 5 and 6) and nothing for the soil levels (4, 7 and 10 are greyed; 8 and 9 wait for the train). It costs a new save key, three slices, an estimated 4 to 7 KB of code and more calibration. The user would rather do the calibration strip first, then weather (earthquake, wind), then revisit. The soil levels only come alive with weather.

## What the user decided (2026-12-16 and 2026-12-17)
- Conditions unlock once you pass a level, and your own passing bridge is tried first.
- No new physics in part 1. Earthquake and wind are later, in their own milestone.
- **2026-12-17 direction:** one **ladder of discrete loads** (car, car convoy, truck, truck convoy, heavy truck, heavy truck convoy; the train later with the real-bridges pack). Each rung: pass or fail only, **no stars**, its **own budget**, "passed within budget" or "not yet", **greyed out with a short reason** where the ground can't take it. Star lines on the normal level stay. The ladder must take the train later with **no save change**.
- Levels 9 and 10 stay fresh: conditions unlock only after a pass, and no document shows their designs, costs or part counts.
- Strip `calibration` from the single-file build first (task: `docs/ideas/strip-calibration-build-task.md`; not started), then weather, then revisit M17.

## Open decisions (eight choices, answers not given; recommendation first; full text in `M17-decisions-revised.md`)
1. Convoys: **(a) leave them out of levels 1 to 10** (ladder car, truck, heavy truck; convoy IDs reserved). 2. Rungs shown: **(a) only rungs heavier than the level's load that its solution can't carry.** 3. Rung budget: **(a) the level's own budget rule, never below the level's own budget.** 4. Absurd rungs: **(a) grey if no design within 2.5× the level's cheapest.** 5. Save: **(a) a separate key `bridge-game.conditions`**, leaving the progress save untouched (a version-2 progress save would make an older copy set it aside and lose every star). 6. Score: **(a) none**, no stepping search. 7. Challenges: **(a) a separate slice (M17c)** in the same list, under M15's 10% rule. 8. Levels with nothing to try: **(a) accept for part 1.**
- Everything else (hints, which design opens, the tile and panel layout, wording, calibration CI) is recorded as a default, with its reason, in the same file. The design check is in `docs/design/m17-pass1-check.md`, with a mock-up (`docs/design/mockups/m17-ladder.html` and two screenshots).

## What exists
- `M17-conditions.md`: the ladder, probe tables (levels 9 and 10 as verdicts only), the proposed slices (M17a rungs, saves and size, all logic; M17b the ladder on screen; M17c challenges), CI budgets (about 1, 2.5 and 2 minutes), a one-line list of planned criteria. Withdrawn IDs AC-M17-03 to 06 and 16 to 23 are not reused.
- `docs/design/m17-pass1-answer-review.md`: an independent review of the first list. Its points (the save risk, "held", the 10% rule, M8's "assisted") are applied.
- **Probe scripts and results:** `docs/ideas/m17-probes/` (the scripts, and the cheapest designs found for levels 1 to 8 in `designs/`; no designs for levels 9 and 10 are kept anywhere; the raw output files weren't kept because they could hold level 9 and 10 numbers). The scripts were written to run from the repo root with `tsx`; they weren't re-run from this folder, so copy them to a scratch folder and fix the import paths if they fail.

## What to do before resuming
1. **Done 2026-12-17:** the calibration strip (PR #50) and the same physics on every device (PR #51) are merged. Single file 322,731 bytes (limit 370,143), so about 47,400 bytes of headroom; the size is no longer the blocker.
2. **Check what the weather chat changed** (the earthquake and wind chat starts from `docs/ideas/earthquake-wind-planning-prompt.md`; the roadmap puts "same physics on every device" first). **The physics did change on 2026-12-17 (same physics on every device: last-digit differences only), so re-run the rung probes** (`docs/ideas/m17-probes/` pre-dates it): the budgets above are targets to ±10% and would move. Also note Marsh's stored calibration has drifted on `main`. Also re-check: the save and tile layout assumptions, and whether the earthquake gives the soil levels (4, 7, 10) something to try, which would change choice 8.
3. **Check family profiles** (nothing existed on 2026-12-17) and make the conditions key fit inside a profile wrapper.
4. Re-read the eight choices with the user; if they still want the ladder, run **pass 2**: the criteria, plus the open probes: each open rung at 2,000 steps; Last crossing's heavy truck with the mesh start (verdict only); part-count limits on every level; Force Analysis limits on the two rivers; and the code size once built.
5. Plan on the levels as they are then (River crossing and Heavy river are the M16 versions, `main` `79671da` or later).
