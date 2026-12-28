# S13 build review 1 (2026-12-28)

Build `3f14db16` (branch `claude/bridge-s13-build`, a Sonnet build chat). **Passed.** Merged as PR #169 (`cdf1eddf`).

- No test or criterion changed by the build; only `src/` and `tests/milestones.json`.
- Lint, typecheck and trace passed. S13 browser tests: 19 passed, and 76 of 76 over four repeats. Size +897 of 900 bytes.
- On screen at 1024 × 768: the Why card (earthquake, and a monster break on the first frame) and Heavy river's Edit, note open and hidden.
- **Missed here and by the build chat:** neither ran M18. AC-M18-63 (M18c's growth allowance, 43 bytes left) failed in the full checks. Revised with the user's OK to the overall limit only.
- **For next time:** run the size tests (`--ids AC-M18-63`, and any slice with a growth cap) on every build that adds bytes.
