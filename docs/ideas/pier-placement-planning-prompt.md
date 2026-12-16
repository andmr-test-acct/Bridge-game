# Prompt for the pier placement planning chat

Paste everything below the line into a fresh chat. Model: Sonnet at medium effort for the chat (the project's rule, `docs/PLANNING-SESSION.md`, "Model and effort for each task"); the requirements-writer runs on Opus at high effort by itself. For the design check, run the design-reviewer on Opus (the Agent tool's model override): pier placement is a new mechanic you touch.

---

You're a **planning chat** for the bridge game. Your task: plan the **pier placement** milestone, up to approved criteria. Write no code in `src/`, and no tests until the criteria are approved (then the test-writer, as "How a milestone goes" says). Follow `docs/PLANNING-SESSION.md` ("How a milestone goes": pass 1, the design check, the user's answers, pass 2), using the requirements-writer and design-reviewer agents. Work on `claude/gallant-goldberg-0pilmn`. Merge `main` into it first: `main` has moved (M15 and the post-M14 plan; see "Start here" in `docs/PLANNING-SESSION.md`).

**Why (the user's aim, 2026-12-12 to 16):** add realism that changes decisions. In real bridges, a longer span costs more **per metre** (it needs more depth and material to carry its own weight), and a pier costs more **the deeper the water** and the softer the riverbed. So the cheapest number of piers, and where they go, depends on the river. The game should make you weigh that. Background: `docs/ideas/2026-12-roadmap-review.md` §5 and §9 on `main` (read only those sections). The game is private for now, played by the user, adults and teenagers in the family on a laptop and an iPad. Younger children only play in the sandbox.

**How piers work today (read the code, not just this):** a level has `pierSlots` (`id`, `x`, `y` for the top, `bottomY` for the riverbed, and a fixed `cost`). A design lists the slots it bought (`design.piers`). A bought pier is a rock pin at its top (`anchorsWithPiers` and `pierCost` in `src/core/level.ts`). You buy one by tapping its outline (AC-M6-04), joints attach at its top (M13), and you sell it with Select and Delete (AC-M9-24). The optimiser has `--pier with|without|free` and stores `pier-with` and `pier-without` runs (AC-M11-07 and 14). Two river levels use one slot each: River crossing (5) and Heavy river (8).

**The problem to fix (stored results; re-probe them):** on River crossing, not buying the pier costs 32% more ($6,809 against $5,142, with the pier at $1,500), so the pier always wins. On Heavy river, the pier is worth nothing ($9,373 without it against $9,419 with it). This milestone redesigns both levels.

**It builds on M15, the lesson check (done, merged 2026-12-16, PR #41; read `docs/acceptance/M15-lessons.md`).** Use its `npm run lessons` report and its thresholds: ignoring a lesson costs at least 10% more (or leaves no design at all), and a real choice keeps its options within **15%** of each other. Human-found designs live in `tests/fixtures/known-designs/<level-id>.json` and seed calibration (`fromKnown`). The report shows River crossing **failing** (32% apart) and Heavy river passing only because it's 0% apart (the pier is worth nothing): this milestone fixes both properly. Re-probe on `main` before writing numbers. There's no merge to wait for: the test-writer and build can follow as soon as the criteria are approved.

**Probes for pass 1 (before any numbers go into criteria):**
1. **The cost curve:** the best cost against span for this game's materials and vehicles (for example 8, 10, 12, 16 and 20 m, with a truck and a heavy truck). Use the optimiser on test levels (`--level-file`). This gives the "longer spans cost more per metre" curve that pier prices have to be set against.
2. **A pier price rule:** for example a base price plus a price per metre of water depth, plus extra for a soft bed. Find values where 0, 1 and 2 piers all come within the threshold on a sensible riverbed profile, and where the best spot depends on the profile.
3. **Optimiser time** when it also chooses the piers (`--pier free` across several slots, choosing up to two). Is calibration still affordable in CI?

**Decisions to put to the user (in one numbered list, recommendation first; add any others you find):**
- **How you place a pier:** choose from several fixed slots along the riverbed, each priced by its depth (close to today's schema and saves), or drag it anywhere along the bed on the grid (more freedom; it changes the design format, saves, and anchors that are fixed today).
- **How many piers:** at most one, or up to two.
- **A ship channel:** a stretch where no pier and no part of the bridge may go below a clearance line. Now, or later with the real-bridges pack?
- **Riverbed types:** rock and silt, or depth only?
- **What you see:** the price while choosing or dragging, the depth shown on the pier, and how it works by touch on the iPad (needs the design check).
- **The two river levels:** redesign them in place (keeping slot and anchor IDs where possible, so saved designs still load, AC-M6-15), or add new river levels and retune the old ones lightly. Should either become a "three spots, choose wisely" level?
- **Hints, "Why this works" and the M9 cards** for the new choice (for example a card when a pier is in very deep water).

**Out of scope:** levels 9 and 10 (the user is keeping them fresh: change nothing, and don't show their solutions); the real-bridges pack (it comes next and may reuse this); foundations on soft ground; and feel, sound and family features (other chats).

**Finish with:** approved criteria in `docs/acceptance/MNN-pier-placement.md` (the next free milestone ID is probably **M16**, since M15 was the lesson check; check `tests/milestones.json`, the README and open PRs, and confirm it with the user), split into slices of about 6 to 8 criteria, each number with its "*Probed*" note and a CI time budget. Add backlog and status rows in `docs/REQUIREMENTS.md` §16 and `docs/acceptance/README.md`. Update `docs/PLANNING-SESSION.md`'s "Start here" with what's decided, what comes next (the tests, then the build), and when the new loads planning chat can start. Push after every decision.
