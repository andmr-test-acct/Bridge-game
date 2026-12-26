# Sandbox handoff

**26 December 2026 · S6 BUILD · `codex/s6-build` · S5 PR B integrated; all requested re-checks green; ready for PR review**

The build started from the latest main at the time, with S4 and the toolbar merged. The user subsequently approved the [revised S6 criteria](../acceptance/S6-landing.md) (5,100 bytes instead of 3,000; nothing cut). S6 is in-progress with AC-S6-01 to 07 built and remains in CI group g with S4. AC-S6-08 is the user's play-test. This session does not open a PR.

## S5 PR B integration — 26 December 2026

Merged latest `origin/main` (PR #145, `60af2fdf4f33672475c2e1fa2ef38bcd71086e1f`) into the previous S6 handoff `e07949f78c2fe8849c632e86c4fcd900fb7b754f`, without rebasing. The published merge commit is `2bac301ac6911b5e56d1d7c205d640cf6429c007` (two parents in that order). Local tested merge `6baa772c12afb9ccd85b8bf9e649be122d768c8f` has the identical tree `361975f0791280d5d244489fb8ec2f41872f8b59`; the connector recreates the commit with its own metadata. No source changes beyond the merge; milestone resolution differs from main only by S6 status and its seven built IDs. S5 remains in-progress with AC-S5-01 to 13 exactly as on main. Both test hooks are retained (S5 getDestroyState fields and S6 getSandboxPictures); no approved tests were changed in the resolution.

### Size on the new merge base — pass

Node v24.24.0, same npm ci/build:single for both builds:

| Measure | Bytes |
|---|---:|
| New merge base (main) | 518,689 |
| Merged build | 523,731 |
| S6 growth | **5,042** |
| S6 allowance | 5,100 |
| Remaining S6 allowance | **58** |
| Overall allowance | 531,000 |
| Remaining overall allowance | 7,269 |

### Post-merge checks

All checks below ran on the identical merged code tree (no later implementation changes). The CI gating selected 7 S6, 10 S4 and 13 S5 automated criteria.

| Command / suite | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `sh tests/acceptance/s06/compare-size.sh` | 1 | 1 | 0 | 0 |
| `npm run acceptance:logic -- tests/acceptance/s06/` | 26 | 26 | 0 | 0 |
| `npx playwright test tests/acceptance/s06/ --project acceptance` | 117 | 117 | 0 | 0 |
| CI-mode S1 (313 logic + 94 browser) | 407 | 407 | 0 | 0 |
| CI-mode S2 (browser) | 27 | 27 | 0 | 0 |
| CI-mode S6 (26 logic + 117 browser) | 143 | 143 | 0 | 0 |
| CI-mode S4 separately (40 logic + 76 browser) | 116 | 116 | 0 | 0 |
| CI-mode S5 separately (97 logic + 42 browser) | 139 | 139 | 0 | 0 |
| `npm run lint` | 1 | 1 | 0 | 0 |
| `npm run typecheck` | 1 | 1 | 0 | 0 |
| `npm run test:coverage -- --maxWorkers=2` | 901 | 901 | 0 | 0 |
| `npm test -- --maxWorkers=2` | 901 | 901 | 0 | 0 |
| AC-S6-08 Manual | 0 | 0 | 0 | 1 pending |

All 975 acceptance executions passed, including the repeated S6 direct and gated runs. Coverage: **82.22% lines**, 82.22% statements, 87.19% branches, 86.15% functions, all configured thresholds passed. Both unit/integration runs passed all 131 files, 901 tests. No test or timeout changes; two unit workers used to avoid the prior CLI timeout contention. CI-mode groups used the repo's frozen runner: `CI=true npm run -s test:frozen -- test:acceptance --only S1,S2,S6`, then S4, then S5. Browser binary was local Chromium 153.0.8010.0 (same major as Playwright's requested 153.0.8010.12); restored the prior ignored TSX launcher because the IPC socket is unavailable. No tracked tooling changes.

The merge is zero commits behind the fetched main SHA above. This report is the only subsequent commit; the final pushed SHA and live GitHub comparison are supplied in the session handoff.

## Earlier S6 build evidence (before S5 PR B integration)

## Commits

| Revision | Published SHA |
|---|---|
| Starting origin/main | `42b57b534c3b052db84ee9f09a2e914785b4db25` |
| Approved earlier-test patch applied alone, folder deleted | `484b79c2d961ed5628c26c3b704b1618a0fdb75b` |
| Implementation | `334a68e5ed5dfba335028ba7a263a7346f8b0d73` |
| Initial size-gate report | `a15095c4eb4790ff4310071675adacca2fffc594` |
| Criteria copied unchanged from `7c5a864abd697a232b5e77847e9dd290cfcfb530` | `4a9deec135dd07d1c6c3861c5293e348fbbd55f7` |
| Size test revision (both 3000s to 5100) | `d476d69112043cd066f5b11de5258e8597bfbe88` |
| Saved-row focus fix, published before regression re-tests | `37d6ffe98a967bb0f4ed9c4b3e426f8281a51f7f` |
| Canvas context guard, published before the final S6 and unit re-tests | `23a5dde6451336825deb277100e5a00c0a5e5932` |

The normal Git push was refused because shell GitHub write credentials are unavailable. The connector recreated commits with identical Git trees; the branch was advanced without force and fetched back. The tested implementation's tree is `5a7c238c2e414efa944df10acf6b3a59afc985ac`. This handoff and milestone status are the next commit; its final published SHA is given in the session handoff.

## Size — pass

`sh tests/acceptance/s06/compare-size.sh`, Node v24.24.0 and npm ci for both commits:

| | Bytes |
|---|---:|
| Base | 507,408 |
| Head | 512,482 |
| Growth | **5,074** |
| Revised S6 limit | 5,100 |
| Remaining S6 allowance | **26** |
| Overall limit | 531,000 |

The original implementation added 5,018 bytes. The focus fix added 44 bytes, and the canvas guard added 12. No agreed feature was cut and no size tightening was attempted.

## Checks

The S6 and general checks below refer to the final code SHA `23a5dde6`. The CI regression suites ran against the published `37d6ffe9` immediately before the 12-byte canvas guard; those suites passed, and the full S6 suite and unit/integration suite were rerun after it. Counts reflect CI gating: only built criteria in S4 and M20–22 were selected.

| Command or suite | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `sh tests/acceptance/s06/compare-size.sh` | 1 | 1 | 0 | 0 |
| `npm run acceptance:logic -- tests/acceptance/s06/` | 26 | 26 | 0 | 0 |
| `npx playwright test tests/acceptance/s06/ --project acceptance` | 117 | 117 | 0 | 0 |
| CI-mode acceptance, S1 logic and browser | 407 | 407 | 0 | 0 |
| CI-mode acceptance, S2 browser | 27 | 27 | 0 | 0 |
| CI-mode acceptance, S4 separately | 114 | 114 | 0 | 0 |
| CI-mode acceptance, M20 | 274 | 274 | 0 | 0 |
| CI-mode acceptance, M21 | 184 | 184 | 0 | 0 |
| CI-mode acceptance, M22 | 101 | 101 | 0 | 0 |
| `npm run lint` | 1 | 1 | 0 | 0 |
| `npm run typecheck` | 1 | 1 | 0 | 0 |
| `npm test -- tests/unit/sandbox/remix-panel.test.ts` | 1 | 1 | 0 | 0 |
| `npm test` (default workers, final code) | 881 | 879 | 2 | 0 |
| `npm test -- --maxWorkers=2` (final retry) | 881 | 881 | 0 | 0 |
| `npm run trace` (including re-check with S6 enabled) | 2 | 2 | 0 | 0 |
| `npm run lessons` | 1 | 1 | 0 | 0 |
| AC-S6-08 Manual | 0 | 0 | 0 | 1 pending |

CI regression commands used `CI=true npm run test:frozen -- test:acceptance --only S1,S2`, then S4, then M20,M21,M22. S3 was not included in the user's revised requested re-test list. The 1,250 acceptance cases passed (S6 26 logic + 117 browser, S1 313 + 94, S2 27 browser, S4 38 + 76, M20 75 + 199, M21 156 + 28, M22 87 + 14). The size gate passed separately. The full S6 browser suite includes the speed checks (the prescribed 1.5 s / 60 ms median / 150 ms median thresholds passed; raw times were not captured).

Earlier failures and fixes:
- The first S6 browser run had one top-bar-height failure (116/117 passed); minimum height of 66 px fixed it.
- Two S2 win-panel tests failed before the focus fix when a saved bridge was opened directly rather than through the row. All 27 passed after the fix.
- The first full unit/integration run was 880/881, with an existing fake-DOM keyboard test failing because its lightweight element lacks canvas methods. The drawing code now tolerates a missing Canvas context; it removes the door picture's test ID through the dataset. The test and its assertions were not edited. The full S6 test suite was rerun after this fix.
- The next default-worker unit run passed 879/881: two existing probe CLI tests timed out under load (3 s child process / 5 s test limits). All 881 passed with two workers, with no test or timeout edits. Trace also passed after enabling S6 (7/7 automated criteria covered, 1 manual).

Environment notes: the Playwright CDN download was unavailable; a local Chromium 153.0.8010.0 binary from the npm Chromium package provided the headless browser. The shell's tsx IPC socket also hit EPERM, so the local, ignored tsx launcher invokes the same installed tsx loader with `node --import tsx` (no tracked tooling changes). The CI runner used the normal two workers and frozen snapshots; stale cache-state files were archived between confirmed-finished runs.

## Implementation and points for Claude

- Two doors, static drawn bridge schematics (one damaged), the list and starter, Carry on in either mode across reload, and focus on return. Row drawing is separate, one queued picture per frame and no new storage reads for pictures. A callback on SandboxStore.load exposes decoded designs to the landing; entries keep their existing shape. Picture cache keys include the design, not the save name. Carry on copies its row's drawing.
- Carry on uses only the sandbox key, checks the 500,000-character storage cap and removes the key when the named save is deleted. It records Destroy it even while its Edit is in Build. The approved zero-writes browser check passed.
- Protected shared files untouched: game.ts, app.ts, level-pictures.ts, toolbar.ts, design-renderer.ts and styles.css. The expected change to testing/test-hook.ts adds getSandboxPictures. No campaign code, campaign assets or level content changed.
- The existing build-owned integration test gets a canvas/animation frame fake and a progress stub. No approved tests altered beyond the first commit's exact patch and the user-approved size-test revision.
- The door illustrations are schematic, not the full-detail mock-up artwork. Review their visual clarity, and check on real iPad/Safari/VoiceOver during AC-S6-08. Check M23's Force Analysis from Carry on in both modes during review.
- Earlier regression runs predated only the final 12-byte canvas guard. The post-merge checks above supersede the earlier S6, S1/S2 and S4 results and include the full S5 automated suite. The new merge-base size measurement supersedes the earlier 26-byte headroom.
