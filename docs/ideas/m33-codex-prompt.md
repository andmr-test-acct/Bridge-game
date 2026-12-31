This is a **milestone build**: M33, AC-M33-01 to 08 (09 is the user's play-test). Read `AGENTS.md` first. The criteria are approved and their failing tests are on your starting branch.

**Start from** `origin/claude/modest-pasteur-46ep1k` (not `main`: it has the criteria and tests). **Work on** a new branch, `codex/m33-build`. Push only that branch. Open no pull request. If `origin/main` isn't contained in your starting point (`git merge-base --is-ancestor origin/main HEAD`), merge it into your branch first; if it conflicts, stop and say so.

**What it's for.** Force Analysis's "All the forces" view speaks plain English. Only what's shown changes: no number, colour, saved data or physics.

**Read**
- `docs/acceptance/M33-all-the-forces.md`: the criteria and the exact words.
- `tests/m33-updates/README.md`: the changes to earlier tests.
- `tests/acceptance/m33/support/words.ts`: what the tests expect of the page.
- Code: `src/ui/analysis-panel.ts`, `src/ui/analysis-view.ts`, and only the tooltip line in `src/ui/toolbar.ts`.

**Do**
1. In its own commit, change the earlier tests: `git apply --3way tests/m33-updates/slice1.patch`. These changes are approved.
2. See the M33 tests fail because the feature is missing.
3. Build it.
4. In `tests/milestones.json`, set M33 to `in-progress` and add `"M33"` under `built` with AC-M33-01 to 08 once they pass. This task allows that edit.

**Traps**
- `getAnalysis()` keeps its data (`fbd.loadTitle`, `fbd.loadParts[].label`): the number fingerprints cover it. Change the words where they're shown.
- The vehicle's word is the one "How hard?" uses (car, truck, train, "trucks drive"), not `vehicle.name`.
- The soft ground label stays where it is today and moves sideways only when it would leave the screen, stopping within 12 px of the edge.
- "These forces cancel out, so the joint stays still." is its own element after the two sums, shown only when both read 0.00.

**Size.** At most **500 bytes** more than `main`, and the whole game at most 650,000. Before you start, run `npm run build:single` on `origin/main`; if its size isn't 645,127, put it in `BASE` in `tests/acceptance/m33/size.spec.ts` (allowed). A trial build added 294. If you can't stay under, stop and say what costs most.

**Checks**
- `npm run lint`, `npm run typecheck`, `npm run test:coverage` (80% of lines or more), `npm run trace`.
- This changes screens, so run everything once: `npm run test:frozen -- test:all` (about an hour). If browser tests can't run where you are, say so.
- Look at All the forces at 1366×768, 1280×720 and 1024×768 with touch, on Soft ground and Marsh, with a joint picked and in the compare view.

End with the final handoff from `AGENTS.md`.
