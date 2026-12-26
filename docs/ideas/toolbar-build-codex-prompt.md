# Codex prompt: build the toolbar, H+ Light (M23)

Written 2026-12-26. The user agreed that Codex builds this. **It can start only when Force Analysis (PR #134) and the size raise to 531,000 are on `main`, and `main` is merged into the starting branch;** the first check below stops it otherwise. The task is everything below the line.

---

This is a **milestone build**: M23, AC-M23-77 to 91, and 93. Read `AGENTS.md` first, then what's listed under "Read". The criteria are approved and their failing tests are on your starting branch.

**Start from** `origin/claude/modest-pasteur-46ep1k` (not `main`: it has the tests, the patches and the latest documents). Check three things first, and stop and say so if one is wrong:
- `git merge-base --is-ancestor origin/main origin/claude/modest-pasteur-46ep1k` succeeds;
- `git show origin/main:src/learning/forces.ts` exists;
- `git show origin/main:tests/support/size.ts` says 531_000.

**Work on** a new branch, `codex/toolbar-build`. Push only that branch. Open no pull request.

**What it's for.** Players found the old toolbar busy: they missed Hint and Mirror, and didn't know what a change would cost. The new one is lighter, has two rows with everything in a fixed place, says prices before you choose, and keeps the help in one place at the bottom. It never says what to change: players find the answer for themselves.

**Read**
- `docs/acceptance/M23-toolbar.md`: the criteria, the user's choices and every "Revised 2026-12-26". Also AC-M23-42 and 46 in `M23-help-me-fix-it.md`: the tips and Why have new words when a bridge costs too much.
- `tests/m23-updates/README.md`, only the section "The new toolbar, H+ Light": the traps, the title that must stay still when a test starts, and the choices that the criteria leave open (fine as written there).
- Pictures: `docs/design/toolbar/h-plus-light/` and `docs/design/toolbar/hplus-card-*.jpg`. Where a picture and a criterion differ, the criterion wins.

**Two slices, in this order.** Finish, check and push A before you start B. If you run short of usage, stop at a green commit and hand over.

**A, the new toolbar** (AC-M23-77 to 91)
1. In its own commit, change the earlier tests: `git apply --3way tests/m23-updates/toolbar.patch`. These changes are approved.
2. See the new tests (`tests/acceptance/m23/toolbar-*` and `size-toolbar.spec.ts`) fail because the feature is missing.
3. Build it. **`docs/design/toolbar/complete-h-plus.patch` is a complete, untidied version** (`src/` only). It passes the toolbar's tests, except size. Use it as a starting point, not as finished code: read each part, tidy it to the style around it, and commit it in parts. The README's "Known to be rough" lists what must be put right, above all two: `game.ts` imports from `ui/`, and the same change made twice running isn't read out the second time.

**B, "stretched", not "pulled"** (AC-M23-93): 19 approved lines.
1. In its own commit: `git apply --3way tests/m23-updates/stretched-rest.patch`, after the toolbar's. See `tests/acceptance/m23/stretched.test.ts` fail.
2. `git apply docs/design/toolbar/stretched-words.patch` changes exactly those 19 lines, five level files among them. This task allows that edit, and no other change to a level file.

**The two patches are the only changes you may make to approved tests,** apart from `BEFORE` below. If another approved test can't be right, stop and explain. After each slice, add its IDs to `built` under `M23` in `tests/milestones.json`; this task allows that edit.

**Size: the hard part.** At most 13,000 bytes more than `main`, both slices together. The complete version adds 13,929, and slice B 64 more, so **993 bytes must go** (483,806 bytes with everything in; the target is 482,813 or less). Measure `main` before you start (`npm run build:single`) and put that in `BEFORE` in `tests/acceptance/m23/size-toolbar.spec.ts` if it isn't 469,813. Save bytes by tidying. The README's "Where to save" names the best places: styles that later rules correct, two nearly equal functions in `app.ts`, and what the toolbar builds twice. Don't leave a feature out, shorten approved words, or remove something the rest of the game uses. If you can't stay under, stop and say what costs most.

**Rules that matter here**
- Simulation results, costs, stars, hints and saves stay exactly the same.
- Two choices the tests don't check (the complete version already does both): a material pressed with a bought pier picked goes to Build with that material, as for a joint; and after a change that goes over the budget, the line says "Changed to steel. Over by $120."
- Nothing you write, the summary included, may show or describe a solution to main levels 9 or 10. The repository is public.

**Look at it** at 1366×768, 1280×720 and 1024×768 with touch: level 1 as a new player, with its guide; level 3 after two falls, from Help me fix it to the card, Select a piece, a change and Undo; over budget; Mirror's introduction; five materials; the hint count down to none; a test starting (the title doesn't move); Force Analysis; the sandbox.

**Checks**
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run trace`, `npm run validate-levels`. **Run `npm run test:coverage` too:** lines must stay at 80% or more (81.4% before the toolbar, 80.9% with the complete version). Browser tests don't count towards it, so give new page code a unit test on the fake DOM, as in `tests/unit/ui/analysis-panel.test.ts`.
- M23's logic and browser tests, `size-toolbar.spec` included.
- Then every other milestone's logic and browser tests, because every page has the toolbar, and the end-to-end tests. Split long runs into parts, with at most 3 browser workers in all. Leave out S3, which isn't built yet.
- Run `forces-stripes-frame.spec` by itself, with nothing else running. It has failed 1 time in 3 on your machine for a reason that isn't the code; report its figures.
- Don't run calibration: nothing here changes physics.

**Hand over** as `AGENTS.md` says, in the summary: the branch and full SHA, the size, what you ran with its results, any choice you made, and what you didn't check. A Claude session reviews that exact commit. Then the user plays it (AC-M23-92).
