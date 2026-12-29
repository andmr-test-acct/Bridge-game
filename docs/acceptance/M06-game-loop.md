# M6: Game Loop, Acceptance Criteria

**Status:** **Done**, signed off on 2026-11-21. All 23 criteria pass, including AC-M6-23 (explaining the pier), which was added from the manual testing. Approved on 2026-11-21 (revised after M5 and M12). Decisions: three starter levels ship in M6; the sandbox stays on the main menu; the result is a panel over the frozen scene, and closing it returns to Build automatically; the pier slot is bought by tapping its outline (option 1 of 5 considered; options 4 and 5 are in the post-MVP backlog).
**Goal:** a playable loop. It covers loading levels, the menus, terrain features, objectives and stars, the result screen, the failure banner and saving progress (§2, §7, §13).

**Conventions used by the tests** (full interfaces in the headers of `tests/acceptance/m06/`):
- **Levels:**
  - The format is level JSON version 2. It adds `road { start, end }` (where the approach roads meet the gap; each on the terrain), `goal { x }`, `stars { two, three }` (cost thresholds), and the optional `pierSlots`, `objectives` and `reference` (a design that passes the level).
  - `src/core/level-schema.ts` provides `migrateLevel`, `validateLevel` (errors as `"<path>: <message>"`) and `loadLevel`.
  - Bundled levels live in `src/levels/l01.json` onwards, exported as `LEVELS` and `BUNDLED_LEVEL_JSON` from `src/levels/index.ts`.
- **Piers:** designs gain `piers` (the IDs of bought slots). `Editor.buyPier(id)` and `Editor.sellPier(id)` buy and sell them, and a bought pier is an anchor with the slot's ID.
- **Scoring:** `src/scoring/objectives.ts` provides `registerObjective` and `evaluateLevel`, built in to VehicleCrossed, UnderBudget and CostTier.
- **Progress:** `src/storage/progress.ts` provides `Progress`, `isBetter`, `PROGRESS_KEY` and `PROGRESS_VERSION`.
- **UI test IDs:**
  - main menu: `main-menu`, `menu-play`, `menu-sandbox`;
  - level select: `level-select`, `level-tile` (`data-level-id`, `data-stars`, `data-locked`) holding `level-tile-assisted`, and `level-select-back`;
  - Build: `levels-button`;
  - result panel: `result-panel`, `result-title`, `result-stars`, `result-cost`, `result-thresholds`, `failure-banner`, `result-back`, `result-next`, `result-levels` (*Retry removed 2026-11-22 (M8 play-testing):* there's no `result-retry` any more);
  - `storage-notice`.
- **Test hook:** adds `getScreen()`, `getProgress()`, `getResult()` and `getBestDesign(id)`. `getLevel()` gains `id` and `pierSlots`. `loadLevel(json)` opens a level straight in Build, outside progress.

## Levels and terrain
- **AC-M6-01** `[Logic]` (§7.3, §11).
  - Every level bundled with the game passes the level schema.
  - Each of the deliberately invalid level fixtures is rejected with an error that names the field at fault, for example "anchors[1].type: unknown value 'clay'".
- **AC-M6-02** `[Logic]` (§11). A level fixture saved with an older `schemaVersion` is upgraded to the current version, and the upgraded copy passes the schema.
- **AC-M6-03** `[Logic]` (§14.2). Levels are built into the bundle, and the game makes no `fetch` or `XMLHttpRequest` calls while it runs. A test fails if either is called.
- **AC-M6-04** `[Logic]` (§7.1). Buying a pier slot adds the pier's cost to the design and adds a fixed anchor at the slot. Selling it again removes both. Both actions can be undone.
  - *Revised by AC-M13-08 (2026-11-30):* buying a pier now attaches any of your joints at its top, in the same undo step.
  - **In the UI:** an unbought slot is drawn as a dashed pier outline with its price. Tapping or clicking it buys the pier: it's drawn solid, its anchor appears, and the cost display goes up. Tapping it again sells it, and any members attached to its anchor are removed in the same undoable step. Members can only attach to a pier once it's bought.
  - *Amended 2026-11-29 (from M9 play-testing):* a bought pier can also be selected with the Select tool and sold with Delete, as one undo step. That's specified and tested as M9's AC-M9-24, so this done criterion's tests don't change.
  - *Revised 2026-12-16 (M16 pier placement): with the Build tool, a pier is bought or sold only from its part below the build area or its tag; inside the build area a press places a member (AC-M16-11). The Select tool still selects a bought pier anywhere in its column.*
- **AC-M6-05** `[Logic]` (§7.1). A level's anchors keep their type (rock or soil) and their pull-out capacity all the way into the simulation.

## Flow and progression
- **AC-M6-06** `[Browser]` (§2). Main menu → Level select → Build → Test → Result → (Back to build | Next | Level select) all work. *Retry removed 2026-11-22 (M8 play-testing).* The browser's Back button takes you back one screen. Esc does too on menus and the result panel. In Build, Esc keeps its building meaning (cancel a placement or clear a selection), and a **Levels** button goes back to level select.
  - *Revised 2026-12-23 (M20c; the user agreed), from the build of M20c1:* **Continue** also goes straight from the opening to Build (AC-M20-02).
- **AC-M6-07** `[Browser]` (§2). On a fresh profile, only level 1 is unlocked. Passing level N with at least ★ unlocks level N+1. Locked levels can't be opened.
- **AC-M6-08** `[Browser]` (§2). Level select shows, for each level, the best number of stars earned, whether it's locked, and the space reserved for the assisted badge (used in M8).
  - *Revised 2026-12-23 (M20c; the user agreed), from the build of M20c2:* a locked level shows its number and a padlock only, with no stars or name (AC-M20-09).
  - *Revised by AC-M13-15 (2026-11-30):* an unplayed tile reads "Not played yet", semi-solid stars are half-filled, and a key explains them.

## Objectives and scoring
- **AC-M6-09** `[Logic]` (§13). Both `VehicleCrossed` and `UnderBudget` are required. If either fails, the level isn't passed and earns 0 stars.
- **AC-M6-10** `[Logic]` (§13). `CostTier` gives:
  - ★ for passing;
  - ★★ when the cost is at or under the level's ★★ threshold;
  - ★★★ when the cost is at or under the ★★★ threshold.

  A cost exactly equal to a threshold earns that tier.
- **AC-M6-11** `[Logic]` (§13). A new objective that only exists in a test can be added to the registry and named in a level fixture, with no changes to the engine. It is then evaluated correctly.
- **AC-M6-12** `[Browser]` (§13). A design that's over budget can still be tested, so the player can learn from it. The result is "Not passed — over budget by $X".

## Result screen and failure banner
- **AC-M6-13** `[Browser]` (§2, §5). **The result panel, and returning to Build automatically.**
  - *Revised 2026-12-25 (M23, Clear and honest; the user agreed), [M23-clear-and-honest.md](M23-clear-and-honest.md):* the ★★ and ★★★ thresholds become the next star's only (AC-M23-58).
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* after a loss Help me fix it is the main button, second after Back to build (AC-M23-40).
  - *Revised 2026-12-24 (M17a; the user agreed), from the build of M17a ([M17a-engineers-badge.md](M17a-engineers-badge.md)):* after a three-star pass of your own, the panel also shows the gap to the engineer's cost, or the engineer's badge (AC-M17-36). That line takes the place of the ★★ threshold (AC-M17-37).
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* the Test bar's "Back to build" ends a test early (it was Reset). After a pass the panel also shows your best cost (AC-M20-32) and the next level's name (AC-M20-33), and each star target has a line of its own (AC-M20-34).
  - *Revised by AC-M13-04, 12, 13 and 14 (2026-11-30):* the panel appears 1 s after a win or 2 s after a loss, shows the level's number and name, has no dimming backdrop, shows the moment of failure behind it, and makes Next level the main button after a pass.
  - When a run stops (3 simulated seconds after its result, AC-M5-22), a result panel appears over the frozen scene, so the bridge or the wreck stays visible behind it.
  - After a win, it shows the stars earned and the cost compared with the ★★ and ★★★ thresholds.
  - After a loss, it shows the reason and the failure banner (AC-M6-14).
  - Its buttons are **Back to build** (the default), **Next** (only after a pass) and **Level select**, plus M7's **Replay**. *Retry removed 2026-11-22 (M8 play-testing).* (It used to have **Retry**: back to build and test again straight away. Replay does that job better.) Esc, or tapping outside the panel, counts as Back to build.
  - Any of these returns to Build automatically, with everything as it was before the test: the design, the camera, the tool, and Force Analysis open or closed with its load case. There is no separate Reset step. The Test bar's Reset button still ends a test early.
  - The starting speed and vehicle choice are preferences, so they stay as they were.
  - In the sandbox, the panel shows the outcome and failure banner without stars.
  - *Note added 2026-11-21 for M7:* M7 adds a **Replay** button to the panel after every result. It's the one button that doesn't return to Build: it opens the replay, and leaving the replay brings the panel back (AC-M7-06, AC-M7-07).
- **AC-M6-14** `[Browser]` (§5). **The failure banner.**
  - *Revised 2026-12-25 (M23, Clear and honest; the user agreed), [M23-clear-and-honest.md](M23-clear-and-honest.md):* the game's banner says "Your bridge folded." first when nothing broke and it did (AC-M23-53). The tools' own banner doesn't change.
  - When a member breaks, the banner text follows this exact pattern: "{Material} member {id} failed in {mode} at {utilisation}% of capacity when the {vehicle} was at {position}% of the span." For example: "Wood member M12 failed in buckling at 134% of capacity when the truck was at 62% of the span." The values match `SimResult.failure`, rounded to whole numbers.
  - Anchor pull-outs and mechanisms use their own wording.
  - *Revised 2026-12-24 (the user's remix play-test; the user agreed):* on the result panel and in the replay, plain words say what broke, how, and where the vehicle was. The piece's number and percentage are left to Explain.
    - "A {material} piece was pulled too hard and snapped when the {vehicle} was {position}% of the way across."
    - Buckling: "… was squeezed too hard and buckled …". Crushing: "… was squeezed too hard and was crushed …".
    - A cable is "A cable". An anchor: "A soil anchor was pulled out of the ground when …".
    - With no vehicle position, the sentence ends before "when". The other sentences stay as they were.
  - *Revised 2026-12-25 (the user's play-test of M23):* the sentence says which part of the bridge gave way and how, for example "The top of your bridge was squeezed too hard and gave way." It gives no percentage and no member number, and leaves the place to Explain. Every sentence is in AC-M23-30.
    - The pattern above stays in the level tools' messages (`failureBanner`: `npm run validate`, AC-M10-06).
  - When nothing broke but a vehicle fell, the banner says whether it fell into the gap or was left hanging off the edge (AC-M5-23), or that it stalled, or that time ran out.

## Levels from M5 onwards, the sandbox and touch (added 2026-11-21)
- **AC-M6-19** `[Logic]` (§7). **Levels say where the road meets the banks.** Each level defines its approach roads (where the road on each bank meets the gap) and its goal flag, and the simulation uses them instead of guessing from the outermost anchors (the M5 stopgap). A level whose road ends aren't on its terrain is rejected, with the field named.
- **AC-M6-20** `[Logic]` (§7.3, §12). **Three starter levels ship with M6:** rock with a car, soft soil with a truck, and a river with a pier slot and a truck. Each has a hand-set budget and ★★ and ★★★ thresholds, hints left for M8, and a reference design that passes it under budget (checked by a test). The optimiser in M10 recalibrates them, and the full set of ten comes in M11.
- **AC-M6-21** `[Browser]` (§11). **The sandbox stays on the main menu.** It has every material and the vehicle picker. It awards no stars, doesn't affect progress, and its last design is saved like a level's.
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* there is one free build for each site, not one in all.
- **AC-M6-22** `[Browser]` (M12). **The new screens follow the touch rules.** The main menu, level select and result panel work by touch in both iPad orientations, with controls of at least 44 × 44 px and nothing cut off.

## Explaining the pier (added 2026-11-21, from your manual testing)
- **AC-M6-23** `[Browser]` (§7.1). **The level explains how the pier works.**
  - *Revised by AC-M13-08 and AC-M13-09 (2026-11-30):* joints at the pier's top now attach to it when it's bought, so the "rebuild those members" message is gone, and the note teaches selling with Select and Delete.
  - In Build, a level note (`level-note`) under the toolbar shows the level's description.
  - On a level with a pier slot, the note also says:
    - how to buy the pier: tap or click its dashed outline, and the price is shown;
    - how to sell it: tap it again;
    - that members attach to the pier only once it's bought, so joints you built at that spot before buying stay separate from it.
  - If you buy the pier while one of your joints already sits on its top, the message area says that joint isn't attached to the pier, and that you should rebuild those members onto the pier. The game doesn't connect them for you.
  - The note is hidden on the menus and while a test runs.
  - *Revised 2026-12-16 (M16 pier placement): a level with several pier slots gets a note that gives the price rule instead of one price (AC-M16-08); one-slot levels keep this wording.*
  - *Revised 2026-12-24 (M23; the user agreed): on the rivers and the Stone viaduct the pier part of the note is shorter (AC-M16-08).*

## Saving progress
- **AC-M6-15** `[Browser]` (§2). The following are saved to `localStorage`, and reloading the page restores them all:
  - the stars earned and which levels are unlocked;
  - the last design for each level;
  - the best design for each level.
- **AC-M6-16** `[Logic]` (§2). The best design is replaced only when a new result is better: more stars first, then a lower cost when stars are equal.
- **AC-M6-17** `[Browser]` (§14.3). If `localStorage` throws an error or isn't available, the game still runs. It shows one notice, "Progress can't be saved in this browser", and doesn't crash. *Revised 2026-12-23 (M21; the user agreed): when storage can be read but not written, see AC-M21-06.*
- **AC-M6-18** `[Logic]` (§11). Saved data that is corrupt or unreadable is put aside, and the game starts with a fresh profile and no crash. Saved data from an older version is upgraded. *Revised 2026-12-23 (M21; the user agreed): one damaged level (AC-M21-03) or a save from a newer version (AC-M21-05) no longer counts as corrupt.*

## Implementation tests expected
- **Unit:**
  - the level schema validator and the version upgrades;
  - each objective;
  - working out stars;
  - the comparison that picks the best design;
  - reading and writing saved data, and upgrading it;
  - formatting the banner text.
- **Integration:**
  - level loading, then the editor, then the simulation, then the objectives, then the result;
  - a result feeding into progress, the unlocking of levels and saving;
  - pier purchase, the cost and the anchors.
- **E2E:**
  - **WF-03**, extended with the result panel and the automatic return to Build;
  - **WF-04** (first-time player);
  - **WF-05** (progress survives a reload);
  - **WF-06** (over budget);
  - **WF-09** (pier trade-off), using a test fixture level;
  - **WF-10** (offline single file).

## Manual sign-off
Use the single-file build on your laptop (opened straight from disk), and look out for the following.

**The loop**
- [x] Main menu → Level select → Build → Test → result panel → Back to build / Next / Level select all feel smooth, with no dead ends and no screen you can't get out of.
- [x] The browser's Back button goes back one screen. Esc on a menu or the result panel goes back, but in Build it only cancels a placement or clears a selection: it never throws you out of a level by surprise.

**The result panel and the automatic return to Build**
- [x] The panel appears about 3 seconds after the result. Does that feel right, or too slow or too quick? Can you still see the bridge or the wreck behind it, and does the panel hide the important part of the scene?
- [x] After **Back to build** (or Esc, or tapping outside the panel), everything is exactly as it was before you pressed Test:
  - the same design, with no broken members and no vehicle left on the screen;
  - the camera where you had it;
  - the same tool selected;
  - Force Analysis open or closed as before, on the same load case.
- [x] ~~**Retry** goes back and runs the test again straight away, with no extra clicks.~~ *Retry removed 2026-11-22 (M8 play-testing).*
- [x] Your speed (Normal or Slow-mo) and vehicle choices stay as you set them, so you don't have to set them again for each test.
- [x] The Test bar's Reset still stops a test early when you don't want to wait for the result.

**Words and numbers**
- [x] The stars, and the cost compared with the ★★ and ★★★ thresholds, make it obvious what you'd need to do for more stars.
- [x] The failure banner names a member you can actually find on the bridge, and its percentage and "when the truck was at N% of the span" match what you saw happen.
- [x] "Fell into the gap", "left hanging off the edge", "stalled" and "ran out of time" each read clearly.
- [x] Over budget: you can still test, and the result clearly says it isn't passed and by how much.

**Levels, the pier and progress**
- [x] Each of the three starter levels can be solved, isn't trivial, and has a budget and star thresholds that feel fair. They're set by hand for now; M10 recalibrates them.
- [x] The pier slot is easy to spot, its price is clear, buying and selling it by tapping is obvious, the cost display follows, and Undo reverses it. Buying it wasn't obvious at first, so AC-M6-23 added a level note and a message about joints built at the pier's spot before buying.
- [x] Close the file and open it again: your stars, unlocked levels, and the last and best design for each level are still there.
- [x] The sandbox is still on the main menu, gives no stars, and doesn't change your progress.

**On the iPad (when one is available, with M12's checks)**
- [ ] The menus, level select and result panel work by touch in both orientations.
