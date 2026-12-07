# Planning session: handoff

The planning chat writes acceptance criteria, failing acceptance tests, design documents and the backlog. The build chat writes the code (`docs/BUILD-SESSION.md`). This file lets a new planning chat pick up where the last one stopped. Updated 2026-12-01, after the M11 merge and the first M13 probes.

## Start here (a fresh planning chat)
**State on 2026-12-07:** M13a (cards) merged (PR #13); **M13b (layout) is being built** in the build chat (not merged as of the second 2026-12-07 check). **M14b pass 1 and design check done; B1 to B9 await the user.** The planning PR #14 merged (the M10 pier test fix, M14a's criteria). **M14a and M14c criteria are approved**; their tests wait for M13b's layout. This branch has planning commits since PR #14 (M14c and handoff updates), not yet on `main`. Full detail in "Open items".
1. **Model:** Sonnet at medium effort for this chat (`/model`). The requirements-writer runs on Opus by itself; see the table below.
2. **Branch:** work on `claude/gallant-goldberg-0pilmn`. Pull it. If the session was given a different branch, fetch this one, work on it and push to it (the user has agreed to that).
3. **Check what has moved:** `git fetch origin main`, and `gh api "repos/andmr-test-acct/Bridge-game/pulls?state=all&per_page=5"`. If M13b (or a later slice) has merged, do the docs sync (step 9 of "How a milestone goes"): merge `main` into this branch, merge `docs/BUILD-SESSION.md` three-way (the build chat owns its "Current build" section), note any `tests/m13-updates/` copies swapped in in that folder's README, run `npm run lint`, `npm run typecheck`, `npm test`, commit and push. Then tell the user what changed.
4. **Read:** this file, then only what the next task needs. `CLAUDE.md` is already loaded; don't re-read `docs/LESSONS.md` or the whole of `docs/REQUIREMENTS.md`.
5. **Next tasks** (ask the user which): (a) once M13b's layout is built, re-probe the default zoom, crossing times and grid steps, then have the test-writer write M14a's tests (and later M14c's); (b) M14b pass 1 (vehicles and effects), one slice ahead; (c) a draft planning PR to bring this branch's new commits to `main`; (d) anything from the user's play-tests (feedback becomes dated criteria and tests here).
6. **Ways of working:** at most two agents at once; batch questions into one numbered list, each as "the question, then **Recommended: X**, then the alternatives"; run a design check on player-facing decisions before the user answers; keep this file current and pushed after every decision.

## What changed on 2026-12-01 (ways of working)
To cut token use and Actions minutes, and to stop criteria the physics can't meet:
- **`npm run probe -- <level-id>`** (`tools/probe.ts`): shows what the physics really does with a level and a design (cost, static worst case, simulation outcome, first failure, diagnosis card, margin). Every number in a criterion must be probed and recorded ("*Probed YYYY-MM-DD:* …").
- **Decisions first:** the requirements-writer works in two passes (scope and decisions, then criteria), one slice of about 6–8 criteria at a time.
- **A model and effort for each agent**, set in `.claude/agents/*.md`.
- **Slimmer reading lists** in every agent file; **`CLAUDE.md`** holds the shared rules and loads into every session.
- **Faster test-writer runs:** logic tests first, build once, `BRIDGE_FAST_FAIL=1` (2 s waits instead of 10 s) when checking that new tests fail. One M13 test file went from 4 min 15 s (with builds) to 1 min 47 s.
- **CI:** a draft PR and a push to `main` run only the quick `test` job; the heavy jobs run once a PR is marked ready.
- **All nine lessons in `docs/LESSONS.md` are applied** to the agent files, this file and `docs/BUILD-SESSION.md`.

## Where things stand
| Milestone | Planning | Build |
|---|---|---|
| M2–M10, M12 | Done | Done and merged on `main` (M10 is PR #10) |
| M11 Levels 1–10 | Done | Done and merged on `main` (PR #11, 2026-12-01) for levels 1–8; levels 9 and 10 still to be played by the user (their manual checks stay open in `docs/acceptance/M11-levels.md`) |
| M13 Usability fixes | **Criteria approved** (`docs/acceptance/M13-usability.md`, 24 criteria, decisions 1–9) and **failing tests written** (`tests/acceptance/m13/`, `tests/support/hook-m13.ts`, `m13-browser.ts`, `cards-m13.ts`, fixtures in `tests/fixtures/m13/`, and replacement copies of 19 earlier tests in `tests/m13-updates/`). Written before the new process. **Probing started 2026-12-01** (AC-M13-19 only; see open item 3). Slicing agreed (a to d). On the planning branch only | Not started; M11 is merged, so it can start once the slice plan and its probes are done |
| M14 Visual polish | Design brief done (`docs/design/brief.md`); decisions in `docs/design/decisions.md`. Criteria **not written; on hold** (the user will discuss it after the M13 slice plan) | — |
| M15+ | Backlog (REQUIREMENTS §16) | — |

**Owed from earlier milestones:** the manual iPad checks for M6, M7, M8 and M12 (both orientations) and M9 (landscape), when the user has a tablet. Levels 9 and 10 of M11 to be played by the user later.

## Branches and merge order
- **Planning branch:** `claude/gallant-goldberg-0pilmn`. It is `main` plus about 20 planning commits: M13's criteria and tests, the design work, docs updates, dated "Revised by AC-M13-NN" notes on M3–M12's criteria, and the ways-of-working changes (`tools/probe.ts`, `CLAUDE.md`, the agent files, `ci.yml`, `calibrate.yml`, `playwright.config.ts`, `tests/unit/tools/ci-gating.test.ts`). **Not merged to `main` yet.**
- **Build branches:** `claude/bridge-m11-build` (current); earlier ones are merged.
- **Merge M11 first, then this branch.** `ci.yml` here is M11's version (acceptance split into three jobs with `--only`) plus the draft gating; `--only` doesn't exist on `main` until M11 merges. If git reports a conflict in `ci.yml`, keep this branch's version.
- **Docs both branches changed:** the M11 build branch has docs changes of its own (M10 and M11 criteria notes). Merge those docs three-way (`git merge-file`), never the code.
- The user merges PRs, or asks a chat to. The user has limited GitHub access: give them text to paste, and do GitHub actions through `gh api` when asked.

## How a milestone goes
Plan **one milestone ahead** of the build, not two, and split big milestones into **slices of about 6 to 8 criteria** (M13a, M13b…), each built and play-tested on its own. A slice that turns out wrong then costs one slice of rework, not a milestone.

1. **Pass 1, scope and decisions:** the **requirements-writer** probes the physics (`npm run probe`) and returns the scope, a one-line list of planned criteria, the probe results and numbered decisions. No full criteria yet.
2. **Design check (only for slices with player-facing choices):** the **design-reviewer** reviews pass 1's choices about what the player sees or does. Short list, no screenshots.
3. **The user answers every decision in one message.**
4. **Pass 2, the criteria:** the requirements-writer writes them, each number with its "*Probed*" note, and the slice's CI time budget. The user approves; the file is marked "Approved YYYY-MM-DD (decisions recorded)".
5. The **test-writer** writes the failing tests (`tests/acceptance/mNN/`, `tests/support/hook-mNN.ts`, fixtures), checking them against the latest build branch in a scratchpad worktree. Criteria marked `(check in play-test)` get loose tests.
6. The planning branch reaches `main` through a PR (or the build chat merges it), **after each slice**, so the branches don't drift.
7. The **build chat** builds the slice, runs the full suite once, and gives the user a single-file build to play.
8. The user play-tests; feedback becomes dated amendments (criteria and tests here, code there).
9. **Sync the docs (lesson 7):** once a build branch is ready or merged, bring its doc changes here before planning the next slice. For each doc both branches changed, merge it three-way (`git merge-file`), never the code; for the others, take the build branch's copy. Re-probe any number the build changed and check the next slice's criteria still agree.
10. The user signs off; the build chat marks it done, opens the PR (as a draft, then ready) and merges once every check is green.

The **design-reviewer** also builds the game, takes screenshots on a laptop and an iPad in landscape, and writes usability audits, mock-ups and briefs under `docs/design/`.

### Model and effort for each task
Set in each agent's frontmatter (`model:`, `effort:`); override for one run with the Agent tool's `model` when a task is unusually hard or easy. Switch the chat's own model with `/model`.

| Task | Model | Effort | Why |
|---|---|---|---|
| requirements-writer (both passes) | Opus | high | Judgement: interactions between rules, edge cases, what to probe |
| test-writer | Sonnet | medium | Mostly mechanical once the criteria are probed and approved |
| design-reviewer: audits, draft reviews | Sonnet | medium | Looking and listing |
| design-reviewer: a design brief or style choice | Opus (override) | high | Judgement |
| Searching or summarising the repo | Explore agent | — | Keeps file dumps out of the chat |
| Planning chat (orchestrating, small doc edits) | Sonnet | medium | It hands the hard thinking to the requirements-writer |
| Build chat | Sonnet by default; Opus for physics, the simulation or a stubborn failure | medium; high when stuck | Most build work is routine |

## Conventions
- **Dated revisions:** "*Revised YYYY-MM-DD (reason)*" on any changed criterion; criterion IDs stay stable.
- **Probes:** "*Probed YYYY-MM-DD:* <command> → <result>" under any criterion that relies on a number, outcome or card.
- **Decisions** are recorded at the top of each criteria file, and design decisions in `docs/design/decisions.md`.
- **Tests** start with their criterion ID. Milestone status lives in `tests/milestones.json` (done blocks CI, in-progress reports only, planned is skipped).
- **Changing tests of done milestones:** a helper that works before and after, or replacement copies (like `tests/m13-updates/`) for the build to swap in.
- **Touch:** iPad landscape only from M9 onwards; M8 and earlier keep their portrait checks.
- **CI:** runs on pull requests and pushes to `main` only, and skips docs-only changes. A **draft** PR and a push to `main` run only the quick `test` job; the heavy jobs (three acceptance jobs by milestone, e2e, and the calibration check) run when the PR is marked ready, or on demand. Open PRs as drafts (`-F draft=true` when creating through `gh api`) and mark them ready once (`gh api -X POST repos/andmr-test-acct/Bridge-game/pulls/N/ccr/ready_for_review`).
- **Agents' limits:** subagents share the user's usage limit (5-hour and weekly). Keep tasks small (one pass, one slice); save work as you go; resume a stopped agent rather than starting over. Agents keep their final message short (about 40 lines); the detail goes in files.
- **Fresh chats:** start a new chat at each phase (criteria, tests, build, play-test fixes), and update this file before you stop. Don't leave a chat idle for over an hour mid-task.
- **Stop hook:** this environment asks for uncommitted changes to be committed and pushed at the end of a turn; mark half-done work "(work in progress)".
- **Style for docs and messages to the user:** plain English, British spelling, short sentences, "you" for the player.

## Where to look
- `CLAUDE.md`: the shared rules (loaded automatically).
- `docs/REQUIREMENTS.md`: the product; §16 has the milestones and the backlog. Grep for the section you need.
- `docs/TESTING.md`: the test process, layers, gating, workflows and commands.
- `docs/acceptance/README.md`: every milestone's status.
- `docs/BUILD-SESSION.md`: the build chat's rules and the next build.
- `docs/LESSONS.md`: lessons from M8 to M13 (all applied).
- `docs/design/`: the usability audit, mock-ups, brief and design decisions.
- `tools/probe.ts`: the physics probe.

## Open items
1. **M11:** merged (PR #11, `e65d56e`). Still open: the user plays levels 9 and 10 and signs off their manual checks; any feedback becomes dated criteria for a small follow-up.
2. **Planning branch to `main`: done.** PR #12 merged on 2026-12-01 (`062400b`) after a full green CI; this branch was fast-forwarded to it. From now on, open a new draft PR from here when there's planning work for `main` (M14a's criteria and tests, for example).
3. **M13 review: done (2026-12-01).** Probes recorded in `M13-usability.md` (AC-M13-19: Cable stays' anchors are 3 m above the road, so they qualify; Marsh, The canyon and Last crossing qualify too; a sagging deck on Cable stays couldn't be reproduced. AC-M13-20: today's card for the wood-deck fixture is `gap`). The test-writer checked all M13 tests against `main` (`docs/acceptance/M13-test-check.md`): 23 criteria fail for the right reason, AC-M13-23 passes by design, nothing is broken. Optional, for M13d: a fixture with a break in the play-on's last second, so one AC-M13-12 test can fail (needs the user's yes).
4. **M13 build, in five slices (order agreed 2026-12-01, revised from the first a to d grouping):**
   - **M13a Cards** (19, 20, 21): the pilot of the per-slice process. **Being built and tested (build chat, reported by the user 2026-12-01).** When it's ready or merged, sync its doc changes here (lesson 7) and check its numbers before M13b.
     - *Decided 2026-12-01:* the AC-M13-21 test that needs `result-level`/`result-status` stays failing until M13b (dated note in the criteria). The build chat was told the new slice order (its branch started with the old a/b/c/d list). Sync when M13a merges: merge `main` here, with `docs/BUILD-SESSION.md` merged three-way (keep the new slice order and the build's M13a status); `ci.yml` and `tests/milestones.json` come through `main`; then note in `tests/m13-updates/README.md` that the two m09 copies are swapped in.
     - **Done 2026-12-01: the M10 test "AC-M10-16: with --pier without"** never checked the pier on River crossing (no design found, 20–55 s). Rewritten by the test-writer on `fx-easy` plus one pier slot: `without` finds a design with no pier, `with` buys P1; about 2 s; the m10 optimiser file passes 11 of 11 in 21 s. Dated note in `M10-validation.md`. It reaches `main` with this branch's next PR, **opened after M13a merges** (decided 2026-12-01): merge `main` in first (three-way on `docs/BUILD-SESSION.md`), then one draft PR with the M10 fix, M14a's criteria and the day's docs.
     - **M13a (build chat, 2026-12-01):** unit tests added, slice list updated to the new order, `m12/layout.spec.ts` passes; **Merged 2026-12-07 (PR #13, `24c225c`)** after the user's play-test and a green CI. Synced here the same day: `main` merged in, `docs/BUILD-SESSION.md` taken from the build (keeping the "M14 after M13" line), and `tests/m13-updates/README.md` notes the two m09 copies are swapped in. **M13b Layout (AC-M13-01 to 05) is being built** (build chat, from 2026-12-07). **PR #14 merged 2026-12-07 (`e468099`)** after a full green CI: the M10 pier test fix, M14 pass 1, the design check, M14a's approved criteria and the M13 notes are on `main`. The build chat should merge `main` into its M13b branch before opening its PR. Its changed files: `docs/BUILD-SESSION.md`, `tests/milestones.json`, `.github/workflows/ci.yml` (M13 in the last acceptance job), the two m09 tests swapped in from `tests/m13-updates/`, `tests/unit/learning/diagnosis-rules.test.ts`, and `src/`.
   - **M13b Layout** (01–05): the foundation for d, e and M14e.
   - **M13c Building flow** (06–10, 22): its dialogs and hints sit in panels the layout moves.
   - **M13d Run scene and results** (11–15).
   - **M13e Analysis and touch** (16, 17, 18, 24, then 23 last).
   - The spec files cover several slices, so run a slice's tests by criterion ID. The build chat may start slice n+1 from slice n's branch while the user play-tests.
5. **M14 Visual polish (decided 2026-12-01).** Pass 1 is `docs/acceptance/M14-visual-polish.md`; the design check is `docs/design/m14-pass1-check.md` (agreed with all five player-facing recommendations, adding guards). **The user agreed decisions 1 to 11 as recommended**, with the design check's guards (joint dots at least 8 px, touch targets about 22 px, cable stress colours readable, a short hold before the result on deep canyons, an over-budget line when there's no confetti, reduced motion shortens the bounce, the grid checked against each mood and kept while dragging, the anchor puff in the effects table).
   - **Build M14 after M13 is finished**, not interleaved (both change the drawing code and the same earlier canvas tests; the size baseline needs M13 in).
   - **M14 order:** M14a bridge look → M14c moods and scenery → M14b vehicles and effects → M14e panels, icons, stars and sun (after M13's layout) → M14d speed and size (last, since it measures everything).
   - **M14a criteria approved 2026-12-01** (AC-M14-01 to 08, decisions A1 to A6 in the file). **Next:** M14a's tests near the end of M13 (test-writer), after re-probing the default zoom against M13's built layout (the criteria's px-per-metre figures come from M13's planned panel sizes). **M14c (moods and scenery):** pass 1 done 2026-12-07, design check `docs/design/m14c-pass1-check.md`, **decisions C1 to C11 answered** (recorded in the M14 file; C8 revised: ground worked out from the anchors, printed by `validate-levels`; C2/C10: no extra hold, the puff fires at the frame's bottom edge or the floor). **M14c criteria approved 2026-12-07** (AC-M14-17 to 24; pass 2 decisions P1 to P6 in the file, P1 = the test setup freezes the scenery clock, not the game). Its tests wait for M13b's layout, like M14a's: re-probe the crossing times and grid steps first. Next M14 planning: M14b pass 1 (vehicles and effects), one slice ahead, when the user wants it. **Decided 2026-12-07 (second planning chat):** M13b not merged yet (branch `claude/bridge-m13b-build`, no PR), so no docs sync. (1) **M14b pass 1 started** (requirements-writer, Opus): scope, probes and decisions only, then a design check. Its draw order depends on AC-M13-11 (M13d) and its splash and dust on M14c's crossings and M13b's framing: every number that depends on M13's layout is marked for re-probing, as with M14a and M14c. **M14b pass 1 done** (`4d6d1ca`, decisions B1 to B9 in the M14 file) and its **design check done** (`docs/design/m14b-pass1-check.md`); **User's answers 2026-12-07:** B1, B2, B4, B5, B6, B8, B9 and the extras (item 10: effect priority, frame-0 puffs in the replay, confetti never blocks the result panel) **agreed as recommended** (B2 and B4 and B5 with the design check's guards). **B7 decided: the ring pop only** (no member growth; plays only on members you place). **B3: the user chose a mock-up first** (design-reviewer: the three vehicles behind a truss as two-tone faces, a soft gradient, and a simple pattern), then picks by eye; the colour checks follow the choice. **Mock-up done** (`docs/design/mockups/f-vehicle-looks.html` and PNGs, `c8ae158`): the reviewer recommends C (pattern; best for colour-blind players, where car and heavy truck both turn grey) with a darker truck stripe; the truck's shades and stripe fall below 18 in B and C (A's ±12% facets too). **User 2026-12-07:** C (pattern) for the car and heavy truck; the truck's faint stripe rejected (either a new pattern or A's faces for the truck, open); decision 2 agreed (keep the truck's violet, fix the stripe and shades); decision 3 agreed (≥ 15 from the building-feedback colours). **New concern:** the car is hard to see behind a dense truss (its top level with a 1.5 m truss). The drawn height is drawing only (physics uses `BODY_TOP` 1 m for terrain only), but a taller car alone won't help in 2–3 m deep trusses; options offered. **Decided:** the truck uses A's two-tone faces at ±8%. **Mock-up G started** (design-reviewer: today, taller car ~2 m, cream halo, see-through web at ~45% over vehicles; on a 1.5 m and a 3 m truss); the user picks by eye. **Mock-up G done** (`docs/design/mockups/g-vehicle-visibility.*`, `27daf4e`): the reviewer recommends a taller car (2.0 m) plus see-through web (45%), halo only if needed; the truck's +8% face fails (17.6), drawn as base plus −8% (+5% would pass at 18.1). Planning chat's note: the faded areas are boxes, so they show as ghostly rectangles; suggest fading only inside the vehicle's outline. **User 2026-12-07:** taller car (about 2.0 m, small van shape) **agreed**; **no see-through web and no halo** (vehicles stay drawn plainly behind the web, AC-M13-11 as it is); truck faces = base violet lit, −8% shaded. **New ask:** truck and heavy truck the same height (today 2.6 m and 3.1 m; the heavy truck's top hides behind a 3 m truss's top chord). Checked: the reference designs are 1–1.5 m deep (Last crossing and The canyon about 6.4 m); default grid 1 m. **Decided: both trucks 2.6 m tall** (the heavy truck keeps its length, axles and crate). **All M14b decisions settled; pass 2 started** (requirements-writer, Opus). (2) M14c's criteria reach `main` in the next planning PR, **after M13b merges and the docs sync** (one PR, one CI run). (3) The user asks the build chat to say when M13b is ready to play-test; then this chat syncs and re-probes (task a).
6. **First runs of the new process:** watch the first requirements-writer and test-writer runs. If the test-writer's tests on Sonnet are weaker, override it to Opus for that run and note it here.
7. **Level 6 (Cable stays) can be beaten with wood alone: decided 2026-12-01, leave it as it is (an easter egg).** The user's all-wood design (3 m deep trapezoid truss, 1.5 m mid chord, 51 members, no cables; rebuilt from their screenshot) probes at **$5,604**, worst member 91%, passes at 1.1× load, below `stars.three` ($6,390) and the reference ($6,092). The user's decisions: no change to level 6's numbers; ★★★ stays reachable with or without cables; the "Assisted" rule stays as it is (M8 decision 3 and decision C). **Done (user agreed):** (a) AC-M11-09 has a dated revision saying so (its test only checks the optimiser and still passes; no test or code change); (b) a backlog row in REQUIREMENTS §16 for a later wide-gap level where cables are essential. No build needed.
8. **Working in parallel (agreed 2026-12-01):** the build chat builds slice n while the planning chat prepares n+1 (one slice ahead); the build chat may start n+1 from slice n's branch while the user play-tests, with a docs sync after each merge; at most two agents at once, Opus only for criteria and design; batch open questions into one numbered list with "Recommended:" first.
