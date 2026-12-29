# Making the game file smaller (backlog card B-023)

**Question.** Where can `bridge-game.html` lose bytes safely, Destroy it first, with no change a player notices?

**Status:** proposal, 2026-12-28. The user decides. All figures were measured at `9b62f23` in a copy of the repository, unless marked "estimate".

## Answer

1. **Destroy it holds little waste.** Six clean-ups there saved 511 bytes together.
2. **The best saving is code the shipped game doesn't need.** Leaving out the level checker and a few test-only functions saves **15,093 bytes** (562,577 to 547,484). No approved test or criterion changes.
3. **Terser** (a different minifier) saves about 8,000 more. It needs one approved test changed, a new dependency and a full regression run. Keep it for when space is short.

Room under the 580,000 limit is 17,423 bytes today, and 32,516 after step 2.

## What was measured

| Change | File size (bytes) | Saved | Approved test or criterion to change |
|---|---|---|---|
| Today | 562,577 | | |
| A. Leave the level checker out of shipped builds | 548,806 | 13,771 | None |
| B. Leave out functions only the test hook calls | 561,255 | 1,322 | None |
| **A + B** | **547,484** | **15,093** | None |
| C. Destroy it clean-up, on top of A + B | 546,973 | 511 | None |
| D. Terser, alone | 553,809 | 8,768 | One test |
| A + B + C + D | 538,900 | 23,677 | One test |
| E. Pack level data tighter | 556,550 | 6,027 | AC-M18-08 and its tests |
| F. Shorten private property names | 557,532 | 5,045 | None known |
| G. Compressed, self-extracting file, with A | 285,614 | 276,963 | Most size tests; what the limit means |

Savings overlap a little, so they don't add up exactly.

## 1. Destroy it

| Clean-up | Files | Saved |
|---|---|---|
| One helper for the monster and rock icons' canvas, one for Rift's plates | `src/render/monster.ts`, `src/render/rocks.ts` | 166 |
| One "bridge as built" helper, one name check, one "saves can't be used" result | `destroy.ts`, `disaster-run.ts`, `copy-form.ts`, `remixes.ts` | 266 |
| One shared box style for the two cards, the chooser and the shelf | `destroy.css` | 79 |

- No dead script turned up. A search of the built script for names used only once found test-hook functions and data, not Destroy it code.
- What remains is drawings, the approved words and the rules of a run.
- `copy-form.ts` and `remixes.ts` also have similar keyboard handling, but they treat Escape and radio buttons differently. Merging them would save perhaps 200 bytes (estimate) and could break focus. Leave it.
- The CSS change was only built, not looked at in a browser. The trial patch is `size/destroy-dedupe.patch` in the session's scratchpad. `src/` type-checks with it.

## 2. Code the shipped game doesn't need

**A. The level checker.** `loadLevel` (`src/core/level-schema.ts`) runs `validateLevel` on every level at start-up. In a shipped build only bundled levels reach it: `src/levels/index.ts` and `src/levels/packs.ts` are the only callers outside the validation tools and the test hook. Sandbox saves and imports use their own checks (`src/sandbox/import-check.ts`).

The change puts the call behind the condition `packs.ts` already uses:

```ts
if (typeof __BRIDGE_TEST_HOOK__ === 'undefined' || __BRIDGE_TEST_HOOK__) { /* validate, throw LevelError */ }
```

- Vitest, the tools, the dev server and the test build still check every level.
- CI still runs `validate-levels --all-packs`, and a unit test loads every level in its compact form with the checker on.
- **Risk:** a bad level that got past CI would misbehave in the game instead of stopping it with a message.
- **Later:** if players can ever load level files, the checker has to come back (about 14 KB).

**B. Test-only functions.** `layoutInfo`, `frameStats`, `resetFrameStats` and `setSceneryCache` in `src/app.ts`, and `info` in `src/ui/compare-view.ts`. Only `src/testing/test-hook.ts` calls them. Use the same condition. `App` and `CompareView` need matching types.

## 3. Level data

The 16 levels take 54,129 bytes as shipped: references 13,402, bridge cards 11,542, hints 8,859, `why` 4,420, and the rest is mostly geometry.

- Writing references as short strings and dropping `tags` and `difficulty` saves 6,027 bytes (5,835 with terser).
- Dropping those two fields alone saves 911 bytes.
- AC-M18-08 fixes the compact form and says a shipped level equals its source minus `calibration`. Both ideas break that, so the criterion and its tests would need the user's agreement.

**Not worth it now.**

## 4. Build settings

- **Terser 5.51.4.** Default settings, three passes, no property renaming.
  - The 21 main-level determinism cases gave the stored fingerprints in Node after terser. Chromium and WebKit were not tried.
  - Building takes about 5 seconds instead of 1.5.
  - It fails `tests/acceptance/m14/single-no-calibration.spec.ts`: terser writes `reference:{…}`, and the test's pattern expects a name after the colon. The levels keep their references; only the pattern needs widening.
  - Use it for all three builds, so the browser tests run what ships.
  - The note in `single-size.spec.ts` asks for the M13 baseline to be rebuilt when Vite or the single-file plugin changes. Decide whether a new minifier counts.
- **CSS.** Lightning CSS saves 201 bytes and csso about 500. csso reorders rules, so it isn't worth the risk.
- **Shortening private names (F).** The trial renamed 129 names found by a text search. A name also reached through a string, or through saved data, would break without a type error. Not recommended.
- **Self-extracting file (G).** It opened from `file://` in Chromium with no errors, at about the same speed.
  - The size tests look for words in the file's text, so most fail (seen in a trial run).
  - It needs `DecompressionStream` (Safari 16.4 or later, from memory). WebKit wasn't tried.
  - The limit would then measure compressed bytes, so it would stop showing how much code a slice adds.
  - A web server that already compresses pages sends about 190 KB today, so this helps only the copied file.
  - Keep it as a separate decision.

## What to re-test

**Slice 1 (A + B)**
- `npm test`, lint and types.
- `npm run validate-levels -- --all-packs`.
- `npm run build:single`, then the size tests, `m14/single-no-calibration`, and M2's build, run-mode and test-hook tests. In the trial, 51 browser tests of this kind passed on the A + B file (`m02/builds.test.ts` was not run).
- M9, M13, M14 and M23, which read the test hook's layout, frame or compare values.
- **Skip** `calibrate-check`, the lesson check and the determinism run: no physics or level data changes.

**Slice 2 (C)**
- `npm test`, lint and types; S1 to S13 with `--only`; the size tests.
- Look at the two cards, the chooser, the shelf and both monsters' faces before and after.
- **Skip** M13, M14 and determinism: `disaster-run.ts` changes only how a broken piece is named.

**Slice 3 (D), if chosen**
- Everything in CI's ready run, plus the determinism run, because every built file changes.

## Decisions for the user

1. **Leave out the level checker and test-only functions (15,093 bytes)?** Recommended: yes.
2. **Do the Destroy it clean-up (511 bytes)?** Recommended: skip it as a slice of its own, and do it when those files next change.
3. **Terser (about 8,000 bytes)?** Recommended: not now. Take it when room falls below about 10,000 bytes.
4. **Self-extracting file?** Recommended: no.
