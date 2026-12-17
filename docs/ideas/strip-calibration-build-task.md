# Build task: strip `calibration` from the single-file build

**Why:** after M16b the single file is 370,012 bytes against the limit of 370,143 (AC-M14-27), so **131 bytes are left**. Every bundled level carries a `calibration` block (the optimiser's stored best design, steps, seed and restricted runs): **56,133 bytes** of minified JSON that the game never reads. Stripping it frees about 50 KB. It is needed whatever happens to M17, and by any later milestone that adds data (the real-bridges pack, the earthquake).

**What to build (a small task for a build chat; Sonnet at medium effort is enough):**
1. A Vite plugin in `vite.config.ts` that, for the production and single-file builds only, removes the top-level `calibration` key from `src/levels/*.json` as they are imported (a `transform` on those files). The `test` build mode and Vitest keep it.
2. Keep `reference` (the game reads it for the solution and hint 4).
3. A logic test that builds, or a unit test of the plugin's transform function, showing the key is gone and the other keys are unchanged; the size check (`tests/acceptance/m14/single-size.spec.ts`) still passes, with a note of the new size. Do not raise the limit.

**Checked on 2026-12-17 (nothing to change in `src/`):** `src/levels/index.ts` is the only game file that imports the level JSON. The game does not import `src/validation/` (only tools and tests do). The schema marks `calibration` optional (`src/core/level-schema.ts`). `calibrate-check`, `npm run lessons`, `npm run probe` and `optimize-level` read the source JSON, not the bundle. AC-M11-05 (`tests/acceptance/m11/progress.test.ts`) reads the source files and should survive; run it.

**Out of scope:** changing any level's data, the limit, or the calibration tools.
