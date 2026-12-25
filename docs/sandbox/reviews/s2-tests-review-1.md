# S2 tests: Claude's review 1

Branch `codex/s2-tests` at `ccab351`, base `main` `68d2c25`. Reviewed 2026-12-25.

## Verdict
No must-fix items. The criteria are unchanged from the approved `c547338`.

## What I checked
- **Part 1** (`a47e4a5`, 38 setup titles through `openFreeBuild`): these must pass on today's game. In CI mode on this container, every affected criterion passes: M2, M6, M7, M8, M9, M12, M13, M14, M16, M17, M18, M19, M20, M21, S1; lint and trace pass. The helper accepts both today's direct route and S2's two-step route, and fails on any other destination.
- **S2 tests** (`tests/acceptance/s02/`): one or more tests for each of AC-S2-01 to 06 and 08; AC-S2-07 is a manual checklist. S2 is `planned`, so CI skips them until the build.
- **Part 2** (revisions to approved tests, `317ce8f`): the changes match the approved revisions (AC-M20-02 loses the Remixes button; AC-M22-05 becomes Free build; S1's shared helpers open the Sandbox screen and its "Remix a level" choice). They fail on today's game by design.

## Gating (Claude's call, for the user)
S1 is `done`, so its tests block CI. Part 2's revised S1 and M20 tests fail until S2 is built, so they cannot merge before the build. Proposal:
1. Now: a tests-only PR with part 1 and `tests/acceptance/s02/` (skipped while S2 is planned). It passes on today's game.
2. Hold part 2's revisions, and Claude's change to the AC-S1-21 campaign check (the "G" row: open "Remix a level" in `create()`), for the S2 build PR.

## Notes
- The dated notes say "the user agreed"; they become true only once the user approves these tests.
- Codex's run used Node 24 and its own Chromium; my run used the repository's pinned set-up.
