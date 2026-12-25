# Codex prompt: build Force Analysis's simple view (M23)

Written 2026-12-25. The user agreed that Codex builds this. **Paste everything below the line, once "Clear and honest" (PR #131) is on `main`.** The coordinator says when.

---

This is a **milestone build**: M23, AC-M23-64 to 75. Read `AGENTS.md` first, then what's listed under "Read". The criteria are approved and their failing tests are on your starting branch.

**Start from** `origin/claude/modest-pasteur-46ep1k` (not `main`: it has the tests, the starting version and the latest documents). Check first that `origin/main` is already contained in it: `git merge-base --is-ancestor origin/main origin/claude/modest-pasteur-46ep1k`. If it isn't, stop and say so. **Work on** a new branch, `codex/force-analysis-build`. Push only that branch. Open no pull request.

**What it's for.** Force Analysis opens with a simple picture that a new player understands: how hard each piece works. Everything an engineer has today stays, one press away. It never says what to change, or suggests a stronger piece: players find the answer for themselves.

**Read**
- `docs/acceptance/M23-force-analysis.md`: the criteria and the user's choices.
- `tests/m23-updates/README.md`, only the section "Force Analysis, the simple view first": which tests belong to which slice, the traps for the build, and seven small choices that the criteria leave open (fine as written there).
- Pictures: `docs/design/force-analysis/14` to `17`. Where a picture and a criterion differ, the criterion wins.

**Two slices, in this order.** Finish, check and push A before you start B. If you run short of usage, stop after A and hand over.
- **A, the stripes** (AC-M23-66): a piece near its limit is striped in the test and the replay.
- **B, the strip** (AC-M23-64, 65, 67 to 75): the strip along the bottom with its three views.

**For each slice**
1. In its own commit, change the earlier tests: `git apply --3way tests/m23-updates/forces-stripes.patch` for A, `forces-strip.patch` for B. These changes are approved. **They're the only changes you may make to approved tests,** apart from `BEFORE` below and the added IDs. If another approved test can't be right, stop and explain.
2. See the slice's new tests fail because the feature is missing.
3. Build it. **`docs/design/force-analysis/rough.patch` is a complete rough version** (`src/` only, both slices). It passes all the logic tests on this branch. Use it as a starting point, not as finished code: read each part, tidy it to the style around it, and commit it in parts.
4. Add the slice's IDs to `built` under `M23` in `tests/milestones.json`. This task allows that edit.

**Size.** At most 10,500 bytes more than `main`, and the whole game under 470,000. The rough version comes to 469,590, so there are only about 400 bytes to spare. Measure `main` before you start (`npm run build:single`) and put that in `BEFORE` in `tests/acceptance/m23/size-forces.spec.ts` if it isn't 459,289. If you can't stay under, stop and say what costs most. Don't leave a feature out.

**Rules that matter here**
- Simulation results, costs, stars and saves stay exactly the same. The test's own frames stay bit for bit the same. A new field on a replay frame must be optional.
- Keep the strip's place and height in one spot in `src/ui/layout.ts`: the toolbar will be redesigned next. Don't change the toolbar itself.
- Don't give the strip the class `fix-panel`.
- On the iPad, in the first two views, a press that doesn't drag goes to the piece, not to a joint near it. A drag still moves the joint.
- Nothing you write, the summary included, may show or describe a solution to main levels 9 or 10. The repository is public.

**Look at it** at 1366×768, 1280×720 and 1024×768 with touch: level 3 from a fall, through Help me fix it, to Force Analysis ("From your test") and back; the same from the toolbar ("Estimate"); level 1's guide; Cable stays; the Stone arch; a bridge that can move; one joint's free body diagram.

**Checks**
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run trace`, `npm run validate-levels`. Unit test coverage must stay at 80% or more; it's close (80.24%).
- M23's logic and browser tests, `size-forces.spec` included.
- The earlier milestones it touches: M4, M7, M8, M9, M12, M13, M14, M17, M18, M19 and M20, then the end-to-end tests. Split long runs into parts, with at most 3 browser workers in all.
- Don't run calibration: nothing here changes physics.

**Hand over** as `AGENTS.md` says, in the summary: the branch and full SHA, the size, what you ran with its results, any choice you made, and what you didn't check. A Claude session reviews that exact commit. Then the user plays it (AC-M23-76).
