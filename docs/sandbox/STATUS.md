# Sandbox handoff

**26 December 2026 · S6 TESTS · local branch `s6-tests` (not pushed) · ready for Claude review**

| Revision | SHA |
|---|---|
| Starting origin/main | `880bbc43` |
| Approved [S6 criteria](../acceptance/S6-landing.md) from claude/modest-babbage-mbzc29 (`976ce598`), unchanged, alone | `d1d5081f` |
| Loadable stub only (`src/sandbox/carry-on.ts`) | `e480f5c1` |
| S4 build used as the base: origin/claude/s3-build-a | `431bf1e6da6af261ae4457674c53e6b7d96ec7e4` |
| Tested S6 test files (tip before this report) | `4982214e98219682c6e156748a960ef7495110b2` |

No implementation. S6 is `planned`, in CI group g with S4 (the shortest group: no new group, so no clash with group i). [Tests](../../tests/acceptance/s06/);
earlier-test revisions wait in [tests/s6-updates/](../../tests/s6-updates/README.md). No S4 patch: its tests don't change.

## What ran

| Command (where) | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `npm run acceptance:logic -- tests/acceptance/s06/` (S4 copy at 431bf1e6 + S6 tests and stub) | 26 | 0 | 26 | 0 |
| `BRIDGE_FAST_FAIL=1 npx playwright test tests/acceptance/s06/ --project acceptance` (same copy) | 117 | 0 | 117 | 0 |
| `npx playwright test tests/acceptance/s01/ tests/acceptance/s02/ --project acceptance` (431bf1e6 + patch) | 121 | 103 | 18 | 0 |
| `npm run acceptance:logic -- tests/acceptance/s01/ tests/acceptance/s02/` (same) | 313 | 313 | 0 | 0 |
| `CI=true npm run -s test:acceptance -- --only S1,S2,S3` (this branch at `0a1ce37d`: S1 313 + 93, S2 26, S3 116 + 6) | 554 | 553 | 0 | 1 |
| `npm run lint`, `npm run typecheck`, `npm test` (862), `npm run test:coverage`, `npm run trace` | | exit 0 | | |

**Passing once built (not committed):** a throwaway S6 in the S4 copy passed the 26 logic tests and, after three test bugs were fixed, the S6 browser
tests (the picture-hook check was tightened afterwards), and S1 and S2 with the patch (145 of 145 with `screen.spec.ts`). The unpatched S1, S2 and S4 tests failed against it only where the patch now changes them,
plus five AC-S4-08 Edit tests that also fail on the untouched S4 base (they wait for the toolbar). M20's opening and selector specs and M21's passed.

**The 18 patched-test failures on the S4 base** are all from S6's screen: AC-S1-14, 18 and 30 (the new empty line and "Your bridges"), AC-S2-01, 02 and 04
(Build it, "Your bridges"), AC-S2-05 (focus on Open a copy) and AC-S2-06 (the doors and tab order). The storage revisions (AC-S1-20, 28) pass on the base:
they matter once the new key is written.

## Rechecked on the newer S4 tip

S4's branch moved to `ed8f28fd` (main and its toolbar part) during this work. With the same S6 files: logic 26 run, 26 failed; browser 117 run,
117 failed, with the same messages; S1 and S2 with the patch 121 run, 103 passed, 18 failed; S4's own browser tests 76 run, 76 passed (so the
five Edit failures above are gone). `origin/main` also moved, to `207a7db6`; this branch merges with it without conflicts.

## Assumptions and points for review

1. **Deleting the named save removes the key:** no `carry-on.ts` export does that, so it's checked in the browser. The logic test only checks that nothing is offered.
2. **The 500,000 limit:** the criteria say the record counts towards it, not whether `writeCarryOn` refuses at the limit. Not tested.
3. **Write only when the record changes.** A build that rewrites on every change could remove the key after a later refused write.
4. **AC-S6-07's "phase 1 within 28,600"** is out of date: that limit was dropped on 26 December (S5 review). Only 3,000 bytes and the overall 531,000 are checked.
5. **AC-S2-02 "Omit previews"** against AC-S6-01's door pictures: the patch drops "no canvas in Build it", and `screen.spec.ts` checks that the picture is the same with or without a free build.
6. **The criteria's list of earlier tests** missed `s01/ui.ts`'s empty message, AC-S1-20 and AC-S1-28 (the new key in storage).
7. Touch layout tests use DPR 2 for the two iPad sizes, as AC-S6-06 says; everything else uses 1.
8. Damaged rows' "plain empty box" is only checked as "no drawn picture"; its size is for the play-test.
9. `tests/integration/sandbox/remixes.test.ts` (the build's own) may need updating in the build.

## For the build

- `src/sandbox/carry-on.ts`: `recordFor`, `writeCarryOn`, `readCarryOn` (replace the stub). Hook: `getSandboxPictures()`.
- Test IDs: `sandbox-carry-on`, `sandbox-remix`, `sandbox-bridges`, `sandbox-starter`, `sandbox-row-picture`.
- Apply the patch (see its README), then `sh tests/acceptance/s06/compare-size.sh`. Added CI time: about 1 to 2 minutes.

## S6 failures: logic (on the S4 base)

- AC-S6-03: recordFor gives a save record in Build mode for a saved bridge open in Build: expected null to deeply equal { version: 1, kind: 'save', …(2) }
- AC-S6-03: recordFor gives a save record in Destroy it mode for a saved bridge open in Destroy it: expected null to deeply equal { version: 1, kind: 'save', …(2) }
- AC-S6-03: recordFor gives a free record for your free build: expected null to deeply equal { version: 1, kind: 'free', …(1) }
- AC-S6-03: recordFor gives a starter record for the starter in Destroy it: expected null to deeply equal { version: 1, kind: 'starter', …(1) }
- AC-S6-03: recordFor gives nothing for campaign levels and custom levels: fixture check: a saved bridge has a record: expected null not to be null
- AC-S6-03: writeCarryOn stores the record as JSON under bridge-game.sandbox.last and returns true: expected false to be true // Object.is equality
- AC-S6-03: writeCarryOn writes, removes and clears no other key: expected [] to deeply equal [ 'set bridge-game.sandbox.last' ]
- AC-S6-03: the record is not a save: the saved list is unchanged: fixture check: written: expected undefined to be defined
- AC-S6-03: a refused write removes the old record, returns false and throws nothing: expected false to be true // Object.is equality
- AC-S6-03: when writing and removing are both refused the old record stays and nothing is thrown: expected false to be true // Object.is equality
- AC-S6-03: with a read-only list nothing is written and Carry on keeps the record it had: expected false to be true // Object.is equality
- AC-S6-03: readCarryOn gives the save ID, mode, name and level name of the recorded save: expected null to deeply equal { saveId: 's1', mode: 'destroy', …(2) }
- AC-S6-03: a rename shows at once: expected null to match object { saveId: 's1', name: 'Vault' }
- AC-S6-03: opening your free build after a saved bridge replaces the record, so Carry on gives nothing: a record for sandbox-save in build: expected null not to be null
- AC-S6-03: opening the starter after a saved bridge replaces the record, so Carry on gives nothing: a record for sandbox-save in build: expected null not to be null
- AC-S6-03: choosing another bridge on the Destroy it shelf replaces the record: a record for sandbox-save in destroy: expected null not to be null
- AC-S6-03: readCarryOn gives nothing for no key: fixture check: the good record is read: expected null not to be null
- AC-S6-03: readCarryOn gives nothing for text that is not JSON: fixture check: the good record is read: expected null not to be null
- AC-S6-03: readCarryOn gives nothing for a kind other than save: fixture check: the good record is read: expected null not to be null
- AC-S6-03: readCarryOn gives nothing for a save ID that is missing: fixture check: the good record is read: expected null not to be null
- AC-S6-03: a record from a newer version gives nothing and is left alone: fixture check: the good record is read: expected null not to be null
- AC-S6-03: readCarryOn gives nothing when the named save is damaged: fixture check: the good record is read: expected null not to be null
- AC-S6-03: readCarryOn gives nothing when the named save is newer: fixture check: the good record is read: expected null not to be null
- AC-S6-03: readCarryOn gives nothing, and throws nothing, when storage cannot be read: fixture check: the good record is read: expected null not to be null
- AC-S6-03: after the named save is deleted, readCarryOn gives nothing: fixture check: the good record is read: expected null not to be null
- AC-S6-03: the same sequence of opens gives the same record every time: a record for sandbox-save in build: expected null not to be null

## S6 failures: browser (on the S4 base)

- `access.spec.ts` AC-S6-06: on entry the heading names the screen and Build it has focus, with Carry on: expect(locator).toHaveCount(expected) failed / Locator: getByTestId('sandbox-carry-on') / Expected: 1 / Received: 0
- `access.spec.ts` AC-S6-06: on entry the heading names the screen and Build it has focus, without Carry on: expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `access.spec.ts` AC-S6-06: Tab and Shift+Tab go Back, Carry on, Build it, Destroy it, Remix a level, the rows as seen, then Open a copy: expect(locator).toBeFocused() failed / Locator: getByTestId('sandbox-carry-on') / Expected: focused
- `access.spec.ts` AC-S6-06: Space presses nothing and game keys stay inactive, while Enter activates: expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `access.spec.ts` AC-S6-06: every control is a native button, each row a named group, and disabled Remix a level says why: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `access.spec.ts` AC-S6-06: iPad 1024 x 768: top bar, both doors, the Your bridges line and three rows fit before scrolling, centred: expect(locator).toBeInViewport() failed / Locator: getByTestId('sandbox-carry-on') / Expected: in viewport
- `access.spec.ts` AC-S6-06: iPad 1024 x 768: the list alone scrolls to row 100 and the starter, the doors and Carry on staying put: expect(locator).toBeInViewport() failed / Locator: getByTestId('sandbox-carry-on') / Expected: in viewport
- `access.spec.ts` AC-S6-06: iPad 1024 x 768: every button on the screen is at least 44 by 44: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `access.spec.ts` AC-S6-06: iPad 1180 x 820: top bar, both doors, the Your bridges line and three rows fit before scrolling, centred: expect(locator).toBeInViewport() failed / Locator: getByTestId('sandbox-carry-on') / Expected: in viewport
- `access.spec.ts` AC-S6-06: iPad 1180 x 820: the list alone scrolls to row 100 and the starter, the doors and Carry on staying put: expect(locator).toBeInViewport() failed / Locator: getByTestId('sandbox-carry-on') / Expected: in viewport
- `access.spec.ts` AC-S6-06: iPad 1180 x 820: every button on the screen is at least 44 by 44: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `access.spec.ts` AC-S6-06: laptop 1280 x 800: top bar, both doors, the Your bridges line and three rows fit before scrolling, centred: expect(locator).toBeInViewport() failed / Locator: getByTestId('sandbox-carry-on') / Expected: in viewport
- `access.spec.ts` AC-S6-06: laptop 1280 x 800: the list alone scrolls to row 100 and the starter, the doors and Carry on staying put: expect(locator).toBeInViewport() failed / Locator: getByTestId('sandbox-carry-on') / Expected: in viewport
- `access.spec.ts` AC-S6-06: laptop 1366 x 768: top bar, both doors, the Your bridges line and three rows fit before scrolling, centred: expect(locator).toBeInViewport() failed / Locator: getByTestId('sandbox-carry-on') / Expected: in viewport
- `access.spec.ts` AC-S6-06: laptop 1366 x 768: the list alone scrolls to row 100 and the starter, the doors and Carry on staying put: expect(locator).toBeInViewport() failed / Locator: getByTestId('sandbox-carry-on') / Expected: in viewport
- `access.spec.ts` AC-S6-06: laptop 1280 x 720: top bar, both doors, the Your bridges line and three rows fit before scrolling, centred: expect(locator).toBeInViewport() failed / Locator: getByTestId('sandbox-carry-on') / Expected: in viewport
- `access.spec.ts` AC-S6-06: laptop 1280 x 720: the list alone scrolls to row 100 and the starter, the doors and Carry on staying put: expect(locator).toBeInViewport() failed / Locator: getByTestId('sandbox-carry-on') / Expected: in viewport
- `access.spec.ts` AC-S6-06: portrait: every control can be reached and nothing is cut off sideways: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `carry-on.spec.ts` AC-S6-04: Carry on is absent on a first visit: fixture check: it appears once you have opened a save / Locator: getByTestId('sandbox-carry-on') / Expected: 1 / Received: 0
- `carry-on.spec.ts` AC-S6-04: Carry on sits at the top right, in the top bar with Back and the heading: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `carry-on.spec.ts` AC-S6-04: the top bar keeps its height when Carry on appears: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `carry-on.spec.ts` AC-S6-04: after Build it, Carry on is hidden: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `carry-on.spec.ts` AC-S6-04: after opening the starter by the Destroy it door, Carry on is hidden: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `carry-on.spec.ts` AC-S6-04: after opening the starter by the starter row, Carry on is hidden: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `carry-on.spec.ts` AC-S6-04: with a record that is not JSON, Carry on is hidden and the record is left alone: fixture check: the landing is up / Locator: getByTestId('sandbox-starter') / Expected: visible
- `carry-on.spec.ts` AC-S6-04: with a record from a newer version, Carry on is hidden and the record is left alone: fixture check: the landing is up / Locator: getByTestId('sandbox-starter') / Expected: visible
- `carry-on.spec.ts` AC-S6-04: "Carry on building" names the bridge and its level in one button with its picture: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-carry-on') / Expected substring: "Carry on building"
- `carry-on.spec.ts` AC-S6-04: "Carry on destroying" names the bridge and its level in one button with its picture: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-carry-on') / Expected substring: "Carry on destroying"
- `carry-on.spec.ts` AC-S6-04: a long name is cut with an ellipsis, keeps its full accessible name and pushes nothing: expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-carry-on') / Expected pattern: /Abcdefghijklmnopqrstuvwxyzabcdefghijklmn/
- `carry-on.spec.ts` AC-S6-04: "Carry on building" opens the saved bridge in Build in two taps: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `carry-on.spec.ts` AC-S6-04: "Carry on destroying" opens it in Destroy it, standing and ready, with its saved vehicle: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `carry-on.spec.ts` AC-S6-04: Carry on brings Severe back after you chose another strength: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `carry-on.spec.ts` AC-S6-04: open a bridge in Destroy it, reload, and Carry on still reads "Carry on destroying" with it: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-carry-on') / Expected substring: "Carry on destroying"
- `carry-on.spec.ts` AC-S6-04: a bridge opened by its row is offered as "Carry on building" after a reload: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-carry-on') / Expected substring: "Carry on building"
- `carry-on.spec.ts` AC-S6-03: choosing another bridge on the Destroy it shelf moves Carry on to it: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-carry-on') / Expected substring: "Carry on destroying"
- `carry-on.spec.ts` AC-S6-03: Edit inside Destroy it still records Destroy it: expect(received).toEqual(expected) // deep equality / Expected: {"kind": "save", "mode": "destroy", "saveId": "s1", "version": 1} / Received: null
- `carry-on.spec.ts` AC-S6-04: renaming the bridge updates Carry on’s name when the list refreshes: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-carry-on') / Expected substring: "Vault"
- `carry-on.spec.ts` AC-S6-04: deleting the bridge hides Carry on at once: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `carry-on.spec.ts` AC-S6-03: deleting the bridge the record names removes the key: expect(received).toMatchObject(expected) / Received has value: null
- `carry-on.spec.ts` AC-S6-03: deleting another bridge keeps the record: expect(received).toMatchObject(expected) / Received has value: null
- `carry-on.spec.ts` AC-S6-03: with a read-only list, opening a bridge writes nothing and Carry on keeps the record it had: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-carry-on') / Expected substring: "Arch"
- `carry-on.spec.ts` AC-S6-04: every route to a bridge leaves campaign data alone and adds only bridge-game.sandbox.last: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: controls: form to chooser to landing (Remix a level focused) to the opening (Sandbox focused): expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `navigation.spec.ts` AC-S6-05: Escape: form to chooser to landing (Remix a level focused) to the opening (Sandbox focused): expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `navigation.spec.ts` AC-S6-05: browser Back: form to chooser to landing (Remix a level focused) to the opening (Sandbox focused): expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `navigation.spec.ts` AC-S6-05: controls without history: form to chooser to landing (Remix a level focused) to the opening (Sandbox focused): expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `navigation.spec.ts` AC-S6-05: in by Build it, out by browser Back: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by a row’s Open, out by browser Back: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Carry on building, out by browser Back: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Destroy it, out by controls: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Destroy it, out by Escape: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Destroy it, out by browser Back: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Destroy it, out by controls without history: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Open a copy, out by controls: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Open a copy, out by Escape: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Open a copy, out by browser Back: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Open a copy, out by controls without history: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Carry on destroying, out by controls: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Carry on destroying, out by Escape: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Carry on destroying, out by browser Back: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: in by Carry on destroying, out by controls without history: focus goes back to it: fixture check: Carry on shows before you go in / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: back from a bridge, Carry on names the bridge you just left: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-carry-on') / Expected substring: "Plank"
- `navigation.spec.ts` AC-S6-05: if Carry on is hidden on the way back, focus goes to the door you used: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: Menu goes straight to the opening from a bridge opened by Carry on: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-carry-on') / Expected: visible
- `navigation.spec.ts` AC-S6-05: Menu goes straight to the opening from a bridge opened by the starter row: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-starter') / Expected: visible
- `navigation.spec.ts` AC-S6-05: after deleting a row focus goes to the next row, then the one before, then the starter: expect(locator).toBeFocused() failed / Locator: getByTestId('sandbox-starter') / Expected: focused
- `navigation.spec.ts` AC-S6-05: deleting your only save moves focus to the starter row’s Open a copy: expect(locator).toBeFocused() failed / Locator: getByTestId('sandbox-starter') / Expected: focused
- `navigation.spec.ts` AC-S6-05: ten entries and exits leave no layer behind and no picture still being drawn: the test hook offers getSandboxPictures() (S6) / Expected: true / Received: false
- `pictures.spec.ts` AC-S6-02: rows, names and buttons work before any picture is ready: expect(locator).toBeEnabled() failed / Locator: getByTestId('sandbox-starter') / Expected: enabled
- `pictures.spec.ts` AC-S6-02: no frame draws more than one picture, and every row is drawn once: the test hook offers getSandboxPictures() (S6) / Expected: true / Received: false
- `pictures.spec.ts` AC-S6-02: rows in view are drawn first: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-bridges') / Expected: visible
- `pictures.spec.ts` AC-S6-02: opening the screen again draws no picture again: the test hook offers getSandboxPictures() (S6) / Expected: true / Received: false
- `pictures.spec.ts` AC-S6-02: a rename draws nothing again: the test hook offers getSandboxPictures() (S6) / Expected: true / Received: false
- `pictures.spec.ts` AC-S6-02: editing a bridge draws its picture again, once, and no other: the test hook offers getSandboxPictures() (S6) / Expected: true / Received: false
- `pictures.spec.ts` AC-S6-02: two different designs on the same level give different pictures: the test hook offers getSandboxPictures() (S6) / Expected: true / Received: false
- `pictures.spec.ts` AC-S6-02: no row picture is drawn on the opening, in a level or in Build: the test hook offers getSandboxPictures() (S6) / Expected: true / Received: false
- `pictures.spec.ts` AC-S6-02: no row picture is drawn in Destroy it: the test hook offers getSandboxPictures() (S6) / Expected: true / Received: false
- `pictures.spec.ts` AC-S6-02: row pictures stay out of the level pictures’ log: the test hook offers getSandboxPictures() (S6) / Expected: true / Received: false
- `rows.spec.ts` AC-S6-02: each readable row has a drawn picture of about 80 by 45: expect(locator).toHaveCount(expected) failed / Locator: locator('.screen, [role=dialog], main').filter({ has: getByTestId('sandbox-free') }).last().getByRole / Expected: 
- `rows.spec.ts` AC-S6-02: damaged and newer rows keep their reasons and show no bridge picture: Timeout 2000ms exceeded while waiting on the predicate
- `rows.spec.ts` AC-S6-02: saves newest first, then damaged and newer rows, then the starter last: expect(locator).toBeVisible() failed / Locator: getByRole('group', { name: /^Starter bridge/ }) / Expected: visible
- `rows.spec.ts` AC-S6-02: the starter row has its picture, name, tag and line, and only Open a copy: expect(locator).toContainText(expected) failed / Locator: getByRole('group', { name: /^Starter bridge/ }) / Expected substring: "Starter bridge"
- `rows.spec.ts` AC-S6-02: with no saves the list shows the starter and a line, and no "No remixes yet": expect(locator).toBeVisible() failed / Locator: getByRole('group', { name: /^Starter bridge/ }) / Expected: visible
- `rows.spec.ts` AC-S6-02: with saves there is no empty line: expect(locator).toBeVisible() failed / Locator: getByRole('group', { name: /^Starter bridge/ }) / Expected: visible
- `rows.spec.ts` AC-S6-02: Open a copy opens the starter in Destroy it just as the door does: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-starter') / Expected: visible
- `rows.spec.ts` AC-S6-02: the starter row is still there and opens with a read-only list: expect(locator).toBeVisible() failed / Locator: getByRole('group', { name: /^Starter bridge/ }) / Expected: visible
- `rows.spec.ts` AC-S6-02: the starter row is still there and opens with a failed read: expect(locator).toBeVisible() failed / Locator: getByRole('group', { name: /^Starter bridge/ }) / Expected: visible
- `rows.spec.ts` AC-S6-02: the starter row is still there and opens with blocked storage: expect(locator).toBeVisible() failed / Locator: getByRole('group', { name: /^Starter bridge/ }) / Expected: visible
- `rows.spec.ts` AC-S6-02: a saved row still opens in two taps beside its picture: expect(locator).toHaveCount(expected) failed / Locator: locator('.screen, [role=dialog], main').filter({ has: getByTestId('sandbox-free') }).last().getByRole / Expected: 
- `screen.spec.ts` AC-S6-01: fresh: Sandbox opens the screen with Back, two doors, then Your bridges, on entry and after a reload: expect(locator).toBeVisible() failed / Locator: getByRole('heading', { name: 'Your bridges', exact: true, level: 2 }) / Expected: visible
- `screen.spec.ts` AC-S6-01: main4: Sandbox opens the screen with Back, two doors, then Your bridges, on entry and after a reload: expect(locator).toBeVisible() failed / Locator: getByRole('heading', { name: 'Your bridges', exact: true, level: 2 }) / Expected: visible
- `screen.spec.ts` AC-S6-01: all31Helped2: Sandbox opens the screen with Back, two doors, then Your bridges, on entry and after a reload: expect(locator).toBeVisible() failed / Locator: getByRole('heading', { name: 'Your bridges', exact: true, level: 2 }) / Expected: visible
- `screen.spec.ts` AC-S6-01: the two doors sit side by side, Build it on the left, centred: expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `screen.spec.ts` AC-S6-01: Build it is one native button holding a picture, its name and one line: expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `screen.spec.ts` AC-S6-01: the Build it picture is hidden from screen readers and does not move: fixture check: a picture / Expected: > 0 / Received: 0
- `screen.spec.ts` AC-S6-01: Destroy it is one native button holding a picture, its name and one line: a picture / Expected: > 0 / Received: 0
- `screen.spec.ts` AC-S6-01: the Destroy it picture is hidden from screen readers and does not move: fixture check: a picture / Expected: > 0 / Received: 0
- `screen.spec.ts` AC-S6-01: Build it’s picture is the same whether your free build has pieces or not, so it is no preview: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-free').locator('canvas, svg, img').first() / Expected: visible
- `screen.spec.ts` AC-S6-01: opening the screen with its door pictures makes no network request: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-free').locator('canvas, svg, img').first() / Expected: visible
- `screen.spec.ts` AC-S6-01: with nothing saved, Build it says you start on an empty site with unlimited spending: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /empty/i / Received string: "Free build"
- `screen.spec.ts` AC-S6-01: with an empty saved free build, Build it says you start on an empty site with unlimited spending: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /empty/i / Received string: "Free build"
- `screen.spec.ts` AC-S6-01: with pieces in your free build, Build it says it is your free build with unlimited spending: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /your free build/i / Received string: "Free build"
- `screen.spec.ts` AC-S6-01: Build it’s line changes once you have built something and come back: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /empty/i / Received string: "Free build"
- `screen.spec.ts` AC-S6-01: reading your free build for Build it’s line writes nothing: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /your free build/i / Received string: "Free build"
- `screen.spec.ts` AC-S6-01: Destroy it’s line is still "Shake a bridge until it breaks.": expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `screen.spec.ts` AC-S6-01: Your bridges is a level 2 heading with Remix a level at the right of the same line: expect(locator).toBeVisible() failed / Locator: getByRole('heading', { name: 'Your bridges', exact: true, level: 2 }) / Expected: visible
- `screen.spec.ts` AC-S6-01: "Most recently changed first" sits beside the heading when there are saves: expect(locator).toBeVisible() failed / Locator: getByRole('heading', { name: 'Your bridges', exact: true, level: 2 }) / Expected: visible
- `screen.spec.ts` AC-S6-01: with no saves there is no order label: expect(locator).toBeVisible() failed / Locator: getByRole('heading', { name: 'Your bridges', exact: true, level: 2 }) / Expected: visible
- `screen.spec.ts` AC-S6-01: Remix a level is disabled with its line and reason before you have a star: expect(locator).toBeDisabled() failed / Locator: getByTestId('sandbox-remix') / Expected: disabled
- `screen.spec.ts` AC-S6-01: with a star, Remix a level keeps its line and opens the chooser: expect(locator).toBeEnabled() failed / Locator: getByTestId('sandbox-remix') / Expected: enabled
- `screen.spec.ts` AC-S6-01: a read-only warning is announced between the doors and the list: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-bridges') / Expected: visible
- `screen.spec.ts` AC-S6-01: Build it opens your free build in two taps, with the old bridge, and imports nothing: expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `screen.spec.ts` AC-S6-01: Destroy it opens the starter, standing, Severe chosen, Traffic on, the car waiting: expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-destroy').locator('canvas, svg, img').first() / Expected: visible
- `screen.spec.ts` AC-S6-01: the old large choices, the fixed line and "Your remixes" are gone from the page and accessibility tree: expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `size.spec.ts` AC-S6-07: the single file includes the landing and stays within the overall limit: fixture check: a build with "Your bridges" / Expected: true / Received: false
- `speed.spec.ts` AC-S6-02: with 100 saves the rows in view are drawn within 1.5 s, each picture in at most 60 ms (median): expect(locator).toBeVisible() failed / Locator: getByTestId('sandbox-bridges') / Expected: visible
- `speed.spec.ts` AC-S6-02: with 100 saves the screen is laid out within 150 ms (median of 5): layout times Infinity, Infinity, Infinity, Infinity, Infinity / Expected: <= 150 / Received: Infinity

## Patched S1 and S2 failures on the S4 base

- `finding.spec.ts` AC-S1-30: Remix a level precedes a long list visually, in reading order and by Tab: expect(locator).toBeVisible() failed / Locator: locator('.screen, [role=dialog], main').filter({ has: getByTestId('sandbox-free') }).last().or(getByR / Expected: visible
- `finding.spec.ts` AC-S1-30: empty messages belong to Remix a level and Your bridges: expect(locator).toBeVisible() failed / Locator: locator('.screen, [role=dialog], main').filter({ has: getByTestId('sandbox-free') }).last().or(getByR / Expected: visible
- `finding.spec.ts` AC-S1-30: read-only list still identifies and opens saves without offering creation: expect(locator).toBeVisible() failed / Locator: locator('.screen, [role=dialog], main').filter({ has: getByTestId('sandbox-free') }).last().or(getByR / Expected: visible
- `ui-create.spec.ts` AC-S1-14: no stars explains help and empty saves: expect(locator).toContainText(expected) failed / Locator: locator('.screen, [role=dialog], main').filter({ has: getByTestId('sandbox-free') }).last().or(getByR / Expected
- `ui-saves.spec.ts` AC-S1-18: delete by ID, cancel first, reload and remove the last twin: expect(locator).toContainText(expected) failed / Locator: locator('.screen, [role=dialog], main').filter({ has: getByTestId('sandbox-free') }).last().or(getByR / Expected
- `access.spec.ts` AC-S2-06: Enter opens the named screen, Tab and Shift+Tab visit the native actions in order: expect(locator).toBeFocused() failed / Locator: getByTestId('sandbox-destroy') / Expected: focused / Received: inactive
- `access.spec.ts` AC-S2-06: laptop 1366 x 768 fits three rows and scrolls independently to row 100 and the last level: expect(locator).toBeVisible() failed / Locator: locator('.screen, [role=dialog], main').filter({ has: getByTestId('sandbox-free') }).last().getByRole / Expected: visible
- `access.spec.ts` AC-S2-06: laptop 1280 x 720 fits three rows and scrolls independently to row 100 and the last level: expect(locator).toBeVisible() failed / Locator: locator('.screen, [role=dialog], main').filter({ has: getByTestId('sandbox-free') }).last().getByRole / Expected: visible
- `access.spec.ts` AC-S2-06: iPad 1024 x 768 fits three rows and scrolls independently to row 100 and the last level: expect(locator).toBeVisible() failed / Locator: locator('.screen, [role=dialog], main').filter({ has: getByTestId('sandbox-free') }).last().getByRole / Expected: visible
- `access.spec.ts` AC-S2-06: iPad 1180 x 820 fits three rows and scrolls independently to row 100 and the last level: expect(locator).toBeVisible() failed / Locator: locator('.screen, [role=dialog], main').filter({ has: getByTestId('sandbox-free') }).last().getByRole / Expected: visible
- `navigation.spec.ts` AC-S2-05: deleting a middle, last and only row restores focus in order: expect(locator).toBeFocused() failed / Locator: getByTestId('sandbox-starter') / Expected: focused
- `routes.spec.ts` AC-S2-01: fresh has one Sandbox destination on entry, return and reload: expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `routes.spec.ts` AC-S2-01: main4 has one Sandbox destination on entry, return and reload: expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `routes.spec.ts` AC-S2-01: all31Helped2 has one Sandbox destination on entry, return and reload: expect(locator).toHaveAccessibleName(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /^Build it\b/ / Received string: "Free build"
- `routes.spec.ts` AC-S2-02: two taps restore the legacy bridge and edits stay in progress through Menu and reload: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /(?:Start on an empty site/Your free build) · unlimited spending
- `routes.spec.ts` AC-S2-02: cancel and edit a remix without touching the old bridge or writing outside sandbox storage: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /(?:Start on an empty site/Your free build) · unlimited spending
- `routes.spec.ts` AC-S2-02: failed remix reads still allow an empty Free build: expect(locator).toContainText(expected) failed / Locator: getByTestId('sandbox-free') / Expected pattern: /(?:Start on an empty site/Your free build) · unlimited spending
- `routes.spec.ts` AC-S2-04: identify twins, open in two taps and manage the chosen ID to the empty state: expect(locator).toBeVisible() failed / Locator: locator('.screen, [role=dialog], main').filter({ has: getByTestId('sandbox-free') }).last().getByRole / Expected: visible

---

## Earlier handoff: S5 tests

**26 December 2026 · S5 TESTS · `codex/s5-tests` · ready for Claude re-review**

| Revision | SHA |
|---|---|
| Starting origin/main | `706284f85c62141e62a39fd37e5cdcd7cf4fe68f` |
| Approved [S5 criteria](../acceptance/S5-monster.md) on claude/modest-babbage-mbzc29 | `d864d71360b0dedd0e36a104a243c8f8e58a6ee5` |
| Unchanged criteria alone | `c309cdcc9561b4af157dca6fce6e0848fcde23b2` |
| Loadable stubs only | `317e755cb166321ae83695cafdbda38995e40445` |
| S4 build on origin/claude/s3-build-a | `23e522bf7ffc96253246223d0ec3fb3deb8ac51b` |
| Reviewed branch tip | `383af262bc5a93ba2fa54b1a76709b8de139fafe` |
| Review fixes tested before this handoff | `3c4f1bd3458f3d12d126cfc74bbeb9a136985cc6` |
| Original test run | `addb21965e3f9cf94435a48eba1931882b805c9e` |

The final commit updates this handoff only. No PR or implementation. S5 is planned in h, with S4 alone in g. The [tests](../../tests/acceptance/s05/) leave earlier acceptance tests untouched. The only source additions are the three unreferenced stubs for the new modules. The run tests use S4's existing class and a structural type for the proposed members.

## Review 1 follow-up · 26 December 2026

The user approved both points in Claude’s review. The revised criteria were copied unchanged in their own commit. The separate phase 1 limit is gone from the S5 script and both staged patches. Neither underlying size spec checked a phase total, so no size-test revision is needed. The S4 patch had the same obsolete addition as S3. The fixture and all determinism assertions are unchanged.

| Targeted rerun | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `npx playwright test tests/acceptance/s05/size.spec.ts --project acceptance` | 1 | 0 | 1 | 0 |
| `npm run acceptance:logic -- tests/acceptance/s03/{plan,cause,messages,replay}.test.ts` on starting main with the updated s3.patch | 99 | 95 | 4 | 0 |
| `npm run lint` | — | exit 0 | — | — |
| `npm run typecheck` | — | exit 0 | — | — |

The size assertion stopped at `fixture check: a build with "The monster thumped the road"` before measuring bytes. The four S3 failures match the [recorded assertion messages](#revised-s3-logic) for the aimed plan, latest cause, diagnosis and replay fields. The wider results below are from the original run.

## What comes next

Claude reviews the pushed SHA. Wait for test approval. Apply the [staged revisions](../../tests/s5-updates/README.md) in the respective builds. Refresh the S4 patch if that branch changes before merge. The specified S4 branch has a later 20,500-byte S4 allowance. Its size script is untouched.

- PR A covers AC-S5-01, 02, 03, 06 and 07 in engine, strength, words and the first determinism spec. PR B covers 04, 05 and 08–12, including the second determinism spec. Set `S5_WEBKIT=1` to exercise that spec file in WebKit. The acceptance project here ran Chromium only.
- AC-S5-02 uses provisional probe checkpoints. The S5 build replaces the values in `tests/fixtures/determinism/hashes-monster.json` once from the real implementation with a dated note. Node, Chromium and WebKit must match the same file.
- AC-S5-13 measures each PR over its own merge base. Run `sh tests/acceptance/s05/compare-size.sh` on A, then supply A's recorded base and head on B. The combined growth limit is 8,500 bytes and the overall limit is 531,000 bytes.
- AC-S5-14 is a [checklist](../../tests/acceptance/s05/manual.md) only. The visual layer order, body placement and scale require play. Browser checks use DPR 1 as requested, including touch. Below 1,100 px the short label is conditional on the implementation using the approved fallback. The full label is valid if it fits.

## Probe evidence

In a detached copy of starting main I adapted the design's older `src/s3-monster.patch` to S3's current ground and moment interface. I used its road contact and waveform, with Extreme raised to 48 kN as approved. The original probe ran with repeating traffic at frame zero for 25 seconds. The 7 m Severe starter reproduced M2 at 1.69 s, road cut at 1.70 s, 15 broken by 5.5 s, last break at 3.79 s. I used S3’s fingerprint helper on the four approved plan cases, without traffic repetition as in S3, to record only the new hashes. All 23 strength checks passed against the disposable probe, including the 6.6 and 18 kN margins. The two fixed-deck bearing checks and the all-miss control also passed there.

For the damaged fixture I swept reference bridges, first at seed 1 then at integer aims, with the car and S4’s actual joining, stopping and crossing checks. I supplied a probe thump instead of a shake to that disposable run. An intact deck alone was misleading when soil supports came loose. **Stone viaduct, Severe aimed at 3 m**, broke M34 on frame 104. One of 72 pieces broke, zero supports came loose, and the car finished on frame 571 with the road open. The reference and fixed inputs are in `fixtures.ts`. No probe changes were copied into the game.

## Original verification at addb2196

Node 24.24.0. The Playwright CDN returned 403 and the system Chromium launcher lacked its executable. The local Playwright cache used the Chromium 158.0.8127.0 headless binary from @sparticuz/chromium. The environment denied the tsx CLI's IPC socket, so its local npm executable launched the same scripts via `node --import tsx`. Neither workaround changes tracked files or dependencies. The GitHub connector wrote the commits because the shell remote allowed fetch but had no push credentials. Git fetched the published branch back and the trees matched.

Counts below exclude skipped tests from the run column. Dashes denote commands without individual test cases.

| Command and tree | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `npm run acceptance:logic -- tests/acceptance/s05/` on tested S5 | 97 | 5 | 92 | 0 |
| `npx playwright test tests/acceptance/s05/ --project acceptance` on tested S5 | 42 | 0 | 42 | 0 |
| Same browser tests copied onto S4 with `BRIDGE_FAST_FAIL=1 BRIDGE_SKIP_BUILD=1` | 42 | 0 | 42 | 0 |
| `npm run acceptance:logic -- tests/acceptance/s03/` on starting main plus s3.patch | 120 | 116 | 4 | 0 |
| `npx playwright test tests/acceptance/s03/ --project acceptance` on that copy, default base already draws disasters | 5 | 5 | 0 | 1 |
| Same S3 patched browser run with earlier comparison base and existing builds | 6 | 6 | 0 | 0 |
| `npm run acceptance:logic -- tests/acceptance/s04/` on S4 plus s4.patch | 40 | 38 | 2 | 0 |
| `npx playwright test tests/acceptance/s04/ --project acceptance` on that copy | 76 | 69 | 7 | 0 |
| Unpatched S4 Edit control run, `-g 'Edit after collapse\|Edit via Shake\|widest Edit'` with fast waits | 5 | 0 | 5 | 0 |
| `CI=true npm run -s test:acceptance -- --only S1,S2,S3` on tested S5 | 554 | 554 | 0 | 0 |
| `npm test` | 861 | 861 | 0 | 0 |
| `npm run lint` | — | exit 0 | — | — |
| `npm run typecheck` | — | exit 0 | — | — |
| `npm run trace` | — | 13/13 automated, 1 manual | — | — |
| `sh tests/acceptance/s05/compare-size.sh` on tested S5 | 1 | 1 | 0 | 0 |

The CI-mode count is S1 313 logic and 93 browser, S2 26 browser, S3 116 logic and 6 browser. I exported `S3_BASE_SHA=f13825adbabdad537cc94718e914361a71895ae9` for the ordinary drawing comparison so it ran. Both test-only size builds were 473,239 bytes, zero growth. Actual A and B growth remains to be measured. Repository typecheck excludes planned milestones. A separate TypeScript run including src, tests/acceptance/s05 and tests/support/hook.ts passed on the tested SHA. An unfiltered development check also included unfinished milestones and reported errors outside S5.

S5's five passing controls cover invalid monster input, unchanged earlier hashes, all three shares missing and both existing replay formats. The failures below are assertions. Initial JSON loader and absent-method issues were fixed before these counts. No collection errors counted.

## Browser assertion messages

| Tests | Assertion and observed value |
|---|---|
| S5 on main, all 39 cases in access.spec and room.spec | `Sandbox offers Destroy it (sandbox-destroy)` expected true, received false |
| Same cases on S4, except the chooser names check (38) | `Disaster button is visible` expected true, received false |
| S5 on S4, chooser names check | `expect(locator).toHaveAccessibleName(expected) failed` expected “Disaster: Earthquake”, element(s) not found |
| Both S5 runs, AC-S5-02 Chromium | `expect(received).toEqual(expected) // deep equality` all 40 checkpoints differ from the stored Monster runs |
| Both S5 runs, AC-S5-05 Chromium | `the monster cut the starter` expected the ending to be in [cut, fell], received undefined |
| Both S5 runs, AC-S5-13 | `fixture check: a build with "The monster thumped the road"` expected true, received false |
| S4 patch, AC-S4-05 dock | `expect(locator).toHaveText(expected) failed` expected eight buttons starting with Earthquake, received seven starting with Strong |
| S4 patch, AC-S4-09 tab order | `expect(locator).toBeFocused() failed` destroy-disaster element(s) not found |
| S4 with and without patch, AC-S4-08 Edit after collapse | `expect(locator).toBeHidden() failed` hud-budget expected hidden, received visible |
| S4 with and without patch, AC-S4-08 Edit via Shake it! | `expect(locator).toHaveAccessibleName(expected) failed` expected Shake it!, received Test |
| S4 with and without patch, AC-S4-08 widest Edit at 1024, 1280 and 1366 | `expect(locator).toHaveText(expected) failed` expected /Shake it!/, received Test at each width |

The last five Edit failures reproduce on the untouched S4 SHA. Its toolbar work is pending. The S4 patch introduces only two browser failures and two logic failures. No main-lane test was edited.

## Reproducing the red checks

For each patch start with a clean detached worktree at the SHA in the revisions table. Run `git apply` with the absolute path to that patch. Run the two acceptance commands in that copy. For the S3 browser rerun use the comparison base above and `BRIDGE_SKIP_BUILD=1` after the first browser run. For the S4 baseline run only the five affected cases in `tests/acceptance/s04/edit.spec.ts` on a second clean copy without the patch. For the supplementary S5 browser run copy the S5 folder and hash file into that clean S4 tree after its builds. The S5 browser test names in both environments are identical. The only change between the first S4 patch run and its final logic rerun was a test-only type assertion for the Heavy river reference. The browser files did not change.

The expected failures are useful at different stages. S5 room assertions on main establish the missing entry. Running them with S4 present establishes the missing chooser. Neither demonstrates the eventual dock measurements, animation timing or gestures. Those need the PR B implementation. The two separate checks with live browser bundles cover engine checkpoints and the end-to-end run sequence.

## Monster logic

Vitest messages retain the runner’s abbreviations. Identical messages share a row.

| Failing check | Assertion message |
|---|---|
| AC-S5-01: strong monster and quake plans round trip without adding keys<br>AC-S5-01: severe monster and quake plans round trip without adding keys<br>AC-S5-01: extreme monster and quake plans round trip without adding keys | `expected { ok: false, …(1) } to strictly equal { Object (ok, plan) }` |
| AC-S5-01: even an undefined aim key is invalid on a quake | `expected true to be false // Object.is equality` |
| AC-S5-01: deterministic event maths uses core trig and no host clock or DOM | `expected '\nimport type { EventStrength } from …' to contain 'core/trig'` |
| AC-S5-02: visit duration, starts and strengths are fixed | `expected +0 to be 5.5 // Object.is equality` |
| AC-S5-02: three strong half sines share 6 kN equally across one metre<br>AC-S5-02: three severe half sines share 20 kN equally across one metre<br>AC-S5-02: three extreme half sines share 48 kN equally across one metre | `expected [] to deeply equal [ 6.5, 7, 7.5 ]` |
| AC-S5-02: no force between or outside thumps and no ground motion | `expected { ax: -0.823981833979145, …(1) } to deeply equal { ax: +0, ay: +0 }` |
| AC-S5-02: a queued thump starts on the next frame and replaces a quake for 330 frames | `expected { kind: 'quake', …(2) } to deeply equal { kind: 'monster', acting: true, …(1) }` |
| AC-S5-02: a second visit supersedes the first, then a quake cancels all pushes<br>AC-S5-03: starter strong × 1, traffic true, every half metre holds<br>AC-S5-03: starter strong × 1, traffic false, every half metre holds<br>AC-S5-03: starter strong × 1.1, traffic true, every half metre holds<br>AC-S5-03: starter severe × 0.9, traffic true, every half metre cuts<br>AC-S5-03: starter severe × 1, traffic true, every half metre cuts<br>AC-S5-03: starter severe × 1, traffic false, every half metre cuts<br>AC-S5-03: starter extreme × 1, traffic true, every half metre cuts<br>AC-S5-03: starter extreme × 1, traffic false, every half metre cuts<br>AC-S5-03: Strong spares first-crossing with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares wider-gap with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares stronger-stuff with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares soft-ground with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares river-crossing with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares cable-stays with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares marsh with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares heavy-river with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares the-canyon with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares last-crossing with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares stone-arch with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares stone-viaduct with its own vehicles at seeds 1 to 3<br>AC-S5-03: Strong spares railway-truss with its own vehicles at seeds 1 to 3<br>AC-S5-03: Heavy river at 11.5 m survives Extreme, traffic true<br>AC-S5-03: Heavy river at 11.5 m survives Extreme, traffic false | `expected { …(7) } to have property "push"` |
| AC-S5-02: paw reactions, highest segment only, split 3:1 | `expected [ +0, +0, +0, +0 ] to deeply equal [ NumberCloseTo 0 (6 digits), …(3) ]` |
| AC-S5-02: paw reactions, one share misses without redistribution | `expected [ +0, +0, +0, +0 ] to deeply equal [ NumberCloseTo 4.5 (6 digits), …(3) ]` |
| AC-S5-02: a paw without road pressure never collides with the car | `expected [ …(2) ] to deeply equal [ …(2) ]` |
| AC-S5-02: Node matches four fixed monster checkpoint sequences | `expected { 'starter/strong': { …(2) }, …(3) } to deeply equal { 'starter/strong': { …(2) }, …(3) }` |
| AC-S5-07: strong records the correct visit and still ground only while visible<br>AC-S5-07: severe records the correct visit and still ground only while visible<br>AC-S5-07: extreme records the correct visit and still ground only while visible | `expected { offset: { …(2) }, …(2) } to match object { offset: { x: +0, y: +0 }, …(1) }` |
| AC-S5-07: first break keeps its cause and visit beyond the rolling history | `expected 3.5833333333333335 to be close to 1.7, received difference is 1.8833333333333335, but expected 0.05` |
| AC-S5-01: every road push is guarded by the presence of events | `at least one push, all inside if (this.events): expected [] to include true` |
| AC-S5-06: during the monster's visit, car on road true, exact explanation and vehicle clause<br>AC-S5-06: during the monster's visit, car on road false, exact explanation and vehicle clause<br>AC-S5-06: after the monster left, car on road true, exact explanation and vehicle clause<br>AC-S5-06: after the monster left, car on road false, exact explanation and vehicle clause<br>AC-S5-06: before the monster came, car on road true, exact explanation and vehicle clause<br>AC-S5-06: before the monster came, car on road false, exact explanation and vehicle clause | `expected 'Wood member M7 failed in buckling at …' to be 'Wood member M7 failed in buckling at …' // Object.is equality` |
| AC-S5-06: long-wood-strut uses only event rules, no building advice or estimate<br>AC-S5-06: shallow-truss uses only event rules, no building advice or estimate<br>AC-S5-06: square-unbraced uses only event rules, no building advice or estimate<br>AC-S5-06: soil-heavy uses only event rules, no building advice or estimate<br>AC-S5-06: cable-compression uses only event rules, no building advice or estimate<br>AC-S5-06: long-deck-span uses only event rules, no building advice or estimate<br>AC-S5-06: deck-gap uses only event rules, no building advice or estimate<br>AC-S5-06: deck-short uses only event rules, no building advice or estimate<br>AC-S5-06: tilt uses only event rules, no building advice or estimate<br>AC-S5-06: steep-road uses only event rules, no building advice or estimate<br>AC-S5-06: step-road uses only event rules, no building advice or estimate<br>AC-S5-06: wood-tie uses only event rules, no building advice or estimate<br>AC-S5-06: self-weight-buckle uses only event rules, no building advice or estimate<br>AC-S5-06: timeout uses only event rules, no building advice or estimate<br>AC-S5-06: convoy-pullout uses only event rules, no building advice or estimate | `expected 'The earthquake shook the ground under…' to match /^The monster thumped the road/` |
| AC-S5-06: deck-gap before the visit preserves the vehicle sentence | `expected 'The road isn\'t continuous: there\'s …' to contain 'before the monster came'` |
| AC-S5-06: steep-road before the visit preserves the vehicle sentence | `expected 'The car got stuck before the earthqua…' to contain 'before the monster came'` |
| AC-S5-06: timeout before the visit preserves the vehicle sentence | `expected 'Time ran out after 2 s, before the ea…' to contain 'before the monster came'` |
| AC-S5-04: a thousand seeds repeat on the inward half metres of the middle 60 percent | `expected 0 to be greater than or equal to 2.5` |
| AC-S5-04: fixed starter seeds and First crossing seed 1 | `expected [ Array(10) ] to deeply equal [ Array(10) ]` |
| AC-S5-04: nextSpot skips the duplicate half metre at seed 9 | `expected { seed: +0, at: +0 } to deeply equal { seed: 10, at: 6 }` |
| AC-S5-04: surprise at 7, hold, then another surprise hits 8<br>AC-S5-04: Put it back after a hold reveals 7 and cancels the move<br>AC-S5-04: cut keeps the ring, New spot advances it without calling<br>AC-S5-04: aim clamps and rounds, survives restore and hides only while Earthquake is chosen<br>AC-S5-05: from frame 0 through 329 neither kind can interrupt a visit or change its fist<br>AC-S5-05: frame 59 is guarded, frame 60 replaces a quake, visits consume no quake seeds<br>AC-S5-05: starter shows all three thumps after an early cut and ends at departure<br>AC-S5-05: First crossing shows all three thumps after an early cut and ends at departure<br>AC-S5-05: Wider gap shows all three thumps after an early cut and ends at departure<br>AC-S5-05: Heavy river earns held-extreme, traffic true, closest uses acting frames<br>AC-S5-05: Heavy river earns held-extreme, traffic false, closest uses acting frames<br>AC-S5-05: Stone viaduct stays open after losing M34 and switching keeps the damage | `Destroy it opens with Earthquake: expected undefined to be 'quake' // Object.is equality` |
| AC-S5-09: the white-edged ink ring is distinct from selection, Where and stress | `expected { colour: '', edge: '' } to deeply equal { colour: '#1e1b2e', edge: '#ffffff' }` |
| AC-S5-10: rise over 1.1 seconds, stay up through 4.7, sink by 5.5 | `expected 0 to be greater than 0` |
| AC-S5-10: fist contacts for 0.3 s at 1.6 and is raised by +0.75<br>AC-S5-10: fist contacts for 0.3 s at 2.6 and is raised by +0.75<br>AC-S5-10: fist contacts for 0.3 s at 3.6 and is raised by +0.75 | `expected +0 to be close to 1, received difference is 1, but expected 0.005` |
| AC-S5-10: Reduce Motion suppresses rise and sink but keeps every fist movement | `expected { x: +0, up: +0, lift: +0, facing: '' } to deeply equal { x: +0, up: 1, lift: +0, facing: '' }` |
| AC-S5-10: the fist reaches either bank and the body faces it | `expected { x: +0, up: +0, lift: +0, facing: '' } to match object { x: +0, facing: 'left' }` |
| AC-S5-10: Rumble and Rift use exactly the handoff palette including ink and eye white | `expected Set{} to deeply equal Set{ '#724D80', '#D6A9E8', …(5) }` |
| AC-S5-10: fills clear all physics swatches and 101 samples per ramp by ΔE2000 18 | `expected [] to include '#724D80'` |

## Revised S3 logic

Vitest messages retain the runner’s abbreviations. Identical messages share a row.

| Failing check | Assertion message |
|---|---|
| AC-S3-06: diagnosis names the disaster that caused the break | `expected 'Wood member M7 failed in buckling at …' to contain 'during the monster\'s visit'` |
| AC-S3-05: a thump replaces the planned quake for 5.5 seconds | `expected { kind: 'quake', …(2) } to deeply equal { kind: 'monster', …(2) }` |
| AC-S3-08: only a visit adds monster replay data | `expected { offset: { …(2) }, …(2) } to match object { monster: { aim: 7, look: 'rumble' } }` |
| AC-S3-02: Monster needs aim and Earthquake forbids it | `expected { ok: false, …(1) } to deeply equal { Object (ok, plan) }` |

## Revised S4 logic

Vitest messages retain the runner’s abbreviations. Identical messages share a row.

| Failing check | Assertion message |
|---|---|
| AC-S4-03: both calls share the guard and a visit blocks restarts | `expected undefined to be true // Object.is equality` |
| AC-S4-04: Extreme monster rewards a survivor without traffic | `expected DisasterRun{ design: { …(4) }, …(21) } to have property "choose"` |
