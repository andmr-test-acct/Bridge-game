# M18a1: failed tests, for the planning chat (build chat, 2026-12-19)

**Update 2026-12-19: the user agreed to A1 to A3 (all three are fixed on the branch) and to the size targets (315,000 and 319,000; merged). Only B, M18a2's Stone arch test, should still fail in the slice run.**

Slice run on the final commit (`npm run test:acceptance -- --ids AC-M18-01 … 08`, frozen): **63 of 71 logic tests and 12 of 16 browser tests pass; 12 fail**. None is a build defect. The user was asked on 2026-12-19 whether the build chat may change the approved tests and **skipped the question**, so nothing below has been changed. Each fix was checked on a throwaway patched copy (all pass with it, then the copy was deleted).

## A. Test defects (approved tests; need the user's agreement to change) — 11 failures
1. **`tests/acceptance/m18/unlocking.test.ts`, 7 tests** (the six rows of AC-M18-02's table and "inside an open pack…", plus "`unlockedIn` applies today's rule"). `load(save)` calls `memoryStorage(save ?? undefined)` with the save's *name* (`'m18-stars-1-to-7'`), but `memoryStorage` takes the JSON *text*. The game sees corrupt data, so `have` is always 0. **Fix:** in `load`, pass `text(save)` (the helper already in the file) and make the "older saves" test call `load('m11-before-m11')`. With the text read, all 12 non-older-save tests pass.
2. **`tests/acceptance/m18/level-select.spec.ts`, 3 tests** ("while closed…", "once open…", "iPad landscape, pack closed"). They `click()` or `tap()` a locked tile, but tiles keep `aria-disabled="true"` (as today, AC-M18-04 says keep every attribute), so Playwright waits "element is not enabled" until the 60 s timeout. M6's flow test uses `click({ force: true })` for the same reason. **Fix:** add `{ force: true }` at the three places (lines 82, 97, 155). All 6 level-select tests then pass.
3. **`tests/acceptance/m18/tools.test.ts`, 1 test** ("`--dir` keeps working"). It lists `tests/fixtures/m18` and expects exactly the two fixture levels, but M18a2's test-writer added 5 more JSON files there (`diagnosis-baseline`, `known-designs-stone-arch`, `stone-arch-draft`, `stone-arch-reference`, `static-baseline`), so `loadEntries` returns 7. **Fix:** copy `world-fixture-1.json` and `-2.json` to a temp folder and list that, or move M18a2's JSON out of that folder.

## B. M18a2's test, expected to fail until M18a2 — 1 failure
- `size-m18a2.spec.ts`: "the single file holds the Stone arch…" (needs the level). Not part of this slice. Its other test (at most 317,000) passes now at 314,417 bytes.

## C. Fixed in this session
- `size.spec.ts` (at most 313,000): measured 314,417 bytes; **the user agreed on 2026-12-19 to 315,000**, and the user also agreed to raise M18a2's target 317,000 → **319,000**. `size.spec.ts` is changed and AC-M18-08 marked *Revised 2026-12-19*. **`size-m18a2.spec.ts` still says 317,000 and is the planning chat's to change.** M18a2's own estimate (+3.1 to 3.6 KB) would give 317,500 to 318,000.
- `packs.test.ts`: the source-reading check was replaced by four real runs of `validate-levels`, as the Build notes allowed (all pass).

## D. Also for the planning chat
- `tests/unit/tools/ci-workflow.test.ts` requires every milestone in `tests/milestones.json` to be in an acceptance job: M18 was added to the third job's `--only` list. Later slices need nothing more.
- The criteria file's "Build record (M18a1)" lists the interface decisions (single section shows no heading; `packLabelOf`, `Game.packList()`, `result-pack-label`; `BRIDGE_PACK_OVERRIDES` for the tools; what `compactLevelJson` leaves in full form).
