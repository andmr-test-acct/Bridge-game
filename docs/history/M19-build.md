# M19: guide fixes, build record
## Guide fixes (moved from BUILD-SESSION.md on 2026-12-23, after PR #95 merged)

- **Guide fixes** (build order row 6a; AC-M19-17, 18 and 21 revised, AC-M19-29 and 30): branch `claude/bridge-guide-fixes-build`. Built: `src/learning/guide.ts`, `src/ui/guide-panel.ts`, `LastResult.fell` in `src/game.ts`; after the user's play-test, wood can't cut the road while the guide shows (`src/core/editor.ts` `roadEnd`, `src/ui/builder.ts`). **Size:** 370,498 bytes; the user raised AC-M19-29 to 1,300 over M18b2 (370,584; 371,000 overall). **Signed off by the user 2026-12-23** (no iPad check reported); PR to `main` opened. M19 stays done. After it merges, move this block to `docs/history/`.
  - **Checks:** typecheck, lint, trace; unit and integration (737); all acceptance logic tests (1,442); acceptance for M13 and M19. No physics change. **Not run:** other milestones' browser tests, end-to-end, a real iPad.
  - **Test cost note:** local test minutes about 15; lost: none; CI wall time: no PR yet; slowest new tests: not measured apart.
