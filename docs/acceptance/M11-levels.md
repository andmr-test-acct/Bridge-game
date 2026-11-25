# M11: Levels 1–10 and Balancing, Acceptance Criteria

**Status:** Draft, awaiting approval
**Goal:** 10 finished levels that match §7.3. Every one is proven solvable, has its budget set from a tested design, comes with hints and explanations, and teaches what it's meant to teach.

## Content
- **AC-M11-01** `[Logic]` (§7.3). There are exactly 10 levels in the `main` pack. Each one's terrain, allowed materials and vehicle(s) match its row in the table in §7.3.
- **AC-M11-02** `[Logic]` (§6). Steel isn't available before level 3, and cable isn't available before level 6. From those levels onwards, each material stays available in every later level.
- **AC-M11-03** `[Logic]` (§7.2). The weight of the vehicles never goes down from one level to the next. Levels 1–3 use the car, levels 4–7 the truck, and levels 8–10 the heavy truck or the convoy.
- **AC-M11-04** `[Logic]` (§8, §9.2). Every level has:
  - its four hints (*revised 2026-11-22 for M8's scheme*, replacing "2–3 hints"):
    - two texts, "Getting started" and "The core idea";
    - hint 3 as the first third of the span, or a `hints.partial` override where the third doesn't make sense, listing fewer than half the reference's members (AC-M8-10);
    - hint 4 is the reference itself;
  - at least one reference solution;
  - an authored "Why this works" text;
  - `difficulty` and `tags`.
- **AC-M11-05** `[Logic]` (§12). `validate-levels` passes for all 10 levels, and the budgets and star thresholds for every level come from a calibration.

## Teaching intent
These are automated checks that each level actually puts the intended pressure on the player's design.
- **AC-M11-06** `[Logic]` (§7.1). **Levels 4 and 7, soft soil.** If every anchor is turned into a rock anchor, the optimiser finds a design that is at least 10% cheaper. This shows that the soil's limited grip is what shapes the design.
- **AC-M11-07** `[Logic]` (§7.1). **Levels 5 and 8, river.** A design checked to pass exists both *with* the pier and *without* it, and both come in under the level's budget. That makes building the pier a real trade-off rather than an obvious choice.
- **AC-M11-08** `[Logic]` (§7.1). **Levels 9 and 10, canyon.** The optimiser, when it isn't allowed to use cables, finds no design within the budget before its time limit runs out. This shows that cables, an arch or a suspension design are needed.
- **AC-M11-09** `[Logic]` (§7.3). **Level 6, cables.** The cheapest design that has been checked uses at least one cable that ends up carrying more than 30% of its capacity.

## Player experience
- **AC-M11-10** `[Browser]` (TESTING §5). **WF-11, the full campaign.** Starting with a fresh player profile, each level is passed in turn by loading its reference solution through the UI. All 10 levels unlock in order, and there are no errors in the console. *Revised 2026-11-22 for M8:* the solution is loaded with hint 4's **Load into editor**, after revealing hints 1 to 4 and accepting the confirmation. Every pass is therefore assisted, and each tile shows semi-solid stars.
- **AC-M11-11** `[Manual]` (§7.3). You play all 10 levels yourself. Each can be solved without seeing the solution (hints 3 and 4; *revised 2026-11-22*, since there's no longer a Show Solution button). Getting ★★★ takes real effort, and the difficulty feels like it rises steadily. Any notes from these play sessions are recorded in `docs/playtest-notes.md`.

## Implementation tests expected
- **Unit:** any helper code written for authoring the levels.
- **Integration:** the restricted optimiser runs behind AC-M11-06, AC-M11-07 and AC-M11-08, using the real levels.
- **E2E:**
  - **WF-11**, the full campaign;
  - **WF-04** (first-time player), re-run on the real level 1;
  - **WF-09** (pier trade-off), re-run on the real level 5.

## Manual sign-off
- [ ] AC-M11-11 play-test done.
- [ ] Each level's two hint texts and "Why this works" text read well, and its hint 3 (the first third of the span, or its override) shows a useful part of the solution without giving it all away.
- [ ] The difficulty progression feels right.
