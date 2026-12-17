# Prompt for the calibration-strip build chat

Paste everything below the line into a fresh chat. Model: **Sonnet at medium effort** (a small build task: a Vite plugin, one unit test and one built-file check). If a failure survives two attempts, stop, say what you tried, and ask the user to switch to Opus with `/model` (a chat can't switch its own model).

---

You're a **build chat** for the bridge game. Your task: **strip each level's `calibration` block from the shipped builds** (the production site and the single file). No milestone: this is a small task. Follow `docs/BUILD-SESSION.md` ("Rules for a build session"); `CLAUDE.md` already applies (probe before you promise, plain British English, keep cost down, the user decides). The task spec is `docs/ideas/strip-calibration-build-task.md`: read it first.

**Why:** after M16b the single file is **370,012 bytes against the limit of 370,143 (AC-M14-27): 131 bytes left**. Each bundled level carries a `calibration` block (the optimiser's stored best design, seed, steps and restricted runs): **56,133 bytes** of minified JSON that the game never reads. Stripping it frees about 50 KB for what comes next (the real-bridges pack, weather). Nothing changes for the player.

**Branch:** create `claude/strip-calibration-build` from the latest `main` (or use the branch this session was given, and say which). Merge `main` first. This task touches no level file, so the calibration workflow (`.github/workflows/calibrate.yml`, which runs on changes to `src/levels/**`, physics and so on) doesn't run.

**Facts, checked on 2026-12-17 (re-check the ones you rely on):**
- `src/levels/index.ts` is the only game file that imports the level JSON (`BUNDLED_LEVEL_JSON`). The game doesn't import `src/validation/` (only `tools/` and tests do). The schema marks `calibration` optional (`src/core/level-schema.ts`, "Both are optional"). The game reads `reference` (solution, hint 4), so keep it.
- `vitest.config.ts` is separate from `vite.config.ts`, so a plugin in `vite.config.ts` never touches Vitest. `calibrate-check`, `npm run lessons`, `npm run probe` and `optimize-level` read the source JSON.
- **Careful with build modes** (`vite.config.ts`): `vite build` (production, `dist/`), `--mode single` (`dist-single/bridge-game.html`), `--mode test` (`dist-test/`, used by the Playwright browser tests, and `window.__bridgeTest` is on). Strip in the first two only. Leave the test build alone, because some browser tests may read what the bundle holds. Decide from `command === 'build' && mode !== 'test'`, and check that `npm run dev` (serve) keeps it too.
- AC-M11-05 (`tests/acceptance/m11/progress.test.ts`) reads `BUNDLED_LEVEL_JSON` through Vitest, which doesn't use the plugin, so it should keep passing. Run it.

**Build, test first:**
1. **A pure function** (for example `stripCalibration(json: string): string` in `tools/lib/strip-calibration.ts`, so unit tests can reach it) that removes the top-level `calibration` key from a level's JSON and leaves every other key and its order unchanged. A unit test (`tests/unit/`): the key is gone, `reference`, `hints`, `riverbed`, `pierSlots`, `stars` and `budget` are unchanged, a level with no `calibration` is unchanged, invalid JSON is passed through unchanged.
2. **A Vite plugin** in `vite.config.ts` (`transform` on `src/levels/*.json`, production and single builds only) that uses it. Mind how Vite turns JSON into a module (a `json` plugin runs too): use `enforce: 'pre'` and return the stripped JSON text, and check the built file.
3. **A built-file check:** after `npm run build:single`, the file must not contain the calibration text. Use a distinctive string that only calibration holds (for example the `"bestCost"` or `"optimiser"` key, checked against what's in the source first), and that the game still holds `reference`. Put it as a small Playwright spec beside `tests/acceptance/m14/single-size.spec.ts` (same `requireBuild('single')` helper; a new file, `single-no-calibration.spec.ts`), or as a Node check if it's simpler. Also check `dist/` the same way if cheap.
4. **Play it.** Build the single file and open it in Playwright: the ten levels list, a level opens, its solution (hint 4) still draws, a bridge tests and passes. The existing browser tests that read levels (`tests/acceptance/m11`, M8's hints and solution) must pass on the test build as they do today (run `--only M8,M11`, and the M14d size spec; no more than that: CI's ready run is the full regression).
5. **Report the new size** and the saving. **Do not raise or lower the limit** (370,143), and don't touch the baseline fixture. Add a dated note to AC-M14-27 in `docs/acceptance/M14-visual-polish.md` ("*Note 2026-12-17: the shipped builds no longer carry `calibration`; the limit is unchanged; the file is N bytes*"), with no change to the criterion's wording.

**Don't:** change any level's data, the calibration or optimiser tools, the schema, the test build, or any other milestone's criteria or tests. Don't add test hooks.

**Finish:** `npm run lint`, `npm run typecheck`, `npm test`, the checks in step 4 (cap each slow call; browser tests use the fake clock), the test cost note (`docs/TESTING.md` §7). Update `docs/BUILD-SESSION.md` with a short handoff section (what was built, the new size, what was checked), and push. Open a **draft** PR only when the user asks; mark it ready once for the full CI, and check `behind_by` is 0 before merging (`gh api repos/andmr-test-acct/Bridge-game/compare/main...<branch> --jq .behind_by`). The user signs off by trying `dist-single/bridge-game.html` (send it with `npm run build:single`): it should look and play exactly as before.

**Size note for the planning chat afterwards:** tell the user the new headroom, because the roadmap's next steps (the same physics on every device, the real-bridges pack) depend on it.
