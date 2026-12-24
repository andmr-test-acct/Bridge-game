# Sandbox handoff

**2026-12-24 · S1 Remixes Back fix · Claude review on `codex/sb-fix-build`**

| Revision | SHA |
|---|---|
| Starting `codex/sb-fix-build` | `f829258a6d69c98fb2addf7f2bb3f5bf1f9e1963` |
| Fast-forward merge from `claude/modest-babbage-mbzc29` | `0490e9af6990e7102b2b76016dbc24117d3f877b` |
| Test-first commit | `e9ab98724c3a7212f73ca2dc3be9f86385047deb` |
| Tested implementation | `e0c3c0db3b7ec8bad06e5848b81eb59d2c5d480c` |
| Merge base with `origin/main` for the size comparison | `daecc8ddd448d3bd1b6de9ef5325a5f146a81c9a` |

Back and Cancel dismiss the current Remixes layer and restore focus immediately. The same dismissal handles the browser’s Back. When a button has already dismissed a layer, the resulting history traversal only updates the history position. The regression reproduces the iPad viewer’s no-op history calls. Before the fix, one test ran and failed because the Remixes list was still visible after tapping Back. The two new browser tests pass with the fix and cover discarded edits, restored focus and repeated opening and dismissal with working history.

## Verification

The browser runs used standalone headless Chromium 158 with the project’s DejaVu Sans configuration. The managed browser blocked the two offline `file://` checks, which passed in standalone Chromium. The existing Escape and browser Back checks passed.

| Suite | Logic passed | Browser passed |
|---|---:|---:|
| S1 | 313 | 92 |
| M20 | 75 | 199 |
| M22 | 87 | 14 |
| M2 | 27 | 12 |

The combined acceptance run took 10m 53s. Its M2 logic run hit a Vitest worker timeout after the tooling assertions passed. All 27 M2 logic checks passed on a separate 2m 32s run with `--no-cache`, including lint, typecheck, unit and integration tests, and trace. An earlier run on a superseded implementation stopped after 6m 21s. The two new browser checks took about two seconds each.

Clean single-file builds on Node v24.22.3 with `npm ci` measured 418,730 bytes at the merge base and 420,178 bytes with the fix. Growth was 1,448 bytes against the 2,000-byte allowance. The build also passed the existing size spec and the 470,000-byte ceiling.

Claude to review the pushed branch. The real-iPad check in the Claude app remains part of AC-S1-23. Tap Back from the list, then try Back or Cancel from each form and check where focus lands.
