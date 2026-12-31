# Testing Strategy

**Status:** in use. Later changes are dated where they were made.

This project uses test-driven development at two levels:

1. **Acceptance criteria and acceptance tests.** These describe *what* must be true when a milestone is finished. The criteria are written and approved **before** a milestone starts. They are turned into automated tests just before building begins, and those tests fail until the milestone is done.
2. **Implementation tests.** These describe *how* the code works: **unit**, **integration** and **end-to-end (E2E) user-workflow** tests. They are written test-first during the build: write a test that fails, make it pass, then tidy the code.

The acceptance criteria for every milestone are in [`docs/acceptance/`](acceptance/README.md).

---

## 1. Test layers

| Layer | Purpose | Scope | Tool | Location | Written |
|---|---|---|---|---|---|
| **Acceptance** | Proves a milestone meets its agreed criteria | Behaviour at whatever level the criterion describes | Vitest (logic) or Playwright (browser) | `tests/acceptance/mXX/`, `sNN/` | Before the milestone's build starts |
| **Unit** | One function or class on its own | A single module, with no DOM and no other subsystems | Vitest | `tests/unit/` (mirrors `src/`) | Test-first, during the build |
| **Integration** | Several real modules working together | Two or more subsystems with no fakes between them, such as editor, model and cost, or simulation, vehicles and objectives | Vitest (jsdom where needed) | `tests/integration/` | Test-first, during the build |
| **End-to-end (user workflow)** | A complete player journey through the real UI | The built app in a real browser | Playwright | `tests/e2e/` | When a milestone makes the workflow possible, extended in later ones |

### The difference between acceptance and E2E tests
- An **acceptance test** checks one criterion, for example "AC-M4-03: an unbraced square is reported as a mechanism". It might run in Node or in the browser.
- An **E2E workflow test** checks a whole **journey** across features, for example "build a bridge, fail, open the explanation, fix the bridge and pass". It always runs through the real UI. It exists to catch problems where features meet, which single-criterion tests miss.

---

## 2. Process for each milestone

1. **Criteria.** The milestone's file in `docs/acceptance/` lists its criteria with IDs.
2. **Approval gate.** You review and approve them. After that, criteria change only with your agreement.
3. **Encode.** Each criterion that isn't manual becomes a test whose title starts with its ID, for example `it('AC-M4-03: unbraced square is a mechanism', ...)`. These tests are committed while they still fail, and the milestone's status is set to `in-progress`.
4. **Build, test first.** Unit tests come first, then integration tests, then E2E workflow tests as each workflow becomes possible.
5. **Done** means all of the following:
   - every automated acceptance test for the milestone passes;
   - all unit, integration and E2E tests pass;
   - every acceptance test from earlier milestones still passes, so nothing has regressed;
   - the coverage targets in §6 are met;
   - you have signed off the manual checks.

   The milestone's status is then set to `done`.

## 3. Milestone status and CI gating

Main milestones are numbered `M<n>`; the sandbox team's are `S<n>` (criteria `AC-S1-01`, tests in `tests/acceptance/s01/`; agreed 2026-12-23, `docs/sandbox/decisions.md`). The tools treat both alike and list `M` milestones first.

`tests/milestones.json` records each milestone's status as `planned`, `in-progress` or `done`. CI treats each status differently:

| Status | Acceptance tests | Effect on CI |
|---|---|---|
| `done` | Run | **Blocks** if any fail |
| `in-progress`, with a `built` list | Only the built criteria's run | **Blocks** if any fail: those criteria are finished (*revised 2026-12-22*) |
| `in-progress`, no `built` list | Run | Reported, but doesn't block, so you can watch them turn green |
| `planned` | Skipped | None |

A milestone that's in progress can list the criteria built so far, so that only their tests run (the others stay as good as planned until their slice is built). The list goes under a separate top-level `built` key, and every milestone value stays a plain status string:

```json
{
  "milestones": { "M12": "done", "M13": "in-progress" },
  "built": { "M13": ["AC-M13-19", "AC-M13-20", "AC-M13-21"] }
}
```

Only `tools/run-acceptance.ts` reads `built`. A milestone with no entry runs every test, as before. An entry for a milestone that isn't `in-progress`, or an ID that isn't that milestone's own, is an error. The runner selects tests whose titles start with a built ID and a colon (so `AC-M13-2` never matches `AC-M13-20`), by Playwright's `--grep` and Vitest's `-t`, and prints how many it selected. Each slice adds its IDs as it builds them; when the last slice is done, M13 becomes `"done"` and its `built` entry is removed. `npm run trace` still requires a test for every criterion.

Unit, integration and E2E tests always run, and any failure blocks CI.

`npm run typecheck` (`tools/typecheck.ts`) uses the same gating, and leaves out the applied copies in `tests/mNN-updates/slice*/`. Acceptance tests are written before the code they test, so the type check leaves out the acceptance test folders of milestones that aren't `done` yet, including those not yet listed in `tests/milestones.json`. So a test helper that imports code not yet built goes in the milestone's own folder (for example `tests/acceptance/m14/support/`), not `tests/support/`. Vitest still runs those tests. Everything else is always type-checked: the source code, unit and integration tests, test helpers, and the acceptance tests of `done` milestones.

The test-hook contract (`tests/support/hook.ts`) grows by one part per milestone. The unit test that checks the hook against the contract at compile time covers only the parts already built, and is extended as each milestone is built.

## 4. Traceability

- Every criterion ID (`AC-Mxx-nn`) and workflow ID (`WF-nn`) must appear in at least one test title. Criteria tagged `[Manual]` are the exception.
- `npm run trace` produces a report showing each criterion, its tests and their status. CI fails if a criterion belonging to an `in-progress` or `done` milestone has no test. *Revised 2026-12-08: an in-progress milestone with a `built` list must cover its built criteria; the rest are warned about until it's done.*
- Manual checks are recorded as a sign-off checklist in each milestone's acceptance file.

## 5. End-to-end user workflows

These are the player journeys that E2E tests cover. Each one starts in the milestone where it first becomes possible, and is extended as later milestones add features.

| ID | Workflow | First milestone | Extended in |
|---|---|---|---|
| **WF-01** | **Editing session.** Place members with grid snap, switch materials, use the mirror tool, delete, drag joints, then undo and redo the whole session. The design and cost stay correct throughout | M3 | — |
| **WF-02** | **Analyse while building.** Build a truss, open Force Analysis, hover over members, click a joint to see its free body diagram, change the load case and vehicle position, edit the design, and see the analysis update | M4 | M9 (See it) |
| **WF-03** | **Test a bridge.** Build a bridge, run the test, use pause and slow motion, then reset back to build with the design unchanged | M5 | M6 |
| **WF-04** | **First-time player.** First launch, then level 1, build a valid bridge, test it and win. The result screen shows stars, level 2 unlocks, and Next opens level 2 | M6 | M11 |
| **WF-05** | **Progress survives a reload.** Pass a level, reload the page, then check that stars, unlocked levels, the last design and the best design are all restored. This is run on both the hosted build and the single-file build | M6 | — |
| **WF-06** | **Over budget.** Build a bridge that's too expensive and test it. The level fails with an over-budget reason. Reduce the cost, test again and pass | M6 | — |
| **WF-07** | **Learn from failure.** A bridge fails. The banner names the member, and the replay jumps to the failure. Explain gives the correct card, See it opens Force Analysis on the failed joint, then fix the bridge and pass | M7 | M9 |
| **WF-08** | **Getting help.** Reveal hints 1 and 2 (text). Reveal hint 3, accept the confirmation, and trace part of the solution (the first third of the span) from the see-through guide. Reveal hint 4, read "Why this works" (M9), load the full solution into the editor and pass: the stars show semi-solid, and the next level unlocks. Leave the level and come back, clear the loaded design, then pass with a design you built yourself, and the stars you earned turn solid | M8 | M9 |
| **WF-09** | **Pier trade-off.** On a river level, pass both with a pier and without one, and check that the cost and stars reflect each choice | M6 | M11 |
| **WF-10** | **Offline single file.** Open `bridge-game.html` from `file://` with the network turned off, play level 1 to a win, then reload and check that progress was kept | M6 | — |
| **WF-12** | **Build on a tablet** (iPad emulation). Pan and zoom with two fingers, drag-place a truss including joining onto a member's span, delete with the toolbar button, then undo and redo. The design and cost display stay consistent | M12 | — |
| **WF-13** | **From the opening.** Pass level 1; Continue then names level 2, also after a reload | M20 | — |
| **WF-14** | **The grid.** The grid message, the grid menu and a piece on the chosen grid | M20 | — |
| **WF-15** | **Results.** Test in slow motion, read your best, go on, and come back for less | M20 | — |
| **WF-11** | **Full campaign.** Starting from a fresh profile, pass levels 1 to 10 in order by loading each reference solution through the UI. Every level unlocks in turn and no errors occur | M11 | — |

## 6. Conventions

- **Browser font:** Playwright launches Chromium with `tests/support/fonts.conf`, which maps `system-ui` and `sans-serif` to DejaVu Sans, a wide font, on every machine. The app's own font is `system-ui`, which resolves differently on each machine (it did on a laptop and on the CI runner), and a layout that fits a narrow font can overflow a wide one. Check layout in the pinned font, not in your own.
- **File layout:**

  ```
  tests/
    unit/          mirrors src/ (e.g. tests/unit/physics/static/stiffness.test.ts)
    integration/   by subsystem pair/group (e.g. editor-cost.test.ts, sim-objectives.test.ts)
    acceptance/    m02/ … m34/, s01/ … s20/  (one folder per milestone)
    e2e/           wf01-editing.spec.ts …
    fixtures/      designs/*.json, levels/*.json with hand-calculated expected values
    milestones.json
  ```
- **Commands:**

  | Command | What it runs |
  |---|---|
  | `npm test` | Unit and integration tests |
  | `npm run test:acceptance` | Acceptance tests, filtered by milestone status. `-- --only M8,M9` runs just those milestones; `-- --ids AC-M13-01,AC-M9-13` runs just those criteria's tests, still gated (a planned milestone's IDs, and an unbuilt ID of an in-progress milestone, are skipped and named); `-- --resume` skips milestones that already passed on this commit with a clean tree (after a run died). It builds once, prints the time of each milestone, and records each one in `.test-cache/runs.jsonl` |
  | `npm run test:e2e` | Playwright workflow tests |
  | `npm run test:determinism` | Same physics on every device: the stored frame fingerprints in Chromium and WebKit (`--project chromium` for one). Run it when `src/core` or `src/physics` changes; CI's Determinism workflow runs it on a ready pull request that touches them |
  | `npm run trace` | The traceability report |
  | `npm run test:all` | Everything. Locally it's rarely needed: see §7 |
  | `npm run test:frozen -- <script> [args]` | Runs an npm script on a frozen copy of the last commit (`.test-cache/frozen/`), with its own builds, logging to `.test-cache/logs/` between a START and an EXIT line. For any run over about 2 minutes (§7) |
  | `npm run test:status` | The latest frozen run: still running, finished (exit code) or died (process gone, or the machine restarted), its last lines and the failing tests so far |
  | `npm run failures -- <log>` | Every failing test in a log, once each. CI writes this list to a failing job's summary |
  | `npm run probe -- <level-id>` | What the physics does with a level and a design: cost, static worst case, simulation outcome, first failure and diagnosis card. Options `--design <file>`, `--wrong <id>`, `--heavier <factor>`, `--margin`, `--level-file <file>`, `--json`. Run it before writing any number into a criterion |
  | `npm run acceptance:logic` | Every acceptance test that runs in Vitest, with no filtering by status. Useful while working on a milestone |
  | `npm run acceptance:browser` | Every acceptance test that runs in Playwright, with no filtering by status. Set `BRIDGE_SKIP_BUILD=1` to reuse existing builds instead of rebuilding, and `BRIDGE_FAST_FAIL=1` for short waits (2 s, 20 s a test) when checking that new tests fail for the right reason |
- **Environment variables for browser tests:** `BRIDGE_WORKERS=<n>` sets the number of Playwright workers (default 2); `BRIDGE_REAL_CLOCK=1` turns the fake clock off; `BRIDGE_SKIP_BUILD=1` and `BRIDGE_FAST_FAIL=1` as above.
- **Test hook contract:** `tests/support/hook.ts` defines the shape of `window.__bridgeTest` that the tests rely on. Each milestone extends it, and the app must implement it in test builds.
- **Determinism:** tests never depend on wall-clock time or unseeded randomness. The simulation runs on a fixed timestep. Browser tests used to wait for each run in real time (about 15 s a crossing); since 2026-12-07 they use a fake clock (next point).
- **Fake clock** (decided 2026-12-07, `docs/test-speed-measurements.md`): `useTestBuild()` installs Playwright's clock in every test's page. Time flows as normal, so nothing else changes, until a helper that waits for a run (`runTest`, so also `failFixture` and `passWithReference`) runs it forward quickly with `fastForwardUntil` (`tests/support/clock.ts`). The game steps the same fixed frames from the time between animation frames, so results and replays are identical; they arrive about twice as fast overall. A file whose criterion is about real-time playback opts out with `useTestBuild({ realClock: true })`. M14's scenery clock (`setSceneryClock`) and effects driven by simulation frames don't depend on it.
- **Workers:** Playwright runs 2 spec files at a time locally and, since 2026-12-22, in CI (a public repository's machines have 4 CPUs; if the repository goes private they have 2, so measure again; numbers in `docs/test-speed-review-2026-12-22.md`). The tests in one file run in order on one worker; tests must not share state.
- **Layout and measured values** use tolerances, not exact equality. Test support code doesn't copy app logic; where it must, a guard test compares the copy with the app (as `ui-only-view.spec.ts` does for `initialView`).
- **Browser tests read state, not pixels.** They inspect game state through a test hook, `window.__bridgeTest`, which only exists in test builds. Screenshot comparisons are avoided because they tend to fail randomly.
- **Physics oracles:** physics tests compare against values worked out by hand or with an independent method, stored next to each fixture with its tolerance.
- **Coverage targets:**
  - at least 90% of lines for `core/`, `physics/`, `scoring/`, `learning/diagnosis/`, `validation/` and `sandbox/`;
  - at least 80% of lines overall, measured by unit and integration tests together.
- **Who can change what:**
  - Acceptance criteria and their tests change only with your approval.
  - I can change implementation tests as the code is refactored, as long as they keep covering the same behaviour.
- **Defects:** every bug fix starts with a test that reproduces the bug. It's an integration test, or an E2E test if the bug was in a user workflow.
- **Size limits** (agreed 2026-12-24): the overall limit is `SIZE_LIMIT` in `tests/support/size.ts` (AC-M14-27). A new slice's size test also has its own growth limit, measured from `main`. The next slice's build then changes that test to check only the overall limit (`expectWithinSizeLimit`).

## 7. Running tests while building (decided 2026-12-07)

Measured in `docs/test-speed-measurements.md`. A full local run took about 37 minutes, and in M13b more than half the test time went on runs that died, went stale or were killed. These rules keep local runs short and their results trustworthy. CI's single run when a PR is marked ready is the full regression.

1. **Scope check before any run over about 2 minutes.** Write one line: the last green commit for that stage (`.test-cache/runs.jsonl`, or the last report), what `git diff --stat <green>..HEAD` touched, and the tiers you'll run.
   - `src/`, `tools/`, a build or config file changed: unit and integration tests (`npm test`), lint and types, the slice's criteria (`npm run test:acceptance -- --ids …`), and every earlier milestone whose tests read what changed (grep `tests/` for the `data-testid` values, hook methods and helpers involved; run those milestones with `--only`). A change to shared layout or styles touches most browser milestones: run them all.
   - **A physics change** (`src/physics/`, `src/core/trig.ts`, vehicles, materials, anything that moves a last digit): also run `--only M13,M14`. They compare results exactly with older builds (AC-M13-23, AC-M14-28 and their fixtures), so a last-digit change fails them, and the same-physics build (2026-12-17) missed this locally and found it only in CI. Also run `npm run test:determinism`, and `calibrate-check` once (about 15 minutes, tracked) to see whether any level's cost moved. Re-recording a fixture needs the user's agreement.
   - **A pack-only change** (agreed 2026-12-18, architecture decision 28 in `docs/architecture/2026-12-level-packs.md` §4; the `--pack` options arrive with M18a1): only files in one pack's folder (`src/levels/<pack>/**`), its fixtures (known designs, wrong attempts, its determinism fingerprints file) and its milestone's tests changed. Run: `npm test`; `npm run validate-levels -- --pack <p>`; `npm run lessons -- --pack <p>`; `npm run test:acceptance -- --only <the pack's milestone>` (M18 for the world pack); `npm run build:single` and the size spec (AC-M14-27); `npm run test:determinism` (the pack's fingerprints); and `calibrate-check --pack <p>` (tracked) only when a level's reference, materials or geometry changed. No earlier milestone needs re-running. **It is not pack-only** if it touches the core tables (materials, vehicles, restricted runs), the level or design schema, `src/levels/packs.ts`, physics, the renderer or the UI (`game.ts`, `screens.ts` and the like): then the rules above apply.
   - Only tests or test support changed: `npm run trace` and the milestones whose files changed.
   - Only docs changed: nothing.
   A full local `npm run test:all` needs a stated reason.
2. **Failures first.** Run the slice's own criteria and the milestones most likely to break first, and fix what fails before running the rest.
3. **Long runs** (over about 2 minutes) go through `npm run test:frozen -- <script> [args]`, started as a tracked background task (Bash `run_in_background`, or keep a Monitor armed until it ends). **Never `nohup` or `setsid`:** an untracked process dies about 5 minutes after the chat goes idle (measured). Before saying a run is going, check `npm run test:status`; after a restart, re-run with `--resume`.
4. **One run at a time,** and don't rebuild or edit while a run that isn't frozen is going.
5. **A draft PR's checks aren't green CI.** A draft runs only the quick `test` job; the heavy jobs show as skipped.
6. **Flaky tests:** a test that fails and then passes with no code change goes in the hand-over note. A test flaky twice gets fixed (with the user's agreement if it's an approved test).
7. **Test cost note at each hand-over** (five lines in `docs/BUILD-SESSION.md`): local test minutes; minutes lost, by cause (died, stale, late failure, CI-only failure); CI wall time; the slowest new tests; one lesson. Lessons go to `docs/LESSONS.md`.
8. **Review:** every three milestones, or when CI takes over 15 minutes or a local tiered run over 10, a short test-speed review starts from `.test-cache/runs.jsonl`, the hand-over notes and CI's job times.
