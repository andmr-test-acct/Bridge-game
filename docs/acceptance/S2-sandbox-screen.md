# S2 — Sandbox screen

**Criteria draft for review · 2026-12-24 · one slice.** The owner chose option B in the [decision log](https://github.com/andmr-test-acct/Bridge-game/blob/da10a8dcd8d25761aeaea27c05814f70d8476b12/docs/sandbox/decisions.md). See the [menu options](https://github.com/andmr-test-acct/Bridge-game/blob/da10a8dcd8d25761aeaea27c05814f70d8476b12/docs/design/sandbox-menu-options.md). Keep S1's forms, rows, warnings and controls wherever possible. Keep the choices independent so another can be added later. No earthquake entry, placeholder, new art or changes to physics, budgets or save formats.

## Owner’s decisions · 2026-12-24

The [answers](https://github.com/andmr-test-acct/Bridge-game/blob/97229ce0d0c5ef1b9eb4b70867e69f85d29f662a/docs/sandbox/decisions.md) settle all questions from [review 1](https://github.com/andmr-test-acct/Bridge-game/blob/97229ce0d0c5ef1b9eb4b70867e69f85d29f662a/docs/sandbox/reviews/s2-criteria-review-1.md). Keep the list plain, use fixed Free build text and allow 3,000 bytes. The build waits for the new-player play-test findings.

Sandbox is a full `Screen` in `src/game.ts`, like `'levels'`. Back, Cancel, Menu and browser Back share the game’s navigation route. On-screen actions change the game screen or close the current layer directly, without relying on `history.back()` or a later browser event. Where history works, keep it in step and handle browser Back once. Coordinate changes to `src/game.ts` and `src/app.ts` with the main lane and notify the coordinator when the build starts.

## Criteria

- **AC-S2-01** `[Browser]` **One way into Sandbox.** On the opening, show these real buttons in order, with only the first primary. For a new player show Play, Sandbox. For a returning player show Continue, Choose a level, Sandbox. On completion show Choose a level, Sandbox. Remove Remixes from both the page and the accessibility tree. Keep AC-M20-02's destinations for the campaign, Continue label, messages, focus, immediate availability and unobstructed storage notice. Check after returning and reloading too. *Revised 2026-12-26 (S4: Sandbox gains a third choice, Destroy it; applies from the S4 build, whose tests are in `tests/s4-updates/`; the user agreed).* *Revised 2026-12-29 (M26 adds Discover before Sandbox; the user agreed)*
  - In all three states, Sandbox (`menu-sandbox`) opens a full screen headed **Sandbox**. Show Back, two large side-by-side buttons **Free build** and **Remix a level**, then **Your remixes**. Never skip this screen, even on a first visit. Explain unlimited spending and that remixes leave the campaign alone.

- **AC-S2-02** `[Browser]` **Continue free build in two taps.** Sandbox then Free build (`sandbox-free`) opens the original Build site. Show the fixed line “Open your last bridge or start on an empty site.” Omit previews and live save details. With no bridge start empty. With an older saved bridge restore its joints and members exactly. Keep AC-M22-05's identity, materials, vehicle choices and saving. Check an edit survives Menu and reload in the same progress record. No import, copy, conversion or new remix. Compare a consistent remix store before and after.
  - With both kinds of bridge present, inspect the screen, cancel creation, open and edit a remix, then reopen Free build. The old bridge stays intact. Keep AC-S1-21's zero writes outside sandbox storage for the remix workflow, including visiting and leaving this screen. Check actual free-build edits separately. A failed remix read still leaves Free build reachable.
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* it takes three taps: Sandbox, Build it, then the site. The rest holds for the Sandbox site.

- **AC-S2-03** `[Browser]` **Remix a cleared level.** Explain “A level you’ve cleared”. With no eligible levels keep the choice visible and disabled with “Earn a star first. Help counts too.” Existing readable saves still open. Otherwise Remix a level opens a separate chooser with exactly AC-S1-09’s eligible levels, including helped stars, in collection and original number order. Show collection, number and name. Use a plain list of S1’s level buttons without pictures or cards. Refresh eligibility on each visit.
  - A level opens S1’s labelled start and name form. Keep Empty, Road, Best and Last, unavailable reasons, fresh choices on changing level, automatic saving and AC-S1-24 and 25. Select the first unused Remix number, preserve corrections, warn across levels and refuse a duplicate on the same level. Enter and Create each submit once. A successful creation opens the chosen bridge in Build.

- **AC-S2-04** `[Browser]` **Find and manage your remixes.** Show the refreshed list directly below both choices in visual, reading and keyboard order. With no saves say “No remixes yet” under Your remixes. Sandbox then Open takes two taps. Keep AC-S1-16 to 20 and 26 to 28. Show the literal name and saved level name, “Most recently changed first”, descending saved time then ascending ID in code-unit order. Damaged and newer rows follow in ID order with their reasons. Keep IDs off screen and in accessible names and action targets. *Revised 2026-12-26 (S4: Your remixes follows all three choices, and three saves still fit; applies from the S4 build, whose tests are in `tests/s4-updates/`; the user agreed).*
  - Open, Rename and confirmed Delete act on the chosen ID, including existing twins. Make Open the clear grape action. Set quieter Rename and Delete controls apart from Open and each other. Keep the existing rows without pictures, cards, counts or an illustrated empty state. Keep Enter for Rename, validation, cancellation, refreshed order and the last-row empty state. Keep read-only, recovery, refused write and partial success behaviour. On a newer index disable creation and changes, explain why and allow readable saves to open. A failed read shows its reason and any recovered rows. Keep warnings visible and announced. Preserve AC-S1-30’s priority for creation even with 100 saves.

- **AC-S2-05** `[Browser]` **Go back one step.** Check each route with Back or Cancel, Escape and the browser’s Back. From Create return to the chooser and focus its level. From the chooser return to Sandbox and focus Remix a level. From Rename or Delete return to the same row and action. From Sandbox return to the opening and focus Sandbox. Cancel without writing. Restore the invoking control in view where it survives. After deletion focus the next row, the preceding row if last, or Free build if empty. *Revised 2026-12-26 (S4: Back from Destroy it returns focus to its choice; applies from the S4 build, whose tests are in `tests/s4-updates/`; the user agreed).*
  - **Without browser history**, install an init script before the game starts that makes both `history.back` and `history.pushState` do nothing. Use only on-screen controls. Cancel Create, go Back through the chooser, cancel Rename and Delete, then go Back to the opening. Verify each destination, focus and unchanged saves. Enter Free build and a saved remix separately and use Menu in each. Both return to a usable opening without waiting for a history event. Run the browser Back checks separately with working history.
  - From either kind of Build, **Menu goes straight to the opening**. Browser Back immediately after entry into Build returns to Sandbox with the list refreshed and focus on Free build or the relevant Open action. Do not reopen a submitted form or repeat a write. Repeat entry and exit without stale steps or skipping the opening. Keep Escape’s Build meaning and AC-S1-17’s recovery on browser Back to a deleted bridge.

- **AC-S2-06** `[Browser]` **Reach every action.** Announce the Sandbox heading on entry and focus Free build. Use native buttons with visible focus, labelled fields and named row groups. Tab and Shift+Tab follow the visible order, including Back. Check button activation with Enter only. Space remains the pan control under AC-M2-07. Keep focus and input within the active screen or dialogue. Explain disabled choices in associated text. Keep the opening and game shortcuts inactive underneath. *Revised 2026-12-26 (S4: the third choice joins the Tab order; applies from the S4 build, whose tests are in `tests/s4-updates/`; the user agreed).*
  - Use S1’s wide font on laptops at 1366 × 768 and 1280 × 720 and landscape touch at 1024 × 768 and 1180 × 820, DPR 2 for touch. Centre the content up to 900 CSS px wide. Back, both choices and three ordinary single-line saves when present fit before scrolling. Scroll the list independently to row 100 while the choices stay reachable. Allow vertical scrolling in the chooser and forms. Check the last level, confirmations, 40-character unbroken names, long level labels and errors. Wrap text without overlap, clipping or sideways scrolling. Targets measure at least 44 × 44 CSS px. Keep AC-S1-22’s colours and Build, Test and results checks.

- **AC-S2-07** `[Manual]` **Try both routes without instructions.** Record laptop and real landscape iPad separately, including anything owed. Find your old bridge and a saved remix. Explain where each edit goes. Follow AC-S1-23 through creation, rename, deletion and recovery. Try keyboard only, touch, the on-screen keyboard and VoiceOver. Check the heading, choices, row identity and warnings by ear. Scroll to the last save, cancel, use browser Back at each depth and try Menu in both builds. On the iPad repeat the on-screen Back, Cancel and Menu routes from AC-S2-05 inside the Claude app. Record the app result separately from the browser result, including whether any control leaves you stuck.

- **AC-S2-08** `[Build]` **Keep the single file small.** Allow at most 3,000 bytes over the S2 build branch’s current merge base with origin/main and at most 470,000 bytes overall (AC-M14-27). Use the same Node version, npm ci and npm run build:single on both clean revisions. Record both full SHAs, non-empty dist-single/bridge-game.html byte counts and signed difference. Refresh when the base moves. Follow docs/TESTING.md §6 for retiring the growth check after merge.
  - *Revised 2026-12-25 (S2 has merged, #129):* the growth check is retired (docs/TESTING.md §6); only the overall limit is kept. *Revised 2026-12-25 (the user agreed):* it's 531,000, was 470,000 (AC-M14-27).

- **AC-S2-09** `[Browser]` **From a result, back to Sandbox.** *Added 2026-12-25 (found in the user's AC-S2-07 check; the user agreed).* After any test in the sandbox (Free build or a remix, passed or not), the result panel's last button reads "Sandbox" instead of "Level select" and opens the Sandbox screen with its refreshed list. Focus goes to that remix's Open button, or to Free build from Free build. A campaign level still offers "Level select", which opens the level select.

## Proposed revisions to six approved criteria

These notes are for approval. Leave the originals intact in this phase. Apply dated revisions only with the owner’s agreement.

| File in docs/acceptance | Criterion and title | Proposed revision |
|---|---|---|
| M20-visual-redesign.md | AC-M20-02 The buttons | *Revised 2026-12-24 (S2, option B).* Supersede the S1 addition. Remove Remixes in all states. Sandbox opens the Sandbox screen. Keep the original table and primary actions. |
| M22-sandbox-integration.md | AC-M22-05 The default sandbox doesn't change | Use Sandbox then Free build for the older save. Permit the route changes below to existing tests. Keep every storage and gameplay assertion. |
| S1-sandbox.md | AC-S1-14 Find your remixes | Replace the separate entry and direct launch with AC-S2-01 to 05. Add the chooser step on the way in and out. Supersede S1 UI Q3 and its impact table’s direct-entry wording. |
| S1-sandbox.md | AC-S1-22 Fit the screens and controls | Cover the full screen and chooser in place of the list panel. Keep forms, stress cases and all four sizes. |
| S1-sandbox.md | AC-S1-23 Play on a laptop and a real iPad in landscape | Find both routes via Sandbox. Replace Make a remix with Remix a level above Your remixes. Retain all play checks. Update the companion checklist in docs/sandbox/S1-ui-manual.md, “AC-S1-23 — Manual play checklist”. |
| S1-sandbox.md | AC-S1-30 Find the levels you can remix above your saves | Put the choice and eligibility message above saves. Move the levels into its chooser. Keep the ordering, empty and read-only guarantees. |

AC-M6-21 still has Sandbox on the main menu. AC-S1-29 already provides for retiring its growth limit. Neither needs new wording.

## Approved test impact

**78 automated title declarations in 38 files**, including callers that change only through a helper. Count each source title once, keeping its parameters, even when only the sandbox variant changes. The manual checklist is separate. Paths below are relative to tests/acceptance. The criteria branch starts at `daecc8ddd448d3bd1b6de9ef5325a5f146a81c9a`.

**Provisional recount.** At origin/main `263f280d38bf16570e41e1b76a728ec5dc65e342` and PR #124 head `97229ce0d0c5ef1b9eb4b70867e69f85d29f662a`, the same 38 main-lane and 40 S1 titles are affected. PR #123 changed m13/layout, m20/grid-note, m20/toolbar-fit, m20/toolbar-places and m20/support/toolbar.ts without changing their Sandbox paths or affected titles. Recount on origin/main after #124 merges, including any new history checks.

Of 43 files mentioning `menu-sandbox` under tests, 14 are historical copies or patches. Of 29 active files, 28 exercise the route or check its buttons. The remaining file, `m20/opening-fit.spec.ts`, already measures the retained buttons and needs no edit. Keep it as a regression check. Only `m20/opening-buttons.spec.ts` checks `menu-remixes` directly. S1 finds Remixes by role.

### When the changes land

Show this list to the coordinator before approval. The owner’s decision on the helper supersedes review 1’s suggestion to defer all route changes.

**Early tests-only PR.** In the tests phase add `openFreeBuild(page)` under `tests/support/`. Press `menu-sandbox` and wait for either Build or the Sandbox screen. If Sandbox appears, press `sandbox-free` and wait for Build. A single visibility check can race the transition. Fail on timeout or an unexpected destination. Preserve touch input for tap cases. Verify the same helper against both routes. S2’s own entry checks must always assert the intermediate screen and two taps.

Of the 38 main-lane titles, 37 use browser navigation and one is a logic title. Move compatible setup to the helper early, including shared callers. **33 main-lane titles need only that substitution.** The S1 budget check in ui-build can use it too. Preserve all existing assertions on main.

**Five main-lane titles need individual attention.** The inventory below gives their full titles.

- `m20/opening-buttons.spec.ts` (AC-M20-02, each state) needs new ordered buttons, no Remixes and an explicit Sandbox destination. Change these assertions with the build.
- `m20/opening-picture.spec.ts` (both AC-M20-04 titles listed below) needs the scenery removal check after Build and the helper inside every timing iteration before the clock starts. Keep the 150 ms measurement on the return to the opening. These setup changes can land early.
- `m20/selector-pictures.spec.ts` (AC-M20-13, only open levels) must still find no drawings in Build. With S2, browser Back goes via Sandbox before Play. Add the extra step and destination assertion with the build. The picture criterion stays unchanged.
- `m22/default-sandbox.test.ts` (AC-M22-05, older save) needs a title change only, with the build. No browser helper.

**S2 build PR.** Land assertions that depend on S2 together with the UI, including the S1 opening order in `s01/ui-create.spec.ts`, chooser, list and history changes. In `s01/ui-layout.spec.ts` and `s01/ui-failures.spec.ts` check the Sandbox screen in place of the opening behind the active layer. Keep the deleted-save fallback to the opening. Claude updates the campaign check. New gated S2 tests still precede the build.

### Changes by route

| Key | Titles | Proposed change |
|---|---:|---|
| F | 37 | Use openFreeBuild(page) for each visit, including re-entry and repeated visits. Preserve input mode, assertions and timing boundaries. In opening-picture reach Build before measuring Menu. In selector-pictures keep the no-draw check in Build, then use browser Back twice via Sandbox to reach Play. |
| O | 2 | Assert the three button orders without Remixes, its absence and the new destination. Continue via Free build to check Build and Menu. Update S1’s title, check the eligible source inside the chooser and back out one step at a time. |
| L | 15 | Enter through Sandbox and scope row, empty, error and layout checks to that screen. Change the entry diagnostic. Keep all assertions about saves. |
| C | 11 | Use L and enter Remix a level before selecting a source on creation. When already in the chooser select directly. Rename and Delete stay on the list. |
| P | 4 | Check the choice above the list. Check sources inside the chooser, return for row checks, and associate each empty message with the correct choice or heading. Update titles to match. |
| B | 4 | Use C. Add the chooser to cancellation, focus and Tab checks. Back twice from Create to reach rows, once to change source. Keep retries on the correct layer. |
| R | 2 | Use L and assert the visible Remix a level choice is disabled on a read-only index. Preserve row restrictions and opening checks. |
| G | 1 | Claude owns this change. Enter the chooser before each source in the campaign workflow. Keep the recorder, fixture check and storage comparisons intact. |
| T | 1 | Retitle to “Free build opens the bridge from an older save”. Keep the existing logic navigation and assertions. AC-S2-02 checks both buttons in the browser. |
| S | 1 | Once S1 fixes merge, retire the 2,000-byte comparison and retitle for the overall cap if still outstanding. Keep the ordering marker and overall check. |

Four shared support files also carry the route changes. In `m19/support/replay-fix-browser.ts` change openHeavy for large-sandbox only. In `m19/support/slice2-toolbar.ts` and `m20/support/toolbar.ts` change only the sandbox branches of openForToolbar and openToolbar. In `s01/ui.ts` update entry, list, active screen and dialogue locators, row scope and form navigation. Keep source as a level locator. Within specs, update openGame in M2, openCase in M21 and suggestion in S1. These helpers add no titles.

### Inventory for approval

| File | Existing title or title template | Change |
|---|---|---|
| `m02/scene-camera.spec.ts` | `AC-M2-06: the demo scene has two terrain banks and a 1 m grid, both banks visible by default` | F |
| `m02/scene-camera.spec.ts` | `AC-M2-07: pan with ${mode} drag` | F |
| `m02/scene-camera.spec.ts` | `AC-M2-08: wheel zoom is anchored at the cursor and clamped to its limits` | F |
| `m02/scene-camera.spec.ts` | `AC-M2-09: the canvas fills the window and its backing store is CSS size × devicePixelRatio after resize` | F |
| `m06/flow.spec.ts` | `AC-M6-21: the sandbox has every material and the vehicle picker, gives no stars, leaves progress alone and keeps its last design` | F |
| `m06/result.spec.ts` | `AC-M6-13: the starting speed and vehicle choice are kept; the sandbox panel has no stars` | F |
| `m07/opening.spec.ts` | `AC-M7-09: Replay is offered in the sandbox` | F |
| `m08/assisted.spec.ts` | `AC-M8-16: "Hints used: N of 4" shows when hints have been revealed on the level, and is hidden when none have been, and in the sandbox` | F |
| `m08/availability.spec.ts` | `AC-M8-09: there is no Show Solution button anywhere; before hint 4 nothing shows or loads the whole solution` | F |
| `m08/availability.spec.ts` | `AC-M8-19: in the sandbox the Hint button is hidden and there are no hints` | F |
| `m08/clear.spec.ts` | `AC-M8-24: Clear is in the Build toolbar after Redo, on a level, in the sandbox and on a custom level` | F |
| `m09/explain.spec.ts` | `AC-M9-13: after a loss the result panel shows Explain after the failure banner, on a custom level, a starter level and in the sandbox` | F |
| `m09/why.spec.ts` | `AC-M9-15: Why this works is hidden whenever the full guide isn’t on, and isn’t offered on a level without why or in the sandbox` | F |
| `m13/building.spec.ts` | `AC-M13-06: a level opens on the Build tool and Road, even with a saved design restored; the material isn’t remembered; the sandbox too` | F |
| `m13/layout.spec.ts` | `AC-M13-03: ${name}: every toolbar control keeps its box in every state and on every level; Cancel keeps its slot; no row starts or ends with a separator` | F |
| `m13/results.spec.ts` | `AC-M13-04: the top bar reads "Level {n} · {name}" on the main levels, "Sandbox" in the sandbox, and a custom level’s name` | F |
| `m18/train-drawn.spec.ts` | `AC-M18-24: in the sandbox at 1024 × 768 the picker offers "Train (28.0 t)" last, and the train crosses a sandbox bridge` | F |
| `m19/analysis-closed.spec.ts` | `AC-M19-23: Force Analysis comes back after a test, but not in the next level, nor in this one opened again, nor the sandbox` | F |
| `m19/guide-once.spec.ts` | `AC-M19-19: only First crossing shows it: not Wider gap, nor the sandbox` | F |
| `m19/lay-road-button.spec.ts` | `AC-M19-06: offered in the sandbox; on the Stone arch it is there but disabled, with the puzzle title` | F |
| `m19/toolbar-fit.spec.ts` | `AC-M19-08: laptop 1280 x 720: Erase and Lay road fit in two rows, and no other control has moved from where it is on main` | F |
| `m19/toolbar-fit.spec.ts` | `AC-M19-08: iPad 1024 x 768: Erase and Lay road are 44 x 44 px or more, fit in two rows, and no other control has moved` | F |
| `m19/replay-freeze.spec.ts` | `AC-M19-25: ${name}: stepping, jumping and dragging back block the page for at most 10 ms` | F |
| `m19/replay-freeze.spec.ts` | `AC-M19-25: ${name}: the same, for at most 20 ms with the CPU slowed 4 times` | F |
| `m19/replay-memory.spec.ts` | `AC-M19-27: after three tests of a large design, each replayed and left with Back to build, the page holds at most 1 MB more than after the first` | F |
| `m20/grid-note.spec.ts` | `AC-M20-24: the Stone viaduct has a shorter reminder, once; levels on the 0.5 m grid and the sandbox have nothing` | F |
| `m20/opening-buttons.spec.ts` | `AC-M20-02: each state has its buttons, in order, with one main button, usable at once; Play, Choose a level and Sandbox go where they say` | O |
| `m20/opening-picture.spec.ts` | `AC-M20-04: no image, font or request; nothing in the scenery takes a click or focus; gone in the sandbox and in a level` | F |
| `m20/opening-picture.spec.ts` | `AC-M20-04: the title is live text, one h1 with the game's name from one constant; the opening is made and laid out within 150 ms` | F |
| `m20/selector-pictures.spec.ts` | `AC-M20-13: only open levels are drawn, each once per page load, and none in a level or the sandbox` | F |
| `m20/test-bar.spec.ts` | `AC-M20-28: ${view.name}: in the sandbox the vehicle picker is out of reach during a test, and the choice is kept` | F |
| `m20/toolbar-fit.spec.ts` | `AC-M20-19: ${view.name}: every control keeps its box on every main level and in the sandbox, with each vehicle` | F |
| `m20/toolbar-places.spec.ts` | `AC-M20-17: ${view.name}: two rows in the agreed order, the title after Levels, the budget under Test; the sandbox and a world level too` | F |
| `m20/toolbar-title.spec.ts` | `AC-M20-20: ${view.name}: the number above the name, on main and world levels; the sandbox has only its name` | F |
| `m21/always-opens.spec.ts` | `AC-M21-02: a saved piece on an unknown joint, on ${c.where}: it opens empty with its toolbar, and you can build, test, leave and come back` | F |
| `m21/always-opens.spec.ts` | `AC-M21-02: on ${c.where}, the notice says so, and goes when you change the design` | F |
| `m21/always-opens.spec.ts` | `AC-M21-02: on ${c.where}, the notice goes when you leave the level` | F |
| `m22/default-sandbox.test.ts` | `AC-M22-05: the Sandbox button opens the bridge from an older save` | T |
| `s01/ui-build.spec.ts` | `AC-S1-16: only named saves hide the budget, even over it and after undo` | F |
| `s01/ui-create.spec.ts` | `AC-S1-14: ${state} keeps its primary action and destinations, with Remixes after Sandbox` | O |
| `s01/ui-create.spec.ts` | `AC-S1-14: no stars explains help and empty saves` | L |
| `s01/ui-create.spec.ts` | `AC-S1-14: reopening refreshes both a new save and a newly cleared level` | P |
| `s01/ui-create.spec.ts` | `AC-S1-14: only cleared levels, including assisted stars, by collection and original number` | P |
| `s01/ui-create.spec.ts` | `AC-S1-14: ${key} dismisses one layer, restores focus and cancels changes` | B |
| `s01/ui-create.spec.ts` | `AC-S1-15: explain starts, drop Best on changing to a level without usable saved designs` | C |
| `s01/ui-create.spec.ts` | `AC-S1-15: ${start} on ${from} creates and opens exactly the chosen bridge` | C |
| `s01/ui-create.spec.ts` | `AC-S1-15: labelled field accepts shortcuts as text and keeps the choice through invalid names` | C |
| `s01/ui-layout.spec.ts` | `AC-S1-22: ${view.name} opening, 100 rows, wrapping, rename, confirmation and long warning` | L |
| `s01/ui-layout.spec.ts` | `AC-S1-22: ${view.name} start form, grape action, stable two rows, one Test row and results` | C |
| `s01/ui-layout.spec.ts` | `AC-S1-22: Tab follows actions within each dialogue and the opening cannot fire underneath` | B |
| `s01/ui-campaign.spec.ts` | `AC-S1-21: listing, creating, opening, editing, testing, renaming, cancelling and deleting remixes of First crossing and Stone arch write nothing outside the sandbox` | G |
| `s01/ui-saves.spec.ts` | `AC-S1-17: automatic saving keeps two identical names separate through switching and reload` | C |
| `s01/ui-saves.spec.ts` | `AC-S1-17: an existing bridge still opens without a qualifying star` | L |
| `s01/ui-saves.spec.ts` | `AC-S1-18: cancel, correct and rename the last open twin to ${name.length} characters` | L |
| `s01/ui-saves.spec.ts` | `AC-S1-18: delete by ID, cancel first, reload and remove the last twin` | L |
| `s01/ui-saves.spec.ts` | `AC-S1-19: only confirmed deletion can change an unreadable or newer row beside a working bridge` | L |
| `s01/ui-saves.spec.ts` | `AC-S1-19: a newer index permits inspection and opening but no persistent changes` | R |
| `s01/ui-saves.spec.ts` | `AC-S1-19: ${fault} failure is not an empty list and leaves a way back` | L |
| `s01/ui-failures.spec.ts` | `AC-S1-20: ${operation} with a refused ${partial ? 'index update' : 'save operation'}` | C |
| `s01/ui-failures.spec.ts` | `AC-S1-20: the hundred-save limit refuses creation without evicting a neighbour` | C |
| `s01/names.spec.ts` | `AC-S1-24: accept the first suggestion and recalculate after creation and cancellation` | B |
| `s01/names.spec.ts` | `AC-S1-24: type over the first exact gap across levels and keep it through a start change and retry` | C |
| `s01/names.spec.ts` | `AC-S1-25: ${op} ignores composition and submits once on held Enter` | C |
| `s01/names.spec.ts` | `AC-S1-25: ${op} Enter and button give the same validation and allow correction` | B |
| `s01/names.spec.ts` | `AC-S1-25: ${op} warns before a different-level match and clears the warning on correction` | C |
| `s01/names.spec.ts` | `AC-S1-25: ${op} by ${method} refuses same-level matches even with a cross-level twin` | C |
| `s01/names.spec.ts` | `AC-S1-25: Enter allows a legacy twin to keep its trimmed name` | L |
| `s01/finding.spec.ts` | `AC-S1-27: visible levels and accessible IDs distinguish twins within and across levels` | L |
| `s01/finding.spec.ts` | `AC-S1-27: delete confirmation shows the twin and level with its ID only in the accessible name` | L |
| `s01/finding.spec.ts` | `AC-S1-27: unreadable and newer rows and confirmations show reasons and hide IDs` | L |
| `s01/finding.spec.ts` | `AC-S1-27: ${view.name} wraps literal save and saved level labels` | L |
| `s01/finding.spec.ts` | `AC-S1-28: timestamps then code-unit IDs before damaged rows on a ${state} index, including reload` | L |
| `s01/finding.spec.ts` | `AC-S1-28: ${change} moves the saved record to the top on refresh and reload` | L |
| `s01/finding.spec.ts` | `AC-S1-28: opening, cancelling and a refused save leave the order alone` | L |
| `s01/finding.spec.ts` | `AC-S1-30: level actions precede a long list visually, in reading order and by Tab` | P |
| `s01/finding.spec.ts` | `AC-S1-30: both empty messages follow their own headings` | P |
| `s01/finding.spec.ts` | `AC-S1-30: read-only list still identifies and opens saves without offering creation` | R |
| `s01/playtest-size.spec.ts` | `AC-S1-29: the build including the reordered list grows by at most 2,000 bytes` | S |

### Handoff to tests and build

Seek approval for the dated revisions and test inventory. Coordinate the shared opening and history with Claude. Keep Claude’s campaign protection under Claude’s ownership. Use the split above so existing gates keep working on main. Check S1 and S2 plus the affected M milestones, including opening fit, pictures, browser history and save isolation. Record manual results separately.
