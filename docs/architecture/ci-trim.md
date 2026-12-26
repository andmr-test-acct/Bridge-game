# Trimming CI on pull requests

*Proposal, 2026-12-26. Awaiting the user's decisions. Nothing in `ci.yml` or the tests is changed by this note.*

**Question.** Every ready PR runs all eight acceptance groups, e2e and the builds, even when it touches only the sandbox. Can a PR run only what its change can break, with the same safety?

**Answer.** Yes, with a small script that maps the changed paths to milestones, a fixed smoke set, and a full run on `main` after each trimmed merge. Recommended: option B below.

## What was measured
- PR #144's last full run (`gh api …/actions/runs/51955283793/jobs`): 10 jobs, about **69 job-minutes**, 24 minutes' wall time. One group (M5, M11, M13, M23) took 24 minutes; the other seven took 1.3 to 9.5. So wall time is set by the slowest group picked, not by how many.
- Coupling (`git grep` on `origin/main`): campaign files that import sandbox code are `src/game.ts`, `src/ui/screens.ts`, `src/storage/campaign-view.ts` and `src/testing/test-hook.ts`. Acceptance tests that import sandbox code are only in `m22`, `s01`, `s03`, `s04`, `s05`, `s06`.
- `tools/run-acceptance.ts` refuses `--only` with `--ids` together (line 42), so the smoke set is its own `--only` list.

## 1. Path rules
| Changed paths (all files in the PR) | What runs |
|---|---|
| Only `docs/**`, `**/*.md`, `.claude/**` | Nothing (today's `paths-ignore`) |
| Only `src/sandbox/**`, `src/ui/sandbox/**` (including its `.css`) | `test` job, e2e and builds, M22 and S1 to S6, and the smoke set |
| Only `tests/acceptance/<m>/**` and that milestone's fixtures | `test` job and milestone `<m>` |
| Anything else: `src/physics`, `src/core`, `src/levels`, `src/game.ts`, `src/app.ts`, `src/ui/*.ts`, `src/ui/styles.css`, `src/render/**`, `src/testing/test-hook.ts`, `tests/support/**`, `tests/milestones.json`, `tools/**`, configs, `package*.json`, workflows | The full run, as today |

The rule is an allow-list: a path not named in the first three rows means the full run. A new folder is full until someone adds it.

## 2. The smoke set
`--only M2,M6,M21` (scaffold, game loop, save resilience; about 3 minutes, estimate from `docs/test-speed-measurements.md`: M2 52 s, M6 56 s, M21 not yet timed), plus the e2e job (2.2 minutes in #144), which already covers the campaign, reload and the tablet (wf05, wf11, wf12). It catches a sandbox import breaking start-up, a broken menu or level select, and a clash in saved progress. Size is covered by M22's size spec.

## 3. Safety net
A push to `main` today runs only `test`. Proposed: when the merged PR's run was trimmed, the push to `main` runs the full set (nobody waits for it). A failure there is handled like a red PR: the next chat fixes it first or reverts the merge, and no play-test starts from a commit without a green full run. A weekly schedule is not proposed: `calibrate.yml` already records (decision 5) that an unattended failure goes unseen. A `full-ci` label, or `workflow_dispatch`, forces the full run on any PR.

Note that `deploy.yml` publishes on every push to `main`, so a break the trimmed run missed is live until the full run on `main` fails and is fixed. Option C closes that.

## 4. Implementation
- A `plan` job runs `npx tsx tools/ci-plan.ts origin/${{ github.base_ref }}...HEAD`. It prints JSON: `{ full: bool, milestones: string[] }`. The `acceptance` matrix is built from it with `fromJSON`, keeping today's eight groups and dropping milestones not picked (an empty group is skipped). A script rather than `dorny/paths-filter`, because the rule needs "all files in the allow-list", which filters express badly, and a script can be unit-tested.
- `tests/unit/tools/ci-workflow.test.ts` changes (with the user's agreement, since AC-M10-15 is approved): the job list becomes `plan, test, acceptance, e2e`; the group check reads the groups from `tools/ci-plan.ts` instead of the YAML. New `tests/unit/tools/ci-plan.test.ts`: one case per table row, and "an unknown path means full".
- Saving per sandbox PR (estimate): about 69 down to about 20 job-minutes; wall time about 8 to 24 minutes down to about 6. The repository is public (test-speed review, 2026-12-22), so minutes cost nothing; the gain is waiting time.

## 5. Risks
- **Shared test helpers.** A sandbox test may lean on `tests/support/**`; a change there is in the full row, so it can't slip through.
- **`tests/milestones.json`** changes gating for every milestone: always full.
- **"Merge only what was tested."** A trimmed run is only valid for the paths it was trimmed for. If `main` moves after the checks pass, update and re-run as today; the plan is recomputed from the new diff.
- **The sandbox reaching outward.** If sandbox code starts changing shared state (new `localStorage` keys, styles outside its `.css`), the smoke set may miss it. The full run on `main` is the backstop.

## Options
1. **A. Leave CI as it is.** No work; about 69 job-minutes and up to 24 minutes' wait per PR.
2. **B. Path script, smoke set, full run on `main` after a trimmed merge.** About 120 lines of script and tests; a revision to AC-M10-15. **Recommended**: the allow-list makes the risky case the default, and nothing reaches a play-test without a full green run.
3. **C. As B, and `deploy.yml` waits for that full run on `main`** (`workflow_run`). Closes the gap where a break is live for 25 minutes; costs a slower deploy after every merge and a change to AC-M2-16's workflow.
