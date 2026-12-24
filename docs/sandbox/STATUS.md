# Sandbox handoff

**2026-12-24 · S1 slice (b) build · Awaiting Claude's review**

| Revision | SHA or branch |
|---|---|
| Branch | `codex/sb-b-build` |
| Approved criteria AC-S1-09 to 23 | `721c4f028da78cc4285f907e33c5964baf0b5178` |
| Approved slice (b) tests, PR #112 | `efdff970c06b4a4322f63d65c23f2773041bcaa6` |
| Starting origin/main with M21 and M22, PRs #114 and #115 | `ba201350aee25181ffc1f14f3bc841efb603a53d` |
| Last code change and tested build | `7a57618aa226b25c3043bd142c4c2c216d76cf7f` |

The handoff commit changes only this file. The session summary gives its full pushed SHA for review.

## What changed

- AC-S1-09 to 13 are built and listed in `tests/milestones.json` with the owner's authorisation. S1 stays in progress. The only approved test change is SF1, the type import and `satisfies CampaignView` on the fake. Its shape matched M22.
- Both calls check current access and stars through M22's view. The catalogue preserves the original pack order and numbering. Only an eligible selection asks for Best and Last.
- The store and starting choices share the scenario field list and material rules in `save-format.ts`. Lay road runs in an empty editor on the scenario without the campaign pack. Each successful choice carries its own copy of the source fields needed by the store, including the original materials, and its own design.
- `checkImport` checks the design with empty key and JSON strings for steps 1–5. Only `SandboxStore.create` allocates an ID and checks the complete save with the real name. Its refusal goes back to the caller. The UI will display it in the later slice.
- Four new unit tests cover access changes, independent copies, individual refusals and a reported success with no road. Each failed before its implementation. No game wiring, new storage access or UI.

## Evidence

The only readers of the two entry points before the build were S1's catalogue tests and starts helper. The registry change also requires M2. No shared layout or physics change.

| Check | Passed | Failed | Skipped |
|---|---:|---:|---:|
| S1 logic on base, including six guards | 262 | 44 | 0 |
| S1 Playwright build checks on base | 2 | 0 | 0 |
| S1 logic after implementation, including six guards | 306 | 0 | 0 |
| S1 Playwright build checks after implementation | 2 | 0 | 0 |
| Unit and integration | 820 | 0 | 0 |
| Unit and integration with coverage | 820 | 0 | 0 |
| S1 through the gate, logic and build | 308 | 0 | 0 |
| M2 through the gate, logic and browser | 39 | 0 | 0 |
| AC-M14-27 single-file check | 1 | 0 | 0 |

On the base all 44 failures were slice (b) assertions against the stubs. Both direct S1 runs used `npm run acceptance:logic -- tests/acceptance/s01/` and `BRIDGE_FAST_FAIL=1 npx playwright test tests/acceptance/s01/ --project acceptance`. The registry was updated after the direct checks passed. Tracked frozen runs on the build commit passed for `npm test`, `npm run test:coverage` and `npm run test:acceptance` with `--only S1` and `--only M2`. S1 passed 306 logic and two build tests. M2 passed 27 logic and 12 browser tests.

Line coverage reached **98.28%** in sandbox logic (90% required), 100% in both new entry points and 81.44% overall. Lint, typecheck and trace passed. Trace found 13 of 22 automated S1 criteria covered. The remaining nine and the manual check belong to the UI. Typecheck skips s01, so a separate `tsc` run passed with a temporary config extending the project and including `tests/acceptance/s01/**/*.ts` and `src/**/*.d.ts`.

Two setup retries were needed. Typecheck initially reported `listen EPERM` on the tsx pipe and passed with local pipes permitted. The extra AC-M14-27 check initially reported `No build record` with `BRIDGE_SKIP_BUILD=1` in a fresh worktree. Running with Playwright's normal global setup passed and reproduced the same byte count.

## Clean single-file builds

After fetching main, `git merge-base HEAD origin/main` matched origin/main. Both clean worktrees used Node v24.22.3, `npm ci`, then `npm run build:single`. Both files were non-empty.

| Revision | dist-single/bridge-game.html |
|---|---:|
| Merge base `ba201350aee25181ffc1f14f3bc841efb603a53d` | 412,292 bytes |
| Build `7a57618aa226b25c3043bd142c4c2c216d76cf7f` | 412,287 bytes |

**Difference −5 bytes.** Sharing the scenario and rules helpers changed the bundled store code slightly. The choices have no game caller yet. Q2 allows at most zero growth for (b). The revised overall cap is 470,000 bytes. The 12,000-byte allowance belongs to the UI.

## Cost and next step

- About seven minutes of local checks including clean builds.
- Under a minute lost to setup retries.
- No PR or CI run.
- The four new unit tests took 14 ms together. The slowest new acceptance file was usable starts at 39 ms in the direct run.
- Let Playwright create its build record before reusing a single-file build.

No open questions or manual checks for this logic slice. Claude reviews the exact pushed SHA. Fix any must-fix findings on this branch, then wait for recheck, approval and merge. UI tests and the UI build each need a separate session after the prerequisites including M20b merge.
