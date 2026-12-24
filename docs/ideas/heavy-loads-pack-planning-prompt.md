# Prompt for the Heavy loads pack planning chat

> **Don't use this prompt:** dropped by the user, 2026-12-24.

Paste everything below the line into a fresh chat **once the real-bridges pack (M18) is built**, since this pack reuses its train and its pack grouping on the level select. The order against Replay (M17) and the earthquake and wind is the user's choice (`docs/ideas/2026-12-roadmap-review.md` §11). Model: Opus for criteria and physics. Written 2026-12-18.

---

You're a **planning chat** for the bridge game. Your task: plan the **Heavy loads pack**, up to approved criteria. Write no code in `src/`, and no tests yet. Work on `claude/gallant-goldberg-0pilmn`. Merge `main` into it first. Follow `docs/PLANNING-SESSION.md` ("How a milestone goes"), using the requirements-writer and design-reviewer agents. Take the next free milestone ID and confirm it with the user.

**Read first:** `docs/acceptance/M17-parked.md` (why heavier loads became a pack, 2026-12-18), and from `docs/acceptance/M17-conditions.md` only §1 (convoys) and §2 (each level × rung). Then M18's criteria file: its train, its pack grouping and how a pack unlocks.

**The user's aim:** heavier loads (the truck, the heavy truck, convoys and the train) as **levels designed for them**, not as extra rungs on levels 1 to 10. The players are the user, and adults and teenagers in the family, on a laptop and an iPad.

**Decided (2026-12-18):**
1. A separate pack, with normal stars, the lesson check (`npm run lessons`) and calibration like any other level.
2. **Longer spans**, where a convoy or a train has more than one vehicle on the bridge at once (the M17 probes found that on 8 to 20 m spans a convoy almost never changes the answer).
3. **Optional sequel sites:** a site from levels 1 to 10 with a heavier load, offering "Start from your bridge on <level>" (your best passing design there, using Replay's "load your best design" if it's built).
4. Each level also gets Replay's extras by level ID: its engineer's cost and at most one bonus challenge.

**Things you must probe:**
1. **Span and speed:** the longest span that stays fast (the static solver, calibration time, frame time on the throttled iPad canvas). Members are at most 2 m and the solver is built for about 200 joints.
2. **Convoys and the train:** on each proposed span, does the convoy or train change the answer against one vehicle? Re-check the convoy gap (3 m, `CONVOY_GAP`) and the convoy names on cards ("Two heavy trucks").
3. **Soil:** the M17 probes found no heavy-truck design on Soft ground and Marsh (soil anchors pull out). Say what a heavy load can do on soft ground, or keep it to rock.
4. **Size:** the single file's headroom after M18 and Replay; about 3.9 KB per level. If it doesn't fit, propose a fix (a more compact level format, sequel sites sharing their parent's terrain, or a new limit the user agrees).
5. **Each level's lesson** must hold in the physics.

**Decisions to put to the user (one numbered list, recommendation first):** how many levels and in what order; which are sequel sites; how the pack unlocks; the size fix if needed.

**Out of scope:** changes to levels 1 to 10, the earthquake and wind, and moving supports.

**Finish with:** approved criteria in `docs/acceptance/MNN-heavy-loads.md`, in slices of about 6 to 8, each number with its "*Probed*" note and each slice with a CI time budget. Update `docs/REQUIREMENTS.md` §16, `docs/acceptance/README.md` and `docs/PLANNING-SESSION.md`'s "Start here", and push after every decision.
