# M17 conditions, part 1: the decisions list (revised 2026-12-17, the ladder)

> **Superseded 2026-12-18.** The ladder of loads is dropped: heavier loads become a separate pack after M18, and M17 is re-scoped as Replay (challenges and marks). See [M17-parked.md](M17-parked.md). This file is kept for its probes only; every figure pre-dates the 2026-12-17 physics change and must be re-probed.

Replaces the five-choice list of earlier on 2026-12-17, after your new direction: one ladder of loads, pass or fail, no stars, a budget per rung, greyed where the ground can't take it. The probes behind each point are in `M17-conditions.md`. **Nothing here is approved.** Answer by number; "default" means the recommendation goes into pass 2 unless you object.

## Part A: eight choices that need you

1. **Convoys.** **Recommended: (a) leave the three convoy rungs out of levels 1 to 10,** so the ladder is car, truck, heavy truck (and the train later). Keep their IDs in the rung table for longer spans later. *Why:* on these 8 to 20 m spans the bridge that carries one vehicle also carries two of it (it fails only on Cable stays), so a convoy rung would be a free tick. Bumper to bumper (2.25 m) changes the answer on 2 rungs by 1 to 4 points: too fragile. (b) Keep convoys, bumper to bumper. (c) Keep them as today (3 m), as free ticks.
2. **Which rungs a level shows.** **Recommended: (a) only rungs heavier than the level's own load that its solution can't carry.** Lighter rungs and rungs the solution already carries are hidden (on First crossing that hides the truck: the solution carries it at 67%). So every rung shown changes the answer. (b) Show every heavier rung, free ones too.
3. **A rung's budget.** **Recommended: (a) the same rule as a level's budget:** the cheapest design found × the level's factor (1.5 down to 1.3), rounded up to $50, never below the level's own budget, so your passing bridge always fits. Gives $3,600, $5,250, $8,150, $9,800, $12,950 and $16,800 on the six open rungs. (b) Tighter: the ★★ line (13 to 15% lower). *Why (a):* the optimiser overstates dear rungs (River crossing $11,540, then $9,175 with a longer search), and a pass-or-fail rung shouldn't be stricter than the level itself.
4. **Rungs that need an absurd bridge.** **Recommended: (a) grey a rung if no design is found within 2.5× the level's cheapest cost.** Today that greys only Wider gap's heavy truck ($11,181, 176 wood parts, 4×), with "Too heavy for wood alone". (b) Offer it with a $16,550 budget.
5. **The save.** **Recommended: (a) a separate key, `bridge-game.conditions`,** with its own version. The progress save is left exactly as it is. Per rung: passed, your best passing design and your last design (about 36 KB at most). (b) Progress save version 2. *Why (a):* an older copy of the game moves a version-2 progress save aside and starts fresh, losing every star.
6. **Does any score survive?** **Recommended: (a) no.** No stepping search in the game. The tile shows one icon per open rung, filled when passed. The probe keeps `--heavier` for planning. (b) Also a "heaviest rung passed" badge per level.
7. **Challenges.** **Recommended: (a) a separate slice (M17c), shown in the same "More to try" list as the ladder,** and still under M15's 10% rule (rungs don't need it: decision 2 is their rule). River crossing's "No piers" (+9.6%) stays dropped. (b) Merge challenges into the ladder as extra rungs.
8. **Levels with nothing to try.** After a pass, levels 4, 7, 9 and 10 have no open rung and no challenge (4, 7 and 10 have only greyed rungs; 8 and 9 wait for the train). **Recommended: (a) accept it for part 1**, and look for a challenge on each in pass 2's part-count probes. Earthquakes and wind (part 2) are what make the soil levels come alive. (b) Hold M17 until each level has something.

## Part B: where every earlier decision stands

**From this morning's five-choice list:**

| # | Was | Now |
|---|---|---|
| 1 | Save: separate key or version 2 | **Unchanged, still needs you:** now choice 5 |
| 2 | What "held" means; 5% steps, 1% refinement, cap | **Dropped:** no stepping score |
| 3 | Scale the vehicles or add a convoy | **Replaced** by your ladder of real vehicles; convoys are choice 1 |
| 4 | Star lines on the score for six levels | **Dropped:** no stars on rungs; what's left is choice 8 |
| 5 | The 10% rule for heavier loads and challenges | **Replaced:** rungs by choices 2 and 4; challenges keep 10% (choice 7) |

**From the original nineteen (2026-12-16):**

| # | Was | Now |
|---|---|---|
| 1 | Unlock on any pass; buttons on the result panel; a line on the tile | **Default, adapted:** the ladder unlocks on any pass, own or assisted; entry from the level note and "Try a heavier load" on the result panel |
| 2 | Heavier variants on levels 2, 3, 5, 8 | **Replaced:** open rungs on levels 1, 2, 3 (two), 5 and 6 |
| 3, 10, 13 | "Held", "matters", when a challenge counts | **Dropped or replaced** (above) |
| 4 | Where the score lives | **Dropped** (no score) |
| 5 | At most 3 challenges per level, ticked | **Default** (M17c) |
| 6 | Condition results count towards nothing | **Default** |
| 7 | Hints | **Default:** challenges as usual, but an assisted pass doesn't tick; rungs have no hints (one line says why) |
| 8 | Leave `calibration` out of the single file | **Default, now a prerequisite:** 131 bytes are left; it frees 56 KB |
| 9 | Slices | **Replaced:** M17a rungs, saves and size (logic); M17b the ladder on screen; M17c challenges |
| 11 | Names for a scaled vehicle | **Dropped:** rungs use the vehicle's own name and weight, "Truck (3.6 t)" |
| 12 | Which design opens | **Default:** your best passing design of the level (else your last); after that, your last on that rung |
| 14 | Stress challenge from Force Analysis, members only | **Default** |
| 15 | Save version 2 | **Replaced** by choice 5 |
| 16 | Only your own designs set a personal best | **Not needed:** the solution fails every rung shown (choice 2), so every rung pass is your own |
| 17 to 19 | Tile row, banner and Test pulse, words | **Default, adapted** to the ladder; re-checked by the design-reviewer |

**Also by default, not put to you:**
- The convoy gap stays 3 m (Last crossing uses it).
- A rung is the level with its vehicles and budget replaced and no stars, so Force Analysis and the cards name the right vehicle. No new card or wording.
- Calibration: normal CI re-runs each stored rung design (seconds). `calibrate-check` re-optimises rungs only when asked (about 4 minutes), so a normal PR costs no extra Actions minutes.
- Cable stays' heavy-truck rung is recalibrated when Cable stays is redesigned.
- Results are per device, as before (Chrome and Safari can differ at a bridge's limit).
- Levels 9 and 10: the ladder appears only after a pass; reasons there are generic ("Too heavy for this level."); no designs in any file.

**Design check of the ladder (2026-12-17, `docs/design/m17-pass1-check.md`, with a mock-up at laptop and iPad sizes): all defaults.**
- Tile: one icon per open rung (outlined, filled with a tick when passed, with aria text); greyed rungs are not shown on the tile; levels with nothing to try show nothing (one line on the result panel: "Nothing heavier to try here yet."). Truck and heavy truck icons get a letter or a longer body.
- Result panel: a "Heavier load" block under the old buttons (Next level and Retry stay put); each row has the name and weight, the budget, the state and a 44 px Try button; capped at two open rows and one muted greyed line ("Too heavy for ..."); the heading is "More to try" only when challenges exist too.
- Banner: grape, "Back to the normal level" (44 px), Test pulses, no auto-run; the level name is dropped from it.
- Your own bridge over a rung's budget: the cost turns red and the result is "Not yet: over budget". After a pass, the next open rung is offered first.
- Levels 9 and 10: the same code path; before a pass they look like any other tile; after a pass only icons and "Too heavy for this level."; no screenshots of them in `docs/`.
- Needs the play-test: the truck and heavy truck icons on a real iPad, and whether the panel's buttons wrap at touch size.

**Pass 2 also probes:** each open rung at 2,000 steps (the budgets are targets to ±10% until then); Last crossing's heavy truck with the mesh start (verdict only); part-count limits on every level; Force Analysis limits on the two rivers; the ladder's code size in the build.
