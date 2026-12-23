# M20 updates: changes to earlier tests

M20c's new tests are in `tests/acceptance/m20/`, with the shared contract in `tests/support/hook-m20.ts`. They don't run in CI until the build puts M20 in `tests/milestones.json`. The patches here change **earlier** milestones' tests. Each goes in with its slice's build, from the repository root, and `m20c2.patch` needs `m20c1.patch` first. Changed places are marked `M20c1 revision` or `M20c2 revision`. All of it was agreed in `docs/acceptance/M20-visual-redesign.md` ("Earlier criteria these change").

## M20c1, the opening: `m20c1.patch`

`git apply --3way tests/m20-updates/m20c1.patch`

| File (`tests/acceptance/`) | For | What changes |
|---|---|---|
| `m14/chrome-buttons.spec.ts` | AC-M14-31, AC-M20-02 | the walk has saved progress, so the opening's main button is `menu-continue`, not `menu-play` |
| `m14/chrome-dialogs.spec.ts` | AC-M14-32 | only the level select keeps the pale wash |
| `m14/chrome-panels.spec.ts` | AC-M14-30, AC-M20-02 | the storage notice keeps its look, width and height, but may sit elsewhere up and down, clear of the new title |
| `m14/single-size.spec.ts` | AC-M14-27 | the overall limit is 430,000 bytes (was 410,000) |
| `m18/size`, `size-m18a2`, `size-m18b2`; `m19/size-m19a`, `size-m19b1`, `size-m19b2`, `size-replay-fix`, `size-guide-fixes` (`.spec.ts`) | AC-M20-06 | the target is 386,500 bytes (was 371,000), the limit 430,000 |

## M20c2, the level selection: `m20c2.patch`

`git apply --3way tests/m20-updates/m20c2.patch`

| File (`tests/acceptance/` unless it says) | For | What changes |
|---|---|---|
| `tests/support/level-by-id.ts` | AC-M20-09 | `startLevelById` reads the play order and what's open from the hook, not from the tiles: a closed collection has none |
| `m11/level-select.spec.ts` | AC-M11-17 | only open levels show a name |
| `m14/stars-draw.spec.ts` | AC-M14-36 | a locked card has the padlock, no stars, and a name ending ", locked." |
| `m14/chrome-icons.spec.ts` | AC-M14-33 | the padlock is looked for anywhere on a locked card |
| `m14/chrome-dialogs.spec.ts` | AC-M14-32 | neither screen takes the ink dim (the pale wash has gone) |
| `m14/chrome-panels.spec.ts`, `text-weight.spec.ts` | AC-M14-30, 43 | the menu and level select are no longer white panels with ink titles |
| `m18/level-select.spec.ts` | AC-M18-04 | a closed collection is one row with no tiles |
| `m18/bridge-book.spec.ts`, `b3-book.spec.ts` | AC-M18-18, 50; AC-M20-11 | the Bridge book doesn't name a level that's still locked *(added after the first check, the user agreed)* |
| `m18/size-m18a2.spec.ts` | AC-M18-08 | looks for the Stone arch with eight levels passed; size below |
| the size tests above, and `m20/size-m20c1.spec.ts` | AC-M20-15 | the target is 392,000 bytes (was 386,500) |

## Contract for the builds
- The interfaces are in "Conventions (M20c)" in the criteria, `tests/support/hook-m20.ts` and each test file's header.
- **`FOR THE BUILD`:** `MAIN_BEFORE_M20C1` (`size-m20c1.spec.ts`) and `MAIN_BEFORE_M20C2` (`size-m20c2.spec.ts`). Measure `main` before you start each slice.
- `levelOpen` and `packProgress` need the packs as an optional last argument: `start-state.test.ts` passes longer world packs.
- `opening-picture.spec.ts` uses the real clock, because it times the drawing.

## Checked 2026-12-23
- **On today's `main` (`92e4af1`):** both logic files fail (no `src/ui/start-state`), and the browser tests fail for missing scenery, buttons, message and hook methods.
- **M20c1 against a throwaway version** (not pushed; new opening, today's level select): all 21 logic and 18 browser tests pass. Earlier browser tests: 636 of 649 pass. The 13 others are in the files `m20c1.patch` changes, and pass with it. Single file 386,184 bytes; `main` 370,498.
- **M20c2 against a throwaway version of both slices:** all 27 logic and 71 browser tests pass, twice over. Earlier browser tests: 621 of 649 pass. 27 of the 28 others pass with `m20c2.patch`; the last is the flaky test below. 737 unit and integration tests pass. Single file 391,404 bytes. *Later the same day,* with the Bridge book change: its new test, M18's book and card tests and the size test pass (25 browser tests), and 46 unit tests of the interface; the rest wasn't run again. Single file 391,462 bytes.
- **Not checked:** a real iPad (AC-M20-07 and 16).
- **A flaky test that `main` already has:** AC-M8-04, "once the visit is assisted, showing either guide again doesn't ask" (`m08/confirm.spec.ts:99`), failed 3 times in 60 on unmodified `main`. After the confirmation, the click on the full guide sometimes has no effect. It isn't caused by M20c; it needs its own look.

*CI time:* M20c1, 18 browser tests, about 30 seconds; M20c2, 54, about 1 minute.
