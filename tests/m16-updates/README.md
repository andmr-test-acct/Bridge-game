# Updated tests for M16b

Full replacement copies of earlier tests, revised for M16b (`docs/acceptance/M16-pier-placement.md`, "Changes to earlier criteria"). They describe the code after M16b, so the first one fails on code without it only where noted. The test runners don't pick up this folder. The M16b build swaps each file in when it has built the behaviour, then removes this folder (as M16a did).

Each copy mirrors its target path under `tests/`, with its relative imports one level deeper. Swap one in like this:

```sh
# for each file under tests/m16-updates/acceptance/ and tests/m16-updates/unit/ (support/hook-m14d.ts is below):
f=acceptance/m14/scenery-facts.test.ts
sed -e "s#'\.\./\.\./\.\./\.\./src/#'../../../src/#g" -e "s#'\.\./\.\./\.\./support/#'../../support/#g" \
    -e "s#'\.\./\.\./\.\./acceptance/m14/support/#'./support/#g" tests/m16-updates/$f > tests/$f
sed -e "s#'\.\./\.\./support/#'./#g" tests/m16-updates/support/hook-m14d.ts > tests/support/hook-m14d.ts   # a comment only
```

| File | For | What changes |
|---|---|---|
| `acceptance/m14/scenery-facts.test.ts` | AC-M14-41 (stored Scenery hashes), as AC-M16-10 changes the rivers' scenery | The two rivers join Soft ground in being left out of the stored-hash comparison (the bed is drawn as `floor.bedFacets` and the reeds stand on it, so their `sceneryOf` output changes on purpose). Every other level still has to match, and the rivers' props, banks, floor and far wall must still equal `sceneryFacts`'. **After M16b is built, re-record the rivers' hashes in `tests/fixtures/m14d/scenery-before.json` and drop the exclusion** (the fixture was last re-recorded for M16a, commit 3ae841d). Passes on today's code too. |
| `acceptance/m08/reference.test.ts` | AC-M16-14 (revises AC-M8-09, AC-M8-11) | In "partialOf is the reference cut down…": the piers of `partialOf` are every pier the reference buys (not only those the first third attaches to), and the frozen River crossing's partial design now buys `['P1']`. Fails on today's code (the reverse of the live file) and passes with AC-M16-14. |
| `unit/learning/solution.test.ts` | AC-M16-14 | In "cuts the reference down…": the frozen River crossing's `guideParts(..., 'partial').piers` and `partialOf(...).piers` are `['P1']`. |
| `acceptance/m08/guide.spec.ts` | AC-M16-14 (AC-M8-13) and AC-M16-11 | "River crossing's partial guide doesn't show the pier" becomes "both guides show P1" (the drawn overlay's `piers` is `['P1']` after hint 3); the click that buys the pier is below the build area (y = -5). `guideOf` in `tests/support/help.ts` keeps the old rule for the partial guide (only this fixture check reads its `piers`). |
| `acceptance/m09/pier-select.spec.ts` | AC-M16-11 (AC-M9-24, AC-M6-04) | "The Build tool's tap still buys and sells" taps (8.3, -5), below the build area (was (8.3, -3), inside it, which now starts a member). The other tests still tap `IN_BLOCK` with the Select tool, which selects anywhere in the column. |
| `acceptance/m13/building.spec.ts` | AC-M16-11 (AC-M13-08) | The two clicks that buy the frozen pier in "buying the pier over your joints…" are at (8.3, -5), not (8.3, -3). |
| `acceptance/m06/pier-note.spec.ts` | AC-M16-11 (AC-M6-23) | The click that buys the m6-valid pier (slot at (6, -2), bottom -6) is at (6.2, -4.5), not (6.2, -4), which is on the build area's edge. |
| `support/hook-m14d.ts` | AC-M14-26 (frame time), AC-M16-06 | Comment only: the fixture is Heavy river's new reference ($8,503 of $11,450, a win at 9.17 s), still mid-span at 4.5 s. No code changes. |

## Left as they are (checked, no copy needed)
- `m14/scenery-cache-picture.spec.ts` (AC-M14-42): compares the cached frame with the live frame of the same build within 3 per channel; it has no stored picture, so nothing to re-record. It must still pass with the bed and the 60% water drawn (the cache has to hold both). Watch it when you build.
- `m14/frame-time.spec.ts` (AC-M14-26): the code reads the bundled reference; the bounds are unchanged. Watch the iPad's 4x-slowed run: the bed adds a polygon per stretch.
- AC-M14-19 and 20 (`scenery-terrain.test.ts`), AC-M14-28 (`nothing-else-changes.test.ts`), AC-M14-06 (`structure-build.test.ts`, the ghost tag's first line) and AC-M14-26's fixture were revised in M16a; M16b adds a second line to the tag (`depthTag`, a new field), which none of them reads.

## How these were checked
All six test copies (and `scenery-facts`, which only loosens) were run in a scratch copy of the tree with a minimal prototype of the three behaviours (`guideParts`' piers, the Builder's tap rule, the compare clause): 229 of 233 earlier tests in `m06`, `m08`, `m09`, `m12` and the M13 building, layout, analysis and touch specs passed, and the four that failed (`m06/pier-note`, `m08/guide`, `m09/pier-select`, `m13/building`) pass with the copies (43 of 43). The earlier-test run did not cover `m14` or `m11`; the build should run `npm run test:acceptance -- --only m14,m11` and `--only m13`.
Stale folders: `tests/m13-updates` and `tests/m14-updates` still hold older copies of `m09/pier-select.spec.ts`, `m08/guide.spec.ts` and `m13/layout.spec.ts`; they are not swapped in any more and are not used by any runner.
