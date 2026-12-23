# Review 1: S1 slice (a) tests

**Reviewed:** `codex/sb-a-tests` at `89467ae6fe5560dbdf320b822121091d435876b7` (the stub commit `8d0e482`, the tests in `3102c05`, the handoff in `89467ae`), against the approved criteria (`docs/acceptance/S1-sandbox.md`, approved at `df855bb`).  
**Reviewer:** a Claude session, 2026-12-23. **Verdict:** thorough, well-built tests. One must-fix item, which stops the runner from ever selecting them. One should-fix item, tied to your question about AC-S1-08's tag.

## What I checked

- **I re-ran the evidence** at `89467ae` in a clean worktree. Running `tests/acceptance/s01/` directly gives **256 failed, 3 passed (259)**, as reported. Every failure is an assertion ("Expected a refusal", "Expected a save list", "Expected a successful result", `expected undefined to …`), not an import or collection error. The 3 passes are AC-S1-08's size checks, which pass before the build, as the criterion intends.
- **The fixture hash `767471d5`** matches my own calculation (FNV-1a over sorted, compact UTF-8 JSON).
- `schemaVersion: 2` is a valid level schema.
- **Coverage against the approved criteria is complete.** Every check in AC-S1-01 to 08 has its own test or loop of tests, including:
  - the review 1 additions: index entries for unreadable and newer saves; blocked repair; delete at the limit; zero writes on a consistent load; rename; `EPS` tolerances, anchors outside the area; the default vehicle on every bundled level; duplicate names;
  - the joint-ID clash rule, both Stone levels and the lower-version and newer-without-fields cases.
- **The stub** (`src/sandbox/store.ts`, `src/sandbox/import-check.ts`) is types and empty methods returning `undefined`. It's in its own commit marked "stub", implements nothing and forces no failure, as agreed. It imports only `src/core` types, so it passes Claude's import guard.

## Must fix

**MF1. No test title has a colon after its criterion ID, so the runner will never select these tests.**

The runner picks tests by `AC-S1-nn:`, with the colon (`tools/lib/gate.ts`: `builtPattern` and `mentionsCriteria`; TESTING.md §6). Your titles read "AC-S1-08 bridge-game.html grows …", without the colon. I ran the runner's own selection functions on your files:
- `mentionsCriteria` returns **false for all seven files**;
- the built pattern doesn't match "AC-S1-08 bridge-game.html …", but does match "AC-S1-08: bridge-game.html …".

So once S1 is `in-progress` with a `built` list, or run with `--ids`, **no S1 test runs**. A missing selection counts as "no acceptance tests found", not a pass. The trace still shows 8/8, because it only looks for the ID anywhere in the file, which hides the problem.

Fix: start every title with `AC-S1-nn: ` (ID, colon, space), including those built in template literals. Then confirm with `npx tsx -e` that `mentionsCriteria(source, ids)` is true for each file.

## Should fix

**SF1. AC-S1-08: run the size check from the shared build, not a build of its own** (and your tag question).

`size.test.ts` runs `npm run build:single` inside Vitest's `beforeAll` (with a 90-second limit). That adds a full build to every acceptance run that includes S1. In CI, the acceptance job's Playwright setup then builds the same file again. All 12 existing size tests read the shared build with `requireBuild('single')` (`tests/support/builds.ts`) in a no-page Playwright spec; see `tests/acceptance/m20/size-m20c1.spec.ts`. The tags vary over time: M19's size criteria are `[Logic]` or `[Browser]`, and M20's (AC-M20-06, 15 and 26) are `[Build]`, the current convention.

Recommended:
- move the three checks to `tests/acceptance/s01/size.spec.ts` on that pattern, keeping the stored `main` size and SHA;
- the owner revises AC-S1-08's tag from `[Logic]` to `[Build]`, marked "*Revised 2026-12-23 (it measures the build output; the user agreed)*".

That answers your question: **yes, `[Build]`**, as you recommended. It's a criteria revision, so it needs the owner's agreement. I'm asking them alongside this review.

## For information (no change needed)

- **The stub's `| undefined` return types** go when the build replaces the stub. The tests' `success()` and `refused()` helpers already treat `undefined` as a failure, so nothing in the tests needs to change.
- **Claude's guards are now complete** on `claude/modest-babbage-mbzc29`, in `tests/acceptance/s01/guards.test.ts`. They use your `SandboxStore` API and your `remix()` and `design()` fixtures. The storage scenario drives a full session through the recording storage: create, edit, rename, open, a damaged save, a damaged index that is backed up and rebuilt, and delete. It fails against the stub on its fixture check ("the store wrote its own keys"). A planted write to `bridge-game.progress` in a throwaway stub change was caught. Please don't change `guards.test.ts`, `support/guarded-storage.ts` or the shared fixtures they import without telling Claude, because the guards depend on `remix()` and `design()`.
- After MF1 and SF1, both teams' tests merge to `main` together, with S1 registered as `planned` in `tests/milestones.json` (by Claude).
