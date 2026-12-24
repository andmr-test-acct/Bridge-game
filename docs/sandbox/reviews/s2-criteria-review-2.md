# Review 2: S2 criteria (recheck)

**Reviewed:** `codex/s2-criteria` at `c547338482d33528067e64d3596b2c61610d3609`. **Reviewer:** a Claude session, 2026-12-24. **Verdict:** no must-fix items. All eight of the user's answers are in.

- AC-S2-03: a plain list of S1's level buttons, no pictures or cards; the AC-M20-13 revision is gone (that test still checks no drawings in Build).
- AC-S2-04: a clear Open, quieter Rename and Delete set apart. AC-S2-02: the fixed Free build line.
- AC-S2-05 and 07: Back, Cancel and Menu work when history does nothing, including the Claude app on the iPad; the Sandbox screen is a proper screen in `src/game.ts`, coordinated with the main lane.
- AC-S2-06: Enter only; Space stays the pan control (AC-M2-07). AC-S2-08: 3,000 bytes.
- `openFreeBuild(page)` carries the 37 route-only titles and can land early; the titles needing their own change are listed.
- **Still open, by design:** the inventory (78 titles: 38 main-lane, 40 S1) is provisional until Codex recounts on `main` after PR #124; the recount comes back with the tests.
