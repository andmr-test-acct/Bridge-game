# Prompt for the earthquake and wind planning chat (builds on Replay, M17)

> **Updated 2026-12-24:** the research, a playable trial and a design round come first, from `weather-research-prompt.md`. Use this prompt for the criteria afterwards.
>
> **Updated 2026-12-18:** conditions part 1 (the M17 ladder of loads) was dropped. M17 is now **Replay (challenges and marks)**, which builds the "More to try" list and the extras save that weather reuses. Heavier loads became a separate pack. See `docs/acceptance/M17-parked.md`.

Paste everything below the line into a fresh chat **once Replay's (M17) criteria are approved**, and ideally once M17 is built (planning chats share a branch, so they run one after the other; see the review's §11). Use Opus: this is physics, criteria and design choices.

This prompt was written on 2026-12-16, well before it will be used. **Step 0 makes the chat bring it up to date first.**

---

You're a **planning chat** for the bridge game. Your task: plan **conditions, part 2: the earthquake and wind** on the game's levels, up to approved criteria. Write no code in `src/`, and no tests yet. Work on `claude/gallant-goldberg-0pilmn`. Merge `main` into it first. Then follow `docs/PLANNING-SESSION.md` ("How a milestone goes"), using the requirements-writer and design-reviewer agents.

## Step 0, before anything else: revisit what's changed and update the plan

This brief was written on 2026-12-16, before several milestones it depends on were planned or built. Its details may be out of date. **Don't plan from it until you've checked it against what's on `main` now.**

1. **Read what has happened since 2026-12-16:**
   - `docs/acceptance/README.md` and `tests/milestones.json`: which milestones are done, built or in progress;
   - "Start here" in `docs/PLANNING-SESSION.md` and "Current build" in `docs/BUILD-SESSION.md`;
   - the merged PRs since then (`gh api "repos/andmr-test-acct/Bridge-game/pulls?state=closed&per_page=30"`);
   - the criteria files of these milestones: the lesson check, pier placement, Replay (M17, which replaced conditions part 1 on 2026-12-18), the real-bridges pack (M18), family features (profiles, the playground) and feel work (sound, effects), as far as each exists.
2. **Re-read the plan:** `docs/ideas/2026-12-roadmap-review.md` §10 and §11 on `main`. Read only those sections.
3. **Check each assumption below** against the code and docs as they are now: what exists, what changed, and what was decided differently. Mark each one as still true, changed (say how) or no longer relevant.
4. **Write an updated task list** for this milestone. Name what has been done elsewhere already, what's new, and what's gone. Also note anything in the rest of the roadmap (§11) that now looks out of order or out of date.
5. **Show the user** the checked assumptions and the updated task list in one short message (numbered, with recommendations first), and **wait for their agreement before pass 1**. Save it in `docs/PLANNING-SESSION.md` and push it.

## The brief (as of 2026-12-16; check it in step 0)

**The user's aim:** make the existing levels, and the new ones, worth playing again with **conditions** that unlock after a pass. Your own bridge is tried first. The Replay milestone (M17) sets up how extras appear after a pass (one "More to try" list on the level note and result panel), how your best design is loaded, and one save key for the extras, built so weather can be added as more entries. **This milestone adds the earthquake and wind as more entries in that same list and save.** The soil levels (Soft ground, Marsh, Last crossing) were left with little to try after a pass, so weather matters most there. The players are the user, and adults and teenagers in the family, on a laptop and an iPad. Younger children enjoy the spectacle in the playground. The game is private.

**Assumptions to check in step 0:**
1. **The physics hook:** both solvers accept `LoadModifier`s (`src/physics/loads/modifiers.ts`). The static solver applies them once, at time 0; the simulation applies them every substep. A modifier receives only joint positions (`ModifierNode`: id, x and y), with no masses and no members. No modifier types exist yet, and levels have no field for them.
2. **Same physics on every device:** the vehicle physics used `Math.sin`, `Math.cos` and `Math.atan2` (`src/physics/dynamic/vehicles.ts`). Browsers may compute these slightly differently, so a laptop (Chrome) and an iPad (Safari) could disagree. §11 planned a fix (vector maths, or the game's own trig, plus a check in WebKit) **before** the earthquake. **Done 2026-12-17 (PR #51):** check it still holds.
3. **Replay (M17)** has decided how extras appear and unlock, and how they're saved (and whether profiles exist yet). Follow those decisions, not reopen them. Check whether its save leaves room for weather entries, as planned.
4. **The lesson check** gives a `npm run lessons` report and thresholds. Every condition must change the answer: the level's normal cheapest design fails, or costs clearly more, under it.
5. **Size:** the single file had about 47 KB left on 2026-12-17 after the calibration strip (limit 370,143 bytes then; 410,000 since 2026-12-23). The real-bridges pack (M18), Replay (M17) and the Heavy loads pack may have used it or changed the limit.
6. **The scenery cache (M14d):** the background is cached and rebuilt only when needed. Shaking the ground by redrawing the scenery every frame would defeat the cache. Shake through the camera or by offsetting layers.
7. **Levels 9 and 10:** the user was keeping them fresh. Check whether they've been played since. If not, their conditions unlock only after a pass, and nothing shows the user their solutions.
8. **The Tacoma Narrows card:** the real-bridges pack was to include it, as a home for wind. Check whether it exists.

**The earthquake (the plan; probe all of it):**
- **The physics:** shaking the anchors together is the same as pushing every joint with a force equal to its mass × the ground's acceleration, in the opposite direction. This fits the hook once modifiers receive joint masses. The motion is mostly side to side, with a small up-and-down part, and it's **seeded**, so every play is the same. Use deterministic maths (no engine trig, or the fix from assumption 2).
- **Force Analysis:** real design codes check earthquakes with an "equivalent static" sideways force (a fraction of the weight), applied in both directions. Show that, so you can see which members the shaking will load.
- **Decisions:** whether a vehicle is on the bridge during the shaking; the strength tiers (for example tremor, quake, big quake); how soil anchors behave; whether the shaking is shown by moving the scenery or the camera (with reduced motion respected).
- **New explanation cards:** for example "the shaking pulled anchor A1 out" or "the sideways sway buckled this member".

**Wind (the plan; probe all of it):**
- **A realism catch:** real wind mostly pushes a bridge **sideways, across the river**, which a 2D side view can't show. The effects you can show in this view are **uplift and buffeting** (gusts lifting and dropping the deck, as at Tacoma Narrows) and **drag on tall towers and cables**. Plan wind as those, not as a push along the road.
- **The physics:** a steady part plus **seeded gusts**. Uplift acts on the deck in proportion to its length, and drag on members in proportion to their exposed height. That needs modifiers to receive members, or each joint's share of them.
- **Force Analysis:** the steady part, plus the strongest gust as a worst case.
- **What you see:** a wind sock and arrows, trees and grass swaying in the M14 scenery, and rain for the hurricane tier. Check frame times on the throttled iPad canvas, as in M14d.
- **Tiers:** windy, storm and hurricane. The hurricane tier perhaps only on levels where it matters.

**Things to check for both:**
- **Each tier must change the answer** (the lesson check report, extended to these conditions if needed).
- **Calibration cost** per condition in CI. Propose how few tiers keep it affordable.
- **Size:** keep condition data small; don't store calibration designs in the bundle.
- **Saves:** follow Replay's (M17) extras format.
- **Determinism:** run the reference designs under each condition in both Chromium and WebKit, and compare.

**Out of scope:** snow, floods and moving supports (later); changes to how extras appear or are saved (Replay, M17, decided those); and new levels.

**Finish with:** approved criteria in `docs/acceptance/MNN-earthquake-wind.md` (take the next free milestone ID, and confirm it with the user). Split them into slices of about 6 to 8 criteria. A sensible split: same physics on every device (if it's still needed), then the hook change and the earthquake, then wind. Give each number its "*Probed*" note and each slice a CI time budget. Update `docs/REQUIREMENTS.md` §16 (including §10, Environmental loads), `docs/acceptance/README.md` and `docs/PLANNING-SESSION.md`'s "Start here", and push after every decision.
