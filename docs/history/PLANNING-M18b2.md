# Planning handoff: M18b2 (moved here unchanged when it merged, 2026-12-23)

**M18b2: tests on `main` (PR #80); the patch to earlier tests is written** (`tests/m18-updates/m18b2.patch`, 2026-12-23), size targets included.
- Criteria: AC-M18-22 to 27 plus **55 to 57** (hints in plain English, road cards on steel levels, size). The hint wording is **final** (2026-12-23); every new word is in `tests/fixtures/m18/wording-b2.json`.
- Tests: `tests/acceptance/m18/` `train*`, `railway-truss-*`, `world-wording-b2`, `steel-road-cards`, `size-m18b2`.
- Fixtures for the build: `tests/fixtures/m18/railway-truss-draft.json` (add the words, then calibrate), `levels-wrong/railway-truss.json`, `known-designs/railway-truss.json`. The build adds `railway-truss/reference` and `wrong/railway-truss` to `hashes-world.json`.

**Size** (with the replay fix merged): M18b2's single file is at most **370,000** bytes (AC-M18-57). The patch was checked on `main` with the replay fix against a throwaway version of the feature, whose file was **368,489** bytes, so about 1,500 to spare. The resize fix (PR #89) has since added 29 bytes.

**Next task:** the build chat builds M18b2 (**started 2026-12-23**, branch `claude/bridge-m18b2-build`; prompt: `docs/ideas/m18b2-build-prompt.md`; PR #90 merged). Meanwhile the planning chat plans M20a's criteria (row 6c), and the guide fixes (row 6a) come next after M18b2.
