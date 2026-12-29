# S14: More places to build

**Approved by the user, 2026-12-29** (every recommendation). Backlog card B-083. Written against `main` at `cdf1eddf` (single file 560,105 bytes). S15 (ready-made bridges, B-071) is built after it, on these sites. `main` has since moved to `771f2a0` (M24, 562,577 bytes); each slice's size limit is measured against its own base.

Press **Build it** and choose where to build: today's site, a river, soft ground, a deep gorge or a wide river. All five are open from the start, with every material, stone included.

**In:** the site chooser; five sites, each with its own free build; Stone in free build and on the starter; Save a copy from every site.
**Out:** ready-made bridges on the new sites (S15); your own sites; the campaign's levels, their materials and their order; physics; the Remix a level chooser.

## Decisions

**Settled (the user, 2026-12-28):**

1. S14 is built first, then S15.
2. Five sites, open to everyone from the start: today's site, and the landscapes of River crossing, Soft ground, the Steel arch and the Stone viaduct.
3. Every material, stone included, on every site.

**Settled (the user, 2026-12-29: every recommendation):**

1. **How do you get to the sites?** Build it always opens the chooser, so it takes three taps to start building instead of two. The other way is that Build it opens your last site at once, with a separate Change site button. That saves a tap, but the new sites are easier to miss.
2. **What are the sites called?** **Sandbox** (today's, unchanged), **River**, **Soft ground**, **Deep gorge** and **Wide river**, with the lines in Conventions. Keeping "Sandbox" means your older bridges and new ones still say the same thing.
3. **May you build higher on the two 24 m sites?** *Yes, up to 6 m above the road.* The campaign's levels stop at 2 m (Steel arch) and at the road itself (Stone viaduct). Without this there's no room for towers and cables, which you asked for. The ground, supports and piers stay the same.
4. **Do bridges you've already saved from free build or the starter get Stone too?** *Agreed.* Otherwise the same site offers four materials in an old bridge and five in a new one. Nothing in the bridge changes.
5. **Approve the changes to earlier criteria** listed at the end, and an allowance of **2,600 bytes**? *Agreed.*
6. **Stone and the toolbar** (found by the tests). Free build's toolbar no longer matches the campaign's from the materials on. Settled: change the five older layout rules (AC-M13-03, AC-M20-17, AC-M20-19, AC-M23-77, AC-S12-01).
7. **Continue** (M24, added after this draft). Settled: it remembers the site (AC-S14-10).

**Changed after your play-test (2026-12-29).** The criteria below are revised to match.

8. The first site is **Ravine**, not "Sandbox". Its ID stays `sandbox`, so nothing saved moves. The menu's Sandbox button keeps its name.
9. **New pictures:** all sites at one scale, larger, above the words, with supports, pier places and the soft ground drawn (AC-S14-11).
10. **A sixth site, High rocks,** for cables: rock anchors 9 m up, no low supports, no piers. Every material, steel included.
11. The size allowance is **5,000 bytes** (was 2,600).

## Conventions

- **`src/sandbox/sites.ts`** (DOM-free) exports `SITES`, in this order, and `siteOf(id?)`, which gives today's site for a missing or unknown ID. Each entry is `{ line, level }`, where `level` is a `LevelSpec`.

  | Name | Level ID | Ground from | Line | Build area |
  |---|---|---|---|---|
  | Ravine | `sandbox` | `DEFAULT_LEVEL` | 12 m wide. Supports 2 m down each side. | Unchanged |
  | River | `sandbox:river` | `river-crossing` | 16 m wide. Buy piers to stand in the water. | Unchanged |
  | Soft ground | `sandbox:soft` | `soft-ground` | 8 m wide. Supports pull out if they carry too much. | Unchanged |
  | Deep gorge | `sandbox:gorge` | `steel-arch` | 24 m wide. Supports 5 m down the walls. | Up to 6 m above the road |
  | Wide river | `sandbox:wide` | `stone-viaduct` | 24 m wide. Buy piers for a long bridge. | Up to 6 m above the road |
  | High rocks | `sandbox:high` | Its own (below) | 22 m wide. Rocks 9 m up on each side for cables. | `minX` -1, `maxX` 23, `minY` -4, `maxY` 10 |

  - *Revised 2026-12-29 (the user, after the play-test)*: the first row was "Sandbox", and High rocks is new.
  - **High rocks' ground** matches no campaign level. Road from (0, 0) to (22, 0), goal x 23, mirror axis x 11. Four rock pins: the two road ends, and (0, 9) and (22, 9). Banks: the two walls down to y -12, and a rock 2 m wide and 9 m high behind each top support. No piers, no riverbed. Scenery `quarry-midday`. `sites.json` holds it exactly.
  - *Probed 2026-12-29 (`npm run probe` with a level file):* a simple bridge hung on cables from the two top supports carries the car, truck, heavy truck and monster truck there.

  - **"Ground"** is the banks, supports, pier places and prices, riverbed, road, goal and scenery. `scenarioOf` already copies these. The level's solution, hints, stars, card, description, vehicles and pack are never copied.
  - Every site has all five materials, `vehicleChoice: true`, the car to start with, and `gridSpacing: 1` (so it opens on 0.5 m, as today's does).
  - **`DEFAULT_LEVEL` itself doesn't change.** `SITES[0].level` is `DEFAULT_LEVEL` with Stone added. `STARTER.level` becomes `SITES[0].level`. Remixes of campaign levels keep AC-S1-03's materials.
- **Place:** `{ kind: 'sandbox'; site?: string }`. No `site` means today's site, so old browser history and `openSandbox()` work as before. `openSandbox(site?)` takes a level ID.
- **Where a free build is saved:** `bridge-game.progress`, `levels[<level ID>].last`. Today's stays at `levels.sandbox.last`. No version change.
- **Test IDs:** `sandbox-sites` (the chooser's list) and `sandbox-site-river`, `-soft`, `-gorge`, `-wide`, `-high` and `sandbox-site-sandbox` (one button each). `sandbox-free` stays on the door.
- **Fixture:** `tests/fixtures/sandbox/sites.json` holds the six sites' ground, written out.

## Criteria

### Choosing a site

- **AC-S14-01** `[Browser]` **Choose where to build.** Sandbox, then Build it, opens a panel headed **"Where do you want to build?"** with six buttons, in the order above, in three columns with the picture above the words *(layout, names and lines: check in play-test)*. *Revised 2026-12-29 (the user, after the play-test)*: was five.
  - Each has a small picture, the name, the line, and **"Your bridge is here"** or **"Empty"**. The picture shows your free build there, or the empty site.
  - It's the same on a first visit with no stars. Nothing is locked, and opening the panel writes nothing.
  - Pressing one opens Build on that site. The top bar's title is the site's name.
  - Back, Escape and the browser's Back close the panel and return focus to Build it, with and without browser history (AC-S2-05). From Build, Menu goes where it goes today.
  - Focus starts on the site you built on last since the page loaded, otherwise on Ravine. Tab follows the order you see.
  - Build it's line stays "Your free build, Unlimited spending, Experiment!".

- **AC-S14-02** `[Browser]` **It fits.** At 1024 × 768 and 1180 × 820 (touch), and 1280 × 720, 1280 × 800 and 1366 × 768, with the tests' wide font:
  - The whole panel shows without scrolling, with no text cut off. Each site's button is at least 44 × 44 px.
  - In Build on each site, all five materials fit in the toolbar. It keeps its two rows and AC-S12-07's heights, and nothing overlaps or is cut off. No button moves from one site to another.
  - In portrait the panel may scroll, but nothing breaks.
  - *Probed 2026-12-28 (a throwaway prototype in the built game, Chromium, DejaVu Sans):* the panel is 688 × 519 px at all five sizes and doesn't scroll. Each button is 316 px wide and at least 102 px tall, with 174 px for the words. The longest line, "8 m wide. Supports pull out if they carry too much.", is 332 px, so it takes two rows. "Your bridge is here" is 140 px. No toolbar buttons overlapped on any site.

### The sites

- **AC-S14-03** `[Logic]` **The ground is the campaign's, and nothing else is.** For each new site:
  - The banks, supports (with their 32 kN limits on Soft ground), pier places, pier prices, riverbed, road, goal and scenery equal the source level's.
  - The build area is the source's, except the height above the road on Deep gorge and Wide river.
  - No solution, partial solution, hint, star, badge, card or description is on it. No ID in `SITES` is a campaign level's ID.
  - All six equal `sites.json`. High rocks has its own ground (Conventions), with no source level. **If a campaign level's ground changes later, this test fails, and the sandbox site keeps its old ground.** Otherwise a player's free build could stop fitting.
  - *Probed 2026-12-28:* raising the height to 6 m doesn't make the scene smaller. At 1024 × 768, Wide river is drawn at 24.9 px a meter at 0, 2, 3, 4 and 6 m, and Deep gorge at 33.5.

- **AC-S14-04** `[Logic]` **You can build and test on every site.** On each one:
  - All five materials can be placed. Lay road reaches the other bank. Piers can be bought and sold on River and Wide river, and their price is in the cost.
  - Every vehicle choice can be tested, and every run ends with a result.
  - A run that holds passes at any cost, with no stars, hints, card or Next (AC-M22-06).
  - Campaign stars, unlocks, hints and best designs don't change.
  - *Probed 2026-12-28 (a script on the real simulation; `npm run probe` can't open these sites):* Lay road places 6, 8, 4, 12 and 12 pieces, in the table's order. With a bridge that carries a car on each new site, all six vehicles gave a result.

- **AC-S14-05** `[Browser]` **Spending is unlimited, and says so.** On every site the toolbar shows the cost alone, as today's free build does (AC-S12-01): no budget, bar, amount left or over-budget warning, seen or read out.
  - A piece's label while you draw shows its price, with no "Leaves …" (as today).
  - **A fault to fix here:** when you change a piece's material, screen readers hear "Changed to steel. $4,000 left." in free build, from a hidden $10,000 budget. AC-S1-16 already rules this out. In free build and in your saved bridges it becomes "Changed to steel. Cost $6,000." *(words: check in play-test)*. The campaign keeps its words.
  - *Checked 2026-12-28 by reading:* `src/learning/tool-state.ts` line 128 uses the level's budget everywhere.

### Your bridges are safe

- **AC-S14-06** `[Logic]` **Nothing you've built is lost or moved.**
  - **Today's free build** opens on Ravine exactly as you left it, from a progress record saved by the current version.
  - **Each site keeps its own free build.** Edit on all six, reload, and each has its own bridge. An edit on one leaves the other five records byte for byte the same.
  - **Your saved bridges** open on the ground they were saved with, whatever site or level that was. Listing and opening them writes nothing to them.
  - **Older bridges from the first site** read "Ravine" in your lists too. Nothing in the saved record changes. *Revised 2026-12-29 (the user, after the play-test)*.
  - **Stone in older bridges:** a saved bridge with `source.packId` `'sandbox'` offers all five materials when you open it. The record is written only by your next edit. Remixes of campaign levels keep the materials they were saved with.
  - **A free build that can't be read,** or doesn't fit its site, empties that site only. The unreadable text is copied first, as M21 does.
  - **Going back to an older version of the game** loses nothing: it keeps the new sites' records and opens today's free build.
  - *Probed 2026-12-28 (`Progress`, unchanged, with an in-memory storage):* an old free build and a new `sandbox:river` record both came back exactly, and the river record survived a later write by a game that doesn't know that ID.

- **AC-S14-07** `[Browser]` **Save a copy, and break it.** From each new site, Save a copy (S12) saves the bridge with that site's ground, name and level ID, pack `sandbox`, and the vehicle you picked.
  - Your bridges and the shelf show it as "Free build copy 1 · River". Names are compared per site, as AC-S12-02 says, and its other-site warning still shows.
  - In Destroy it, the copy stands on its own site. The earthquake, monster, rock fall and meteor each run to an end card. Aim reaches both ends of the road. Edit has all five materials, and Back to Destroy it works.
  - On River and Wide river, the pier note in Destroy it's Edit stays clear of the Back buttons (AC-S13-06).
  - Remix a level is unchanged. A remix of River crossing and a copy from River are separate bridges and may share a name after the warning.

### Continue

- **AC-S14-10** `[Logic]` + `[Browser]` **Continue remembers your site.** *(Added 2026-12-29; the user agreed.)*
  - When the last bridge you changed is a free build, Continue on the opening screen opens that site, with its bridge.
  - Under "Continue": "Sandbox · " and the site's name, such as "Sandbox · Ravine" or "Sandbox · River". *Revised 2026-12-29 (the user, after the play-test)*: the first site read "Sandbox · Free build".
  - A record made by today's game, which names no site, opens Ravine. So does one naming a site that isn't there.
  - The save's format doesn't change, and an older version of the game still reads the record and opens today's free build.
  - AC-M24-07's fit still holds with the longest name.

### The pictures

- **AC-S14-11** `[Browser]` **They tell the sites apart.** *(Added 2026-12-29 after the play-test.)*
  - All six are drawn at one scale. Each has water along its whole bottom edge between the banks, and that gap is in proportion to the site's width (within 5%).
  - The six pictures differ from each other.
  - Each shows its supports and pier places, and Soft ground its weak supports and ground *(check in play-test)*.

### Size and play-test

- **AC-S14-08** `[Build]` **Size.** At most **5,000 bytes** (*Revised 2026-12-29 (the user, after the play-test)*: was 2,600) over the merge base with `main`, measured with a script like `tests/acceptance/s13/compare-size.sh` (same tools, both byte counts recorded), and within the overall 580,000. Once S14 has merged, only the overall limit applies.
  - *Measured 2026-12-28:* a working prototype with the chooser, sites, Stone and per-site saves came to 562,120 bytes, **+2,015**.

- **AC-S14-09** `[Manual]` **Your play-test,** on an iPad in landscape and a laptop:
  - Open Build it. Is it clear what each site is for? Is the extra tap a nuisance?
  - Is your old free build where you left it, under Ravine? Do the pictures tell the sites apart? Is High rocks good for cables?
  - Build something with piers, something with cables and a tower, and something from the low supports in the gorge. Does each site have enough room?
  - Is Wide river too small to build on comfortably on the iPad?
  - Try Stone. Then save a copy from two sites, and break both in Destroy it.

## How the sites sit beside Remix a level

- **A site** is open to everyone, has all five materials, and keeps one free build that you come back to.
- **A remix** needs a star on that level. It can start from your best or last bridge, and you can have many. Its materials are the usual four plus the level's own.
- The panel doesn't mention the campaign levels the sites come from *(check in play-test)*.

## Implementation tests expected

- **Logic:** AC-S14-03, 04, 06 and 10, on `SITES`, `Game`, `Progress` and `SandboxStore` with an in-memory storage.
- **Browser:** AC-S14-01, 02, 05 and 07. Loop over sizes and sites inside a test, as the page needs no reload.
- **Build:** AC-S14-08.

*CI time budget:* about 4 minutes of new tests (an estimate: about 9 browser tests, and logic tests in seconds). No job should pass 20 minutes. Put S14 in the shortest acceptance group, measured again.

## Shared files (the campaign coordinator reviews these)

| File | Change |
|---|---|
| `src/game.ts` | `Place` gains `site`; `openSandbox(site?)`; the free build is saved under its site's ID |
| `src/ui/level-title.ts` | The title is the site's name |
| `src/learning/tool-state.ts` | Stone's button in free build; the spoken cost (AC-S14-05) |
| `src/storage/progress.ts`, `src/ui/opening.ts`, `src/ui/start-state.ts` | Continue's site (AC-S14-10), as far as needed |

- `src/ui/toolbar.ts`, `src/ui/styles.css`, `src/app.ts`, `src/ui/screens.ts`, `src/ui/input.ts` and `src/render/` need no change in the prototype.
- **Sandbox files:** the new `sites.ts`, and `save-format.ts`, `starter.ts`, `free-copy.ts`, `copy-form.ts`, `remixes.ts` and `remixes.css`.

## Changes to approved criteria and tests

Agreed 2026-12-29, with a dated "Revised" note on each. IDs don't change.

| Criterion | Where | What changes |
|---|---|---|
| AC-S1-03 | `S1-sandbox.md:72` | "The default sandbox stays unchanged": it gains Stone. "Keep this list fixed": except bridges from free build or the starter, which gain Stone (question 4) |
| AC-S2-02 | `S2-sandbox-screen.md:16` | Two taps become three. The rest holds for the Sandbox site |
| AC-S4-03 and S4's Conventions | `S4-destroy-it.md:26` | The starter's site has Stone. The bridge doesn't change |
| AC-S6-01 | `S6-landing.md:65` | Build it opens the chooser, not your free build directly |
| AC-S6-05 | `S6-landing.md:117` | One more layer: from the chooser, Back returns to Build it |
| AC-S12-02, 03 and 04 | `S12-save-free-build.md:16` | The copy uses the open site, not always `DEFAULT_LEVEL` |
| AC-M6-21 | `M06-game-loop.md:85` | One free build becomes one per site |
| AC-M22-05 | `M22-sandbox-integration.md:85` | Four materials become five. The ID, title, record and car stay |
| AC-M22-09 | `M22-sandbox-integration.md:95` | A bridge from free build or the starter shows five materials |
| AC-M18-06, 09 and 11 | `M18-real-bridges.md:151`, `240`, `272` | The sandbox has Stone, so its toolbar button and Force Analysis note show there too |
| AC-M13-03, AC-M20-17, AC-M20-19, AC-M23-77 and AC-S12-01 | `M13-usability.md`, `M20a-toolbar.md`, `M23-toolbar.md`, `S12-save-free-build.md` | Free build matches the levels only in the top row and up to Erase |
| AC-M24-05 and 07 | the M24 criteria | A free build is remembered with its site |

- **Checked, with no change needed:** S5, S8, S9, S11 and S13. The disasters, vehicles and Edit already work on any saved bridge's ground. AC-S6-03 keeps its records: every site's free build writes today's `free` record, and Carry on stays hidden.
- **Tests that must change:**
  - `tests/support/free-build.ts` presses Sandbox in the chooser. That covers most of the browser tests that open free build.
  - Tests that press the door themselves: `m02/scene-camera`, `m18/m18c-pictures`, `m20/opening-buttons`, `m20/selector-pictures`, `s01/ui-layout`, `s01/ui.ts`, `s02/size`, `s06/access`, `s06/carry-on`, `s06/navigation`, `s06/pictures`, `s06/screen`, `s06/support.ts`, `s12/failures`, `s12/flow` and `s12/form`. The test writer checks which need it.
  - `m22/default-sandbox.test.ts` (four materials) and `s04/run.test.ts` line 33 (the starter's site).
- **Should still pass:** the logic tests that call `openSandbox()`, and `m18/stone-material.test.ts` (it checks `DEFAULT_LEVEL`).
- **For the test writer:** `tests/milestones.json` gains `"S14": "in-progress"`; `.github/workflows/ci.yml` and `tests/unit/tools/ci-workflow.test.ts` gain S14 in one group.

## Risks

- **Stone in Force Analysis in free build** was not probed on screen. It already works in remixes of the Stone arch.
- **`sandbox:` IDs** are also the start of a saved bridge's level ID (`sandbox:s1`). Saved bridges always use `s` and a number, so no site may be named that way.
