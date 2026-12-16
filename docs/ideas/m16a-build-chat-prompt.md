# Prompt for the M16a build chat

Paste everything below the line into a fresh chat. Model: **Opus for the whole slice** (the user's choice, 2026-12-16): most of M16a is the optimiser's `choose` search, calibration and level redesign, which `docs/BUILD-SESSION.md` rule 7 says need Opus. A chat can't switch its own model, so start it on Opus.

---

You're the **M16a build chat** for the bridge game: **pier placement, slice a** (AC-M16-01 to 08). The criteria and the failing tests are approved and merged on `main` (planning PR #46, `main` `17c7d97`). Follow `docs/BUILD-SESSION.md` ("Rules for a build session"); `CLAUDE.md` already applies (probe before you promise, plain British English, keep cost down, the user decides).

**Branch:** create `claude/bridge-m16a-build` from the latest `main` (or use the branch this session was given, and say which). If the criteria or tests aren't on `main`, stop and say so.

**What M16a is:** piers priced by water depth (`pierPrice`: $1,400 plus $500 per metre of water, rounded to $50), a new optional `riverbed` line on a level (the single source for the bed), the optimiser choosing the piers itself (`piers` and `pier: 'choose'`, with mirror-image starts), new restricted runs and lesson rows, and the two rivers redesigned: River crossing with 3 slots, Heavy river with 5 (P1 stays in the middle so saved designs still load). What you see and touch (tags, the bed drawn, tap areas, the compare line, hint 3) is **M16b**, a later slice: don't build it.

**Read first, in this order:** `docs/BUILD-SESSION.md`; `docs/TESTING.md` (process, gating, §7 cost rules); `docs/acceptance/M16-pier-placement.md` (whole: decisions, Probes, Conventions, AC-M16-01 to 08, "Changes to earlier criteria", Fixtures); `tests/acceptance/m16/` and `tests/support/m16-*.ts`; `tests/m16-updates/README.md`; `docs/acceptance/M15-lessons.md` (the lesson check you extend). Then read only the code you touch: `src/core/level.ts`, `level-schema.ts`, `ground.ts` (`floorOf`), `src/validation/optimiser.ts`, `restricted.ts`, `lessons.ts`, `tools/optimize-level.ts`, `tools/lessons.ts`, `tools/validate-levels.ts`, `src/ui/toolbar.ts` (`levelNoteText`).

**How to work:**
1. List M16 in `tests/milestones.json` as `in-progress`, with `built` empty, and run the M16a tests on `main`: 67 of 80 fail for missing code, 13 pass (fixture or "unchanged" checks). Anything else failing comes back to the user.
2. Before each criterion, grep `tests/` for the helpers, ids and level data it changes, and list the earlier tests it may break. Swap in the replacement copies from `tests/m16-updates/` as its README says (`swap.ts`), as each piece lands, so the old tests don't break. Five copies (`m14/effects-breaks`, `effects-ground`, `effects-rules`, `scenery-crossings`, `structure-run`) weren't in the criteria's change list: Heavy river's old wrong attempt is hard-coded there, so they play the old recipe on the frozen level from `tests/fixtures/m16/before/`.
3. Build in this order, tests first and passing before moving on: AC-M16-01 (price rule, `loadLevel` fills each slot's `cost` and `bottomY`) and 02 (`riverbed`, schema errors word for word, `floorOf`); then 03 (optimiser) and 04 (runs, lessons, `calibrate-check`); then 05 and 06 (the two rivers: calibrate them with `npm run optimize-level -- <id> --write --restricted`, as the criteria say); then 07 and 08 (saved designs, the words, the wrong attempts). Add each criterion to `built` as it passes.
4. Update the criteria file in the same commit as any code change that a criterion states (BUILD-SESSION rule 4), with a dated note and the probe you ran. List every doc you changed before saying it's ready.

**Things already found (verify before relying on them):**
- The optimiser never chose piers before: `free` only kept the start's. `choose` tries every set of up to 2 slots whose prices fit the budget. The optimiser isn't symmetric (mirror-image sets differ by about 7%; Heavy river's P4 alone finds nothing, even from the mirror start), hence the mirror start. The budget changes the optimiser's result by 25 to 30%, so probe at each level's real budget.
- Odd spans break the optimiser's templates, so slots are on even x.
- Heavy river's hint 2 must be at most 240 characters (the criteria text was trimmed and dated). The ★★ line leaves Heavy river's old saved reference only about 3.7% of room ($9,819 against $10,190): the test asserts ★★ strictly; if your calibration moves that line, stop and bring the numbers to the user.
- Calibration numbers are tested within windows (5% for budget and stars, 10% for stored costs), not exactly. A full `choose` run is about 1.5 minutes of CPU on River crossing and about 6 on Heavy river: run those through `npm run test:frozen -- <script>` as a tracked background task, never `nohup`.
- The data-only simulation can't see new floors: re-run the logic tests in `m14` (`scenery-*`, `contrast-framed`, `looks`) once `floorOf` changes. If a picture baseline needs re-recording, check the criteria for which slice owns it; if it isn't clear, ask.
- `calibrate-check` grows by about 3 minutes, on its own CI job: it re-runs only the stored pier sets.

**Out of scope:** M16b (AC-M16-09 to 15); levels 9 and 10 (don't change them, don't show their designs; the `npm run lessons` rows for them stay as M15 left them); the real-bridges pack; a ship channel and riverbed types; feel, sound and family features.

**Before saying it's ready:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run trace`, `npm run test:acceptance -- --ids AC-M16-01,…` (the slice) and `--only M10,M11,M13,M14,M15` as the scope check in TESTING.md §7 says; not a full local `test:all`. Give the five-line test cost note. Send the user the single-file build (`npm run build:single`, then `dist-single/bridge-game.html`): they can play both rivers (each slot's ghost already shows its own price; the bed and the two-line tags come in M16b), and their play-test is the sign-off for M16a.

**Handoff and git:** keep the "Current build" section of `docs/BUILD-SESSION.md` current and push after each step (a decision, a criterion built, a stop). Open a **draft** PR only when the user asks; mark it ready once; check `behind_by` is 0 before merging. When M16a is built and signed off, tell the user so the planning chat can write M16b's browser tests against the real code.
