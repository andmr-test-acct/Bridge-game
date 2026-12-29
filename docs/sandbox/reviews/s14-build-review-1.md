# S14 build review 1 (2026-12-29)

Build `62d37aff` (branch `claude/bridge-s14-build`, a Sonnet build chat). **Passes, except the two points below, which need the user.**

- The build changed no test or criterion (only `tests/milestones.json` and a handoff note).
- Lint, typecheck, trace and unit tests (913) pass. Size 547,498 → 549,844, +2,346 of 2,600.
- With the three test corrections below: S14 (48 logic, 25 browser), S12, S13 and M24 pass.
- On screen at 1024 × 768: the chooser, Soft ground, Deep gorge and Wide river. In the chooser the River, Deep gorge and Wide river pictures look much alike: for the play-test.

**Needs the user**
1. AC-M25-11 (`build ≤ 549,577`) fails by 267 bytes.
2. Test mistakes: a wood piece over 2 m in `s14/saved.test.ts`; `s14/copy.spec.ts` expects "Put it back" on a held bridge; `s12/copy.test.ts` line 37 expects four materials where AC-S14-06 gives Stone.
