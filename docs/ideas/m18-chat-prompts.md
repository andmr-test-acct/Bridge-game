# M18: prompts for the next two chats (2026-12-19)

Paste each block into its own new chat. The criteria for all of M18 (AC-M18-01 to 45) are approved and on `main` (PR #55, merge `0550127`). The tests for M18a1 and M18a2 are written. Nothing is built.

| Chat | Branch | Task |
|---|---|---|
| 1. Build M18a1 | `claude/bridge-m18a1-build`, created from the latest `main` | Build the level-pack foundation (AC-M18-01 to 08) in `src/` and `tools/` |
| 2. Tests for M18b1 | `claude/gallant-goldberg-0pilmn` (the planning branch; level with `main` plus one handoff commit as of 2026-12-19) | Write the failing tests for AC-M18-16 to 21 |

If a chat is given a different branch name by its environment, it should say which branch it is on and carry on there. The two chats touch different files (chat 1: `src/`, `tools/`, `tests/milestones.json`, `docs/BUILD-SESSION.md`; chat 2: `tests/`, the criteria file, `docs/PLANNING-SESSION.md`), so they should not collide. Each should merge `main` into its branch before it starts and before it pushes.

## Chat 1: build M18a1

```
You are a BUILD chat for the bridge game. Work on branch claude/bridge-m18a1-build, created from the latest main (if your environment gave you another branch, say which and use it). Task: build slice M18a1 (the level-pack foundation, AC-M18-01 to 08) of the "Bridges of the world" pack (M18). Build nothing else: no stone, no level, no card.

Read first, in this order, narrowly (grep the criteria file, don't read it whole):
1. CLAUDE.md, docs/BUILD-SESSION.md (the rules for a build session), docs/TESTING.md (process, gating, the pack-only change rule in §7).
2. docs/acceptance/M18-real-bridges.md: the Status line, "Slices", "Calibration notes", then the whole "M18a1" section (decisions, Conventions including the dated clarifications, criteria AC-M18-01 to 08, "Implementation tests expected", "Build notes", "Manual sign-off"), and "What the build chat re-runs".
3. docs/architecture/2026-12-level-packs.md (the pack registry design; the user's decisions 23 to 28).
4. The tests you must make pass: tests/acceptance/m18/ (the M18a1 files: packs, guard, unlocking, flow, toolbar, tools, build, level-select, result-panel, toolbar.spec, size), tests/support/hook-m18.ts, tests/support/m18-packs.ts, tests/acceptance/m18/support/, tests/fixtures/m18/. Do NOT build M18a2's criteria (AC-M18-09 to 15); leave its tests failing.

How to work:
- Set M18 to in-progress in tests/milestones.json with a `built` list that names only the AC-M18-01 to 08 criteria as their tests pass (see TESTING.md §2 and §3). Do not mark it done; the user signs off.
- Test-first: unit, then integration, then the acceptance tests. Merge tests/support/hook-m18.ts into the test hook as BUILD-SESSION.md says.
- Before starting, grep tests/ for the data-testid values, hook methods and helpers the slice changes (level-pack, level-pack-title, level-pack-lock, result-pack-opened, level-pack-label, the toolbar) and list the earlier tests that may break. The main ten levels and their toolbar must not change.
- Approved criteria and acceptance tests change only with the user's agreement; if one looks wrong or untestable, stop and tell the user with a proposed change, marked "Revised YYYY-MM-DD". Update the criteria file in the same commit as any code change it describes (lesson 7).
- The "Build notes (M18a1)" ask for a test-only pack override for the tools (AC-M18-07), replacing the source-reading check in tests/acceptance/m18/packs.test.ts. You may change that one test; say so.
- Single file: the build must stay at most 313,000 bytes (size.spec.ts); compact references are part of AC-M18-08.
- Never write the designs of levels 9 and 10 (the-canyon, last-crossing) in any document. Probe before you promise: npm run probe -- <level-id>.
- Verify: npm run lint, npm run typecheck, npm test, npm run trace, then only the slice's criteria (npm run test:acceptance -- --ids AC-M18-01,...,AC-M18-08) and the earlier milestones it touches (--only M13,M14, per "What the build chat re-runs"). No full test:all locally; CI's ready run is the full regression. Run anything over about 2 minutes with npm run test:frozen as a tracked background task.
- Git: commit often on your branch, with the attribution lines your session gives you, and push. Merge main into your branch if it moves. Open a PR only when the user asks, as a draft; mark it ready only when the local checks pass. Before merging, check main hasn't moved since the checks passed.
- Keep docs/BUILD-SESSION.md ("Current build") up to date and push whenever you finish a task or the user decides something, so a fresh chat can continue from it alone.
- When done: summarise results with the five-line test cost note (TESTING.md §7), list the manual checks for the user (what to look for, concretely), and send them a single-file build (npm run build:single, then dist-single/bridge-game.html).
Model: Sonnet at medium effort; switch to Opus for the physics or for a failure that resists two attempts.
```

## Chat 2: tests for M18b1

```
You are a PLANNING chat for the bridge game (CLAUDE.md "Planning chat"). Work on branch claude/gallant-goldberg-0pilmn (merge main into it first). Never change src/. Task: write the failing acceptance tests for slice M18b1 (AC-M18-16 to 21: bridge cards, "About the real bridge", the bridge book, "Bridge book" in place of Next at a pack's last level, and the Stone viaduct). Do not start M18b2.

Read first (narrowly): CLAUDE.md; docs/PLANNING-SESSION.md ("Start here"); .claude/agents/test-writer.md; docs/TESTING.md. In docs/acceptance/M18-real-bridges.md: the Status line, "Calibration notes", the M18b1 section (Goal, Conventions, criteria AC-M18-16 to 21, "Implementation tests expected", "Manual sign-off (M18b1)"), "Earlier criteria and tests that M18b affects" (M18b1 rows: AC-M18-05's Bridge book revision, AC-M18-14's Next level), "What the build chat re-runs (M18b)", and "Pass 2 probes (M18b)". Card facts come only from docs/ideas/m18-bridge-facts.md; tests must not pin facts marked "to source" (Hayden, Charles Bridge "why") or card text marked "check in play-test", only the structure, the verified items and the titles. Look at the M18a1 and M18a2 tests and helpers you build on: tests/acceptance/m18/, tests/acceptance/m18/support/, tests/support/hook-m18.ts, hook-m18a2.ts, tests/fixtures/m18/, tests/m18-updates/README.md.

Then run the test-writer agent (Sonnet, medium) for M18b1, with these rules:
- Tests and fixtures only. Tests must fail now for the right reason (feature missing). Check with a short timeout and only the new files; do not run the full suite.
- Helpers that import unbuilt code go in tests/acceptance/m18/support/, never tests/support/ (TESTING.md §3: tools/typecheck.ts skips unfinished milestones' acceptance folders). Replacement copies of earlier tests go in tests/m18-updates/ (the type check skips them until M18 is done); keep each copy's meaning, mark changed lines "// M18b1 revision", and update the README there.
- Browser tests use the fake clock (tests/support/clock.ts); prefer logic tests; never wait in real time.
- The Stone viaduct's numbers (reference $9,288, budget $11,900, stars $10,300 / $8,700, the 18 m span, two piers, Road and Stone, a car) are in the criteria with "Probed" notes. Verify any design fixture you write with npm run probe -- --level-file <file> --design <file> --margin on a scratch copy that has the stone entry added (never committed), or say it is unverified.
- Never write the designs of levels 9 and 10 (the-canyon, last-crossing).
- Measure each new file's CI time against the slice's CI budget.
- Commit small, push to claude/gallant-goldberg-0pilmn with the attribution lines your session gives you; merge main if it moves; no force-push. Open a PR only when the user asks, as a draft; mark ready only when lint, typecheck and npm test pass locally, and merge only if main has not moved since the checks passed.
- Update docs/PLANNING-SESSION.md ("Start here") when you finish and push.

Final report to the user, about 40 lines: tests per criterion, which fail and why, the replacement copies, measured CI time vs budget, and numbered questions (each with a recommendation) for anything ambiguous or untestable as written.
```
