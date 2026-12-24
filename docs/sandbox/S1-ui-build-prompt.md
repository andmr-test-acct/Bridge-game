# S1 UI build session

Start a fresh Codex **build** session on `codex/sb-ui-build` from the latest fetched `origin/main`. Record the full SHA. First verify user approval and merge of the reviewed UI tests, including Claude's AC-S1-21 guard, and the merged builds for M20a/b, M21, M22 and S1 (b) (#116). Flag missing prerequisites to Claude.

Read AGENTS.md (Sandbox milestone), CLAUDE.md, the sections AGENTS names, docs/sandbox/decisions.md and STATUS.md, docs/TESTING.md §§6–7 and docs/acceptance/S1-sandbox.md, including Q1–Q5, the earlier criteria table and re-tests. Read the M22 contract, M20 opening, toolbar and results criteria, the S1 specs and fixtures, and M21's notice rules. Check that Claude has reconciled the approved M20 exact button list with revised AC-M20-02. Leave earlier tests to Claude.

## Build the approved UI only

Implement AC-S1-14 to 22 as one slice. Use your own unit and integration tests under tests/unit/sandbox/ and tests/integration/sandbox/. Add screens and scoped CSS under `src/ui/sandbox/`. Q1 permits only these shared changes, each reviewed by Claude.

| File | Allowed change |
|---|---|
| `src/ui/opening.ts` | Remixes immediately after Sandbox and its callback |
| `src/ui/screens.ts` | Mount, update and remove the panel and show M22's message |
| `src/ui/toolbar.ts` | Cost alone for a named sandbox save |
| `src/app.ts` | Browser history and Back connection if needed |

Use slice (b)'s catalogue and startOptions, Game.campaignView, Game.sandboxStore and M22 navigation, automatic writes and Game.sandboxMessage. Keep the campaign notice separate. Observe the DOM conventions in tests/acceptance/s01/ui.ts. Preserve direct Sandbox access, offer Road on world copies where available, name once and confirm each delete by ID. No new save format, storage route or campaign writes. Preserve progress, its corrupt copy, guide, grid and legacy sandbox.

Leave src/game.ts, shared CSS, test hooks, configuration, all other shared files, physics, levels, approved criteria and tests, Claude's guards, decisions and reviews alone. Claude owns tests/milestones.json and CI. Stop and report any scope or test conflict with evidence. Never relax a check to pass it.

## Accessibility contract and campaign protection

The approved browser tests find controls by role and accessible name. Keep these conventions from `tests/acceptance/s01/ui.ts`.

- Give the opening a `button` named exactly **Remixes**.
- Expose the panel, each form and each confirmation as a `dialog` or `alertdialog`.
- Give each save a `group` whose accessible name includes its ID (such as `s1`) and its name or status. Provide **Open**, **Rename** and **Delete** buttons. For unreadable or newer saves, only confirmed deletion is available.
- Name each level button after its level. Use four `radio` controls named **Empty**, **Road**, **Best** and **Last**. Give the name `textbox` a visible label containing “name”.
- Start the creation button's name with **Create** or **Save**, the rename button's with **Rename**, and the deletion confirmation's with **Delete** or **Confirm**. Start the navigation and cancellation button names with **Back** and **Cancel** respectively.
- Show failures in a visible live region using `role="alert"`, `role="status"` or `aria-live="polite"` or `"assertive"`. Include the store's reason verbatim in the region's text.
- Keep the existing `data-testid` values `hud-cost`, `hud-budget`, `hud-bar`, `hud-left` and `hud-over-budget`.

Claude's AC-S1-21 check in `tests/acceptance/s01/ui-campaign.spec.ts` records every storage write, removal and clear. It allows changes only to keys beginning with `bridge-game.sandbox.` and M21's start-up write and removal of `bridge-game.probe`.

## Checks

Run S1 directly before and after building, since the gate skips unbuilt IDs. Follow TESTING §7 for frozen runs, one at a time.

```sh
npm run acceptance:logic -- tests/acceptance/s01/
BRIDGE_FAST_FAIL=1 npx playwright test tests/acceptance/s01/ --project acceptance
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run trace
npm run acceptance:browser
npm run test:e2e
```

Check the S1 types separately while typecheck skips them. Check 80% coverage for screens and 90% for sandbox logic. Run all browser milestones for shared layout, including M20a/b, M21 and M22. Include Claude's full campaign journey and guards, wf05-reload and iPad landscape touch. Use M20's wide font at both mouse sizes and both DPR 2 touch sizes. If the registry changes, also run M2. No physics, calibration or lesson run for this scope.

Q2 allows **12,000 bytes of growth**, including the first use of (b). The revised AC-M14-27 overall limit is **470,000 bytes**. Fetch main and compare `git merge-base HEAD origin/main` with the tested build commit. Use the same Node version, `npm ci` and `npm run build:single` on each. Record both full SHAs, non-zero byte counts for dist-single/bridge-game.html and the difference. Refresh if the base moves. Report either overrun to Claude and the user.

Update STATUS.md with evidence and open items. Supply the single file and [manual checklist](S1-ui-manual.md) for separate laptop and real iPad sessions. Commit and push only the build branch. Give full starting and pushed SHAs for Claude's review. No PR. Await recheck of any must-fix items and user approval.
