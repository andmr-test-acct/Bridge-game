# M17: Replay (challenges and marks): decision record and new scope

> **Scope revised by the user, 2026-12-24:** see `docs/ideas/2026-12-m17-slim.md`. Where the two differ, that file wins.

**Status (2026-12-18):** **re-scoped, not yet planned.** The parked ladder of loads (2026-12-17) is **dropped**. M17 now means **Replay: challenges and marks** on levels 1 to 10 (and, keyed by level ID, on any later pack's levels). **No criteria are approved**, and no tests or code exist. `tests/milestones.json` doesn't list M17 (leave it unlisted until criteria are approved). Planning starts from `docs/ideas/replay-planning-prompt.md`, **after M18's criteria are approved**.

The earlier ladder work stays for reference: `M17-conditions.md` (its probes) and `M17-decisions-revised.md` (its eight choices), both marked superseded. The probe scripts are in `docs/ideas/m17-probes/`.

## Why the ladder was dropped (from its own probes, `M17-conditions.md`)
- Six open rungs on five levels; levels 4, 7, 9 and 10 had nothing to try after a pass, and 8 and 9 waited for the train.
- On 8 to 20 m spans a convoy almost never changes the answer, so the convoy rungs were free ticks.
- A rung is really a new level (new vehicles, budget and calibration) and often breaks the level's lesson (River crossing needs two piers for the heavy truck; Wider gap's heavy truck needs 176 wood parts).
- It cost a new save key, a schema map, rung calibration, three slices and an estimated 4 to 7 KB of code.

## What the user decided (2026-12-18)
1. **Heavier loads become a separate "Heavy loads" pack**, planned after the real-bridges pack (M18). Longer spans, where convoys and the train matter; normal stars; optional **sequel sites** (a level-1-to-10 site with a heavier load and a "Start from your bridge" button). Prompt: `docs/ideas/heavy-loads-pack-planning-prompt.md`.
2. **M17 becomes the Replay milestone** for levels 1 to 10:
   - **At most one bonus challenge per level**, ticked when a pass meets it, under M15's 10% rule (the level's cheapest known design breaks it; meeting it costs at least 10% more, within budget). Some levels may have none.
   - **Gap to best:** shown only when you have **3 stars** and your cost is **above the level's engineer's cost**. Not shown with fewer stars, and not shown at or below that cost.
   - **Engineer's mark:** earned by matching or beating the engineer's cost.
   - **The engineer's cost is a fixed figure per level**, set once from a fresh calibration run and shipped as a small field (the `calibration` block is stripped from the build, so the game can't read it there). It does not follow later calibration drift.
   - **Load your best design** when you replay a level (in scope).
   - **One "More to try" list** on the level note and result panel, and **one save key for these extras**, kept apart from the progress save. Build both so that **earthquake and wind can be added later as more entries** (the weather milestone reuses them).
3. **Every number gets re-probed:** the physics changed on 2026-12-17 (same physics on every device), so all M17 probe figures are out of date.
4. **Challenges must be designed and probed for the six levels that have none** (First crossing, Soft ground, Cable stays, Marsh, The canyon, Last crossing). Some may end up with none.
5. **The rule for levels 9 and 10 is unchanged** (as in `docs/PLANNING-SESSION.md`).
6. **M18 (the real-bridges pack) is not changed.** A note was sent to the M18 planning chat on 2026-12-18: add no ladder, conditions, challenge or engineer's-cost fields; record each level's engineer's cost and one candidate challenge in its probe notes; define the train as ordinary vehicle data; report the size headroom it leaves; leave room for a "More to try" block after a pass.

## Challenge candidates from the 2026-12-17 probes (to re-probe)
| Level | Challenge | Extra cost then | Note |
|---|---|---|---|
| Wider gap | No member above 60% (Force Analysis, members only) | +40% | |
| Stronger stuff | No steel | +22% | chosen over "no member above 70%" (+33%): simpler to explain |
| River crossing | At most 25 parts | +17% | chosen over "No steel" (+13%), so it doesn't repeat Stronger stuff's |
| Heavy river | No piers | +10.06% | right at the line: may fall under it after the physics change |
| River crossing | No piers | +9.6% | dropped (under the line) |

## Criterion IDs
None were approved, so none carry over automatically. AC-M17-09 to 15 (the challenges) may keep their meaning, adapted to one challenge per level. AC-M17-01, 02 and 08 may be reused if their meaning stays close (01 the extras save key, 02 unlock after a pass, 08 the manual play-test). AC-M17-03 to 07 and 16 to 33 are withdrawn and not reused (07, the calibration strip, was done by PR #50).

## Edits to shared files, left for after M18's criteria are approved
These files are being edited by the M18 chat, so this branch didn't touch them. Whichever chat merges second applies these edits:
1. `docs/acceptance/README.md`, the M17 row: "M17 Replay (challenges and marks) | [M17-parked.md](M17-parked.md) | **Re-scoped 2026-12-18**: the ladder of loads is dropped (heavier loads become a separate pack after M18). Not yet planned; starts from `docs/ideas/replay-planning-prompt.md` after M18's criteria are approved."
2. `docs/PLANNING-SESSION.md`, "Start here": the next planning tasks after M18, in order: Replay (M17), then the Heavy loads pack or the earthquake and wind (the user chooses), each with its prompt in `docs/ideas/`.
3. `docs/ideas/2026-12-roadmap-review.md` §11: replace "Conditions, first slice" with "Replay (challenges and marks)", and add "Heavy loads pack (after the real-bridges pack)". Note that conditions part 2 (weather) now builds on the Replay milestone's list and save.
4. `docs/design/decisions.md`: one dated entry with decisions 1, 2 and 6 above.
5. `docs/REQUIREMENTS.md` §16: rename M17 to "Replay (challenges and marks)" and add a "Heavy loads pack" row after the real-bridges pack.
6. `docs/ideas/real-bridges-planning-prompt.md`: remove "keep the level format free to take a ladder of loads later" and "whether the pack's levels should be calibrated for conditions later (the parked M17 ladder), and which of them would carry the train". Replace with: "record each level's engineer's cost and one candidate bonus challenge in the probe notes; the Replay milestone (M17) adds them later. Define the train as ordinary vehicle data: the Heavy loads pack reuses it."
