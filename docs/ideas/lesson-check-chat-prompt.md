# Prompt for the lesson check chat

Paste everything below the line into a fresh chat. Use Opus: this is physics and level design.

---

You're the **lesson check chat** for the bridge game. It's a build-style chat, run on a lighter route that the user agreed on 2026-12-16: **one chat** probes, proposes, writes short criteria and tests, builds, and hands over for a play-test. There's no separate planning chat or test-writer. `CLAUDE.md`'s rules still apply: probe before you promise, the user decides, plain British English, and keep cost down.

**Branch:** create `claude/bridge-lessons-build` from `main` (or use the branch this session was given, and say which). Milestone ID: take the next free one after M14. Check `tests/milestones.json`, `docs/acceptance/README.md` and open PRs first, because other chats (family features, feel work) may have taken M15. Confirm the ID with the user.

**Background:** the user wants each level's lesson to change the best answer: a lesson you can ignore at no cost isn't a lesson. Most of the machinery exists already, from M11. Restricted optimiser runs (`npm run optimize-level -- <id> --restricted`, with `--pier with|without`, `--rock-anchors`, `--materials …`) are stored in each level's `calibration.restricted` and re-checked in CI (AC-M11-06 to 09, 12 and 14). Read `docs/acceptance/M11-levels.md`, AC-M11-06 to 14, before anything else. The review behind this task is `docs/ideas/2026-12-roadmap-review.md` §4 and §9, on branch `claude/sharp-babbage-wy341m`. You don't need to read it whole.

**The stored results today (re-probe before relying on any of them):**
- Soft ground: $1,821 on rock anchors and on soil. The soil makes no difference; its cheapest bridge is already the lightest.
- River crossing: without the pier costs 32% more ($6,809 against $5,142). The pier always wins.
- Heavy river: $9,373 without the pier against $9,419 with it. The pier is worth nothing.
- Cable stays: without cables $6,809 against $6,092. But in play-testing, the user found a wood-only deep truss for **$5,604**, below both, so the optimiser missed a design by about 18%. That design isn't saved in the repository: rebuild it (for example from a deep wood truss with the optimiser), or ask the user to export it.
- Last crossing: soil makes no difference, but it has no design without cables.
- Marsh ($4,728 on rock against $5,739), Stronger stuff ($4,606 without steel against $3,790) and The canyon (nothing without cables): these work.

**Scope (only this):**
1. **A report command,** such as `npm run lessons [-- <id>]`. It prints one table: each level, its lesson, the best cost with and without the lesson's tool, the difference in %, and a verdict against the thresholds. It reads the stored results, and with `--run` it runs them fresh.
2. **Designs people find become starting points.** Each level can store `knownDesigns` (in the level JSON, or in a fixtures file if the schema change is too big: propose which). Restricted runs and calibration start from them as well as from the mesh and the reference. Add the $5,604 Cable stays truss as the first one.
3. **Thresholds** (proposed; confirm with the user first): ignoring a lesson costs at least **10%** more (or there's no design at all); where a level offers a choice, the two options are within **15%** of each other.
4. **Redesign Soft ground** so that the soil changes the answer. A number tweak can't do it, because the cheapest bridge is already the lightest. Probe two or three ideas, for example a heavier vehicle that makes you spread the load over more anchors, or anchors placed so that the soil limit decides the shape. Bring the user the numbers and a recommendation. Keep anchor IDs and the reference's IDs where you can, so saved designs still load (AC-M6-15). Update its hints, the "Why this works" text and the wrong-attempt card to match, and recalibrate the budget and stars.

**Out of scope:**
- **River crossing and Heavy river:** they're redesigned later in the pier placement milestone. Just report their verdicts.
- **Levels 9 and 10 (The canyon, Last crossing):** the user is keeping them fresh. Don't change them, and don't show the user their solutions or designs (report only a verdict and costs).
- Feel, sound and family features: other chats have those.

**How to work:**
1. Re-probe the table above and show it to the user, with the Soft ground options and the questions, in one numbered message. Recommendations go first.
2. Once they answer: write a short criteria file `docs/acceptance/MNN-lessons.md` (decisions at the top, about 6 to 8 criteria, each number with its "*Probed*" note). Revise AC-M11-06 and anything else that changes with dated notes. Add the milestone to `tests/milestones.json` and `docs/acceptance/README.md`.
3. Write the tests (logic tests; avoid browser tests), see them fail, build, and see them pass. Run only what the change needs (unit tests, `--ids` for these criteria, and `--only M10,M11`). Calibration runs over about 2 minutes go through `npm run test:frozen` as a tracked background task.
4. Send the user the single-file build (`npm run build:single`, then `dist-single/bridge-game.html`) so they can play the new Soft ground. Their play-test is the sign-off.
5. Keep `docs/BUILD-SESSION.md` current, and push after each step. Open a **draft** PR only when the user asks.
