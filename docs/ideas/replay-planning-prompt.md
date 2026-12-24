# Prompt for the Replay (M17) planning chat

> **Don't use this prompt:** out of date since 2026-12-24: the scope is now `docs/ideas/2026-12-m17-slim.md`.

Paste everything below the line into a fresh chat **once M18's (the real-bridges pack) criteria are approved**: planning chats share one branch, so they run one after the other. Model: Opus for the criteria and the engineer's-cost and challenge probes (`docs/PLANNING-SESSION.md`, "Model and effort for each task"). Written 2026-12-18.

---

You're a **planning chat** for the bridge game. Your task: plan **M17, Replay (challenges and marks)**, up to approved criteria. Write no code in `src/`, and no tests yet. Work on `claude/gallant-goldberg-0pilmn`. Merge `main` into it first. Follow `docs/PLANNING-SESSION.md` ("How a milestone goes": pass 1, the design check, the user's answers, pass 2), using the requirements-writer and design-reviewer agents.

**Read first:** `docs/acceptance/M17-parked.md` (the decisions of 2026-12-18 and the new scope; all of it). For the old probes, read only §5 (saves) and §8 (challenges) of `docs/acceptance/M17-conditions.md`; the ladder itself is dropped. Check what M18 recorded in its probe notes: each of its levels' engineer's cost and one candidate challenge. If the shared-file edits listed at the end of `M17-parked.md` haven't been applied yet, apply them first and push.

**The user's aim:** levels 1 to 10 worth playing again after a pass, with no new physics and no new levels. The players are the user, and adults and teenagers in the family, on a laptop and an iPad. The game is private.

**Decided (don't reopen):**
1. **At most one bonus challenge per level**, ticked when a pass meets it, under M15's 10% rule. Some levels may have none.
2. **Gap to best:** shown only with **3 stars** and a cost **above** the level's engineer's cost.
3. **Engineer's mark:** for matching or beating the engineer's cost. The engineer's cost is a **fixed figure per level**, set once from a fresh calibration run (record the seed and steps) and shipped as a small field, since `calibration` is stripped from the build.
4. **Load your best design** when you replay a level.
5. **One "More to try" list** (level note and result panel) and **one save key for the extras**, apart from `bridge-game.progress` (an older copy of the game sets aside a changed progress save and loses every star). Design both so the **earthquake and wind** can be added later as more entries, and so any pack's levels (M18, the Heavy loads pack) work by level ID.
6. The rule for levels 9 and 10 is unchanged.

**Things you must probe (`npm run probe`; quote what it prints):**
1. **Re-probe everything:** the physics changed on 2026-12-17, so every M17 figure is out of date.
2. **The engineer's cost for each level:** a fresh calibration run; say how it compares with the stored best, and check Marsh, whose stored calibration had drifted ($5,178 against the recorded $5,739). Check the mark is reachable by hand: is the gap from ★★★ to the engineer's cost sensible on each level?
3. **Challenges:** re-probe the four candidates in `M17-parked.md` (Heavy river's "No piers" was right at the 10% line). Design and probe one for each of First crossing, Soft ground, Cable stays, Marsh, The canyon and Last crossing (part counts, members-only stress limits, material limits). Record "none found" where none passes.
4. **Size:** the single file's headroom after M18; the extras' code (estimated 3 to 5 KB) and about 20 bytes per level of data.
5. **Saves:** the extras key's shape (challenge ticks, engineer's mark, best design per level, room for weather entries), how it behaves with a newer or corrupt value, and that it fits inside a future family-profiles wrapper.
6. **Screens:** where the "More to try" list, the gap line and the mark sit on the level note, result panel and tile, at 1024 × 768 and on the laptop, alongside M18's bridge cards. Ask the design-reviewer.

**Decisions to put to the user (one numbered list, recommendation first; add any you find):** the challenge per level; how the gap and the mark are worded and shown; whether a challenge tick needs a pass of your own (M8's "assisted"); what "load your best design" opens (your cheapest pass, else your last); the CI time budget.

**Out of scope:** heavier loads (the Heavy loads pack), the earthquake and wind (their own milestone), new levels, and changes to the progress save.

**Finish with:** approved criteria in `docs/acceptance/M17-replay.md`, in slices of about 6 to 8 criteria (a sensible split: engineer's costs, the extras save and "load your best design" as logic; then the screens; then the challenges). Follow the criterion-ID rules in `M17-parked.md`. Give each number its "*Probed*" note and each slice a CI time budget. Add M17 to `tests/milestones.json` once approved. Update `docs/REQUIREMENTS.md` §16, `docs/acceptance/README.md` and `docs/PLANNING-SESSION.md`'s "Start here", and push after every decision.
