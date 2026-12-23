# M20c1 (the opening): build record

Moved unchanged from `docs/BUILD-SESSION.md` when it merged (PR #96).

## Start here (2026-12-23): M20c1 (the opening) is signed off; its PR is opened when the user asks
- **M20c1** (AC-M20-01 to 06; AC-M20-07 is the user's): branch `claude/bridge-m20c1-build`, from `claude/m20c-design`, so criteria, tests and build reach `main` in one PR. Open it (as a draft) only when the user asks. New: `src/ui/start-state.ts`, `opening.ts`, `opening-scene.ts`; `levelOpen` and `packProgress` take the packs as an optional last argument. M20 is in CI group b. **Size:** 384,184 bytes (+13,686 over `main`'s 370,498; 2,316 spare under 386,500).
- **Then M20c2** (the level selection, `docs/ideas/m20c2-build-prompt.md`), once M20c1 is play-tested and merged. When M20c1 merges, move this block to `docs/history/`.
- **Play-test files** are made in the session, not committed.
  - **Checks:** typecheck, lint, trace; unit and integration (748; coverage 80.34% of lines, just over CI's 80%); AC-M20-01 to 06 (21 logic, 18 browser); acceptance for M6, M8, M11, M13, M14, M18 and M19; end-to-end (17, plus the new `wf13-opening`, run alone). No physics change. **Not run:** other milestones' browser tests, a real iPad.
  - **Test cost note:** local test minutes about 26; lost: none; CI wall time: no PR yet; slowest new tests: the three Continue and message journeys, about 6 s each. Lesson: the end-to-end suite runs well beside a frozen run with `BRIDGE_WORKERS=1`.
  - **Signed off by the user 2026-12-23** ("I play tested and it seems fine"). No iPad check reported: it's owed before M20c is signed off. Short windows were left as they are: under about 633 px tall, Sandbox sits on the timber truss (the tests' sizes stop at 650; the mock-up does the same).
