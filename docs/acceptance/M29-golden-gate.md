# M29: The Golden Gate in Discover, and the Akashi Kaikyo Bridge for Suspension

**Status:** **Approved 2026-12-30** (decisions recorded). Backlog card B-090. Builds on M28, which is merged (pull request #183).

**Goal:** Discover gets a fourth bridge, the Golden Gate, in front of its own bay. The Suspension level's real bridge becomes the Akashi Kaikyo Bridge in Japan, so the two don't repeat each other.

**Mock-up pictures** in `docs/ideas/b090-golden-gate/`: `mockup-1024.png` (the bridge), `mockup-cards.png`, `mockup-akashi-book.png`, `mockup-lowering.png` (four heights compared).

## Decided (the user, 2026-12-30)
1. **b.** Akashi and the Golden Gate merge together.
2. **a.** Bridge A, 40 m.
3. The backdrop moves 2 m right, and is lowered by about 2 m. *Checked in the mock-up: exactly 2 m (see "The backdrop's height").*
4. **a.** One more drawing: orange towers, the pylon and the fort. It's done (`golden-gate-towers.svg`).
5. **a.** The Akashi card's drawing was ordered with it (`akashi-card.svg`).
6. **a.** The Golden Gate's Discover card reuses the drawing that Akashi replaces.
7. The words for both bridges are approved.
8. **a.** A Sandbox copy is left as it is, with nothing drawn under its anchors. Added to B-093.

**Changed since you decided; please confirm with the criteria:**
- **One sentence in the approved words.** "Take out the middle cable" isn't true as it stands: with only the cable gone and its hangers left, even the car falls. It now says "Take out the middle cable **and its hangers**".
- **The side cables dip a little more** (by 0.75 m and 1.25 m). Before, two side hangers hung slack from the start, and Force Analysis would have shown it. No stress changes; the cost goes from $33,283 to **$32,880**.

**Approved rules this changes:**
- AC-M26-03 and AC-M28-01: four cards, not three. The Golden Gate is last.
- AC-M18-41: the Suspension card is the Akashi Kaikyo Bridge.
- AC-S8-02: Suspension's fingerprint, because it covers the card too. The sandbox coordinator should agree.

## Scope
- **One branch, one pull request, one merge.** Build Part A (Akashi, AC-M29-01 to 03) first, then Part B (the Golden Gate). Until Part B is in, the branch has no Golden Gate at all, so nothing merges halfway.
- **Out:** new physics, trains, wind, other bridges (Leonel Viera and the rest stay in B-090), and any other change to the Suspension level, the About panel's layout, the splash or the lock.

## Conventions
**Art.** Copy these from `origin/codex/m29-art` (00d49ddf). **Don't merge that branch:** its `sea-link.svg` isn't the one you chose.

| File | Bytes | Goes to |
|---|---|---|
| `docs/design/b065/golden-gate.svg` | 4,190 | the same place, and `src/render/backdrops/`, byte for byte |
| `docs/design/b065/golden-gate-towers.svg` | 1,295 | the same |
| `docs/design/b090/akashi-card.svg` | 1,295 | the same place, and `card.picture` in `src/levels/world/suspension.json` (without a line break at the end) |

The PNG files are previews and never ship.

**The Akashi card:** only the `card` block of `suspension.json` changes, with its keys in today's order.

**The Golden Gate** (`src/discover/`)
- `BRIDGES` ids, in order: `sydney`, `brooklyn`, `sea-link`, `golden-gate`. Data: `src/discover/golden-gate.json`, from the appendix. Level id `discover-golden-gate`. `COMING_SOON` stays empty.
- Your changes are kept under `bridge-game.discover.golden-gate`. The other three keys don't change.
- Vehicles: car, truck, heavy truck, monster truck, two trucks (convoy). The heavy truck is picked first.
- Card picture: today's Suspension drawing (1,194 bytes), moved unchanged to a file of its own, with the class `discover-picture`.
- No new test IDs or test-hook functions.

**Drawing** (`src/render/backdrop.ts`; nothing in `src/game.ts`)
- `Scenery.backdrop` can also be `golden-gate`. 50 drawing units are 1 m.

| Drawing | Draw this area | Placed so that |
|---|---|---|
| `golden-gate.svg` | x **−880 to 3280**, y −800 to 1300 | x m = (x − 300) / 50, height m = (600 − y) / 50: 2 m right and 2 m lower than drawn |
| `golden-gate-towers.svg` | x 640 to 2400, y 215 to 1010 | x m = (x − 400) / 50, height m = (700 − y) / 50: exactly on the bridge |

- **Not from −900 to 3300:** the hills have a dark outline there, and the game stretches the edge out sideways, which drew a black band across the horizon at the widest zoom. *Seen and fixed in the mock-up.*
- Past the drawing's top the sky is `#4078aa`; below it the water is `#34366a`. The waterline is 5.6 m below the road.
- The towers' drawing goes over the backdrop and the banks, behind every piece, and **replaces** the gray columns, as Brooklyn's does.

**Parts, by joint name** (143 pieces; joints left with no piece go too)

| Part | Pieces | Which |
|---|---|---|
| Middle cable | 11 | cables between WT and ET, along C8 to C26 |
| Side cables | 6 | cables from A1 to WT (C2, C4) and ET to P (C30, C32) |
| Hangers | 14 | from a C joint down to an R joint; 10 of them under the middle cable |
| Truss | 65 | steel with a B joint |
| Fort arch | 10 | steel with a K joint |
| Road | 37 | |

## Acceptance criteria

### Part A: the Akashi card
- **AC-M29-01** `[Logic]` (§11, §12; revises AC-M18-41). **Suspension's real bridge is the Akashi Kaikyo Bridge,** with the approved words below, word for word.
  - Nothing else in the level file changes: terrain, towers, channel, budget, stars, hints and reference stay as they are.
  - The card passes the level checks. "About" is at most 200 characters and doesn't repeat the year or span (AC-M18-48).
  - *Probed 2026-12-30:* `validateLevel` on the changed file → no errors; "about" is 135 characters.
  - In AC-S8-02's list, Suspension's second value changes and its first (`1271e3ef`) doesn't. *Worked out in the mock-up:* `854f18cc8f1aa516f4eff1fd8af90ed758ce7e7642e9e417358d53c8dc54952d`.
- **AC-M29-02** `[Logic]` + `[Browser]` (§11). **Its drawing is the supplied one,** and differs from every other level's.
  - After a pass it shows on the level's tile, on the card and in the Bridge book. The stamp reads "Akashi Kaikyo Bridge" and "Kobe, Japan".
  - In the book, nothing is cut off at 1024×768.
- **AC-M29-03** `[Logic]` (§14). **Old saves are safe.**
  - Suspension passed before M29 keeps its stars, best cost and saved bridge. Its book page is open and shows Akashi.
  - Not passed yet: the page stays locked and names no real bridge, as today.
  - A Sandbox copy made from Suspension before M29 still opens.

### Part B: the Golden Gate
- **AC-M29-04** `[Browser]` (revises AC-M26-03, AC-M28-01). **Four cards in one row,** in order: Sydney, Brooklyn, Sea Link, Golden Gate ("San Francisco, USA").
  - Each opens its bridge by mouse, touch and keyboard (Enter). None says "Coming soon". No two pictures are the same.
  - Nothing is cut off at 1366×768, 1280×720, 1180×820 and 1024×768.
  - The Golden Gate's picture fills its frame, as on a level's tile. The other three have a white background `(check in play-test)`.
  - *Measured 2026-12-30 (DejaVu Sans):* 271 px wide each, 237 px at 1024.
- **AC-M29-05** `[Logic]`. **The bridge is legal and carries all five vehicle choices.**
  - Every piece is within its longest length; every joint is on the 0.25 m grid and outside the towers.
  - 143 pieces, **$32,880**. No cable is slack under the bridge's own weight or the heavy truck.
  - Highest stress (within 1 point): car 23%, truck 36%, heavy truck 55%, monster truck 63%, two trucks 42%. All cross.
  - *Probed 2026-12-30:* `npm run probe -- --level-file docs/ideas/b090-golden-gate/level.json --design docs/ideas/b090-golden-gate/design.json --margin` → $32,880; stable; heavy truck wins in 15.83 s; margin "passes, robust". The other vehicles: `npx tsx docs/ideas/b090-golden-gate/parts.ts`.
- **AC-M29-06** `[Logic]`. **Taking parts out** gives the results in "What was probed".
  - Middle cable and its hangers: the car crosses (74%); the truck, heavy truck, monster truck and convoy fall.
  - The other rows are checked with the heavy truck: crosses or falls, and the card's title where the table names one.
  - One side-cable piece out (A1 to C2): the heavy truck crosses, and the result says **"Highest stress: can't be worked out for this shape"** (AC-M28-05).
- **AC-M29-07** `[Browser]`. **It opens already built,** with "Discover", its name and $32,880 in the top bar, the heavy truck picked and all four materials.
  - The About panel has the approved words, word for word. It fits without scrolling at the four sizes, at most 340 px wide, clear of the toolbar and Test.
  - With the panel closed, both banks' edges, both tower tops and the whole fort arch are on screen at all four sizes. While open, the panel covers the right-hand end at 1024×768.
  - Restore, the stress line and the lock work as on the other three (AC-M26-05 to 10 and 12, AC-M27-08).
  - *Measured 2026-12-30 (DejaVu Sans, with the new sentence):* 336 × 415 px at all four sizes, no scrolling.
- **AC-M29-08** `[Logic]`. **It keeps its own changes.**
  - Changing, restoring or exporting it leaves the other three as they were, and the other way round. Changes saved to them before M29 still open.
  - Saved changes that can't be read open the original bridge.
  - An exported copy keeps its pieces, towers and vehicle. Its name box starts with "Golden Gate Bridge copy 1".
- **AC-M29-09** `[Logic]` + `[Browser]`. **The drawings are used as they are, and line up.**
  - `[Logic]` Both files in `src/render/backdrops/` match the art byte for byte, and are placed as in Conventions, within 0.1 m.
  - They stay lined up as you pan and zoom. The other three bridges look as they do today.
  - The left tower stands at the shore's edge and the right one in open water, each with its foot just under the waterline. The cables' anchors sit on the towers, and you can see through between the legs. No gray column shows.
  - The pylon stands on the rock ledge at x = 34, and the fort sits on the ledge under the arch.
  - Alcatraz, with its lighthouse, and most of San Francisco show below the road.
- **AC-M29-10** `[Browser]`. **Scenery stays scenery, with no gaps** (AC-M28-12 and 13).
  - It never covers a piece, joint, anchor, vehicle or force color, and can't be pressed.
  - Joints are refused within 0.25 m of a tower's middle, not across the wider drawing.
  - At the widest zoom, and panned well to each side, sky and water carry on to every edge: no blank strip, black band or cut-off drawing.
  - If a drawing can't be shown, the bridge still opens and works, with no error.
  - *Play-test 2026-12-30: while a bridge is tested or replayed, falling things reach the drawn water, 5.6 m below the road, on the Golden Gate and the Sea Link.*
- **AC-M29-11** `[Logic]`. **Size.** M29 adds at most **12,500 bytes** until it merges, within the 650,000 limit.
  - *Measured 2026-12-30, a rough working version:* 614,539 → **625,564 bytes, +11,025**, with both bridges, all the art and all the words. That leaves about 24,400.
  - *Revised 2026-12-30 (merge): the growth limit held until M29 merged; now only the overall 650,000-byte limit.*
- **AC-M29-12** `[Manual]`. You play it and check the look (see "Manual sign-off").

*CI time budget:* about 3 minutes of new tests (6 browser tests; the logic tests take about 30 seconds). No job goes past 20 minutes.

## Implementation tests expected
- **Unit:** the new data file loads; where both drawings sit (meters to screen); the frame's edge columns have no dark outline.
- **Integration:** changes kept apart for four bridges; export.
- **Browser:** one run from card to result; the Akashi tile, card and book page.
- **Older tests to change, once you approve M29:**
  - `tests/acceptance/m18/m18d2-suspension-level.test.ts`: the test that names the Golden Gate.
  - `tests/acceptance/s08/baseline.json`: one value (AC-M29-01).
  - `tests/acceptance/m26/discover.spec.ts`, `m28/bridges.spec.ts` and `m28/bridges.test.ts`: three cards become four, and the list of bridges.
- **Useful points for color checks** *(read at 1366×768, 2026-12-30)*: left tower (5.35, 3.6) `#df7044`; right tower (28.55, 3.6) `#be4b2f`; tower feet (6 and 28, −5.75) `#a39384`; pylon (33.8, −2.2) `#b9aa98`; fort (35.7, −2.45) `#a75541`; left sail (8.6, −7) `#ffeac1`; open water (17, −9) `#45788c`.

## Manual sign-off
On a laptop and on the iPad (landscape):
- **The Akashi card:** pass Suspension, or open the Bridge book if you have. The drawing and words are right.
- **The Golden Gate:** the four cards look right together. The About words read well.
- Take out the middle cable and its hangers: the car crosses, a truck falls. Take out the fort arch: it falls.
- The bridge is easy to see in front of the bay, while building and in Force Analysis.
- **iPad:** joints are 1 m apart, about 20 px at first view, so check that zooming in and picking one piece is comfortable. Panning and zooming stay smooth.

Looks chosen for you; say if you'd rather not `(check in play-test)`:
- The tips of the two tallest skyscrapers stay hidden behind the truss.
- The Golden Gate's card picture fills its frame, unlike the other three.

## What was probed (2026-12-30)
`npx tsx docs/ideas/b090-golden-gate/parts.ts` (the game's own simulation and analysis).

| Parts out | Pieces left | Car | Truck | Heavy truck |
|---|---|---|---|---|
| None | 143 | 23% | 36% | 55% |
| Middle cable and its hangers | 122 | **crosses, 74%** | **falls** | falls ("The road was doing too much") |
| Middle cable, hangers left | 132 | falls | falls | falls ("Squares fold, triangles don't") |
| Side cables and their hangers | 133 | 23% | 36% | 55%, crosses |
| One middle hanger (C18) | 142 | falls | falls | falls ("A cable can pull, but not push") |
| All hangers | 129 | falls | falls | falls ("Squares fold, triangles don't") |
| Truss | 78 | falls | falls | falls ("Road pieces swing where they join") |
| Fort arch | 133 | falls | falls | falls ("Road pieces swing where they join") |

- **One piece out, heavy truck** (`--each`; every piece except road): 56 of 106 still cross, including any single piece of the fort arch. None gives "Infinity%".
- **Side cables carry nothing here:** the game's towers stand firm on their own. In a real one they hold the towers back. The words don't mention it.
- **One missing middle hanger brings it down,** even under a car, though with no middle cable at all a car crosses. The likely reason is that the cable jerks straight (not proved). Deeper trusses and other cable shapes didn't fix it. The words don't invite it.
- **Bridge B** (42 m) and the shapes that failed are in `variants.ts` and `tune.ts`.

**The backdrop's height** (mock-up at 1024×768, `mockup-lowering.png`):

| Lowered by | What you see |
|---|---|
| 1.5 m | Coit Tower's top touches the truss |
| **2 m** | **All of Alcatraz, Coit Tower and most of the city. Tower feet 0.4 m under the waterline** |
| 2.5 m | A little more city, but the tower feet are above the waterline, so they seem to float |
| 3 m | The skyscrapers' tips begin to show; the towers float clearly |

## Words
**Approved 2026-12-30, except the sentence marked "new", which needs your yes.**

> **Golden Gate Bridge**
> **Where:** San Francisco, USA
> **Built:** 1933 to 1937
> **Type:** suspension bridge. The road hangs from long cables draped over two tall towers.
> **How it works:** the road hangs from upright “hangers” on two big curved cables over the towers. A stiff steel frame (a “truss”) shares each vehicle’s weight between hangers.
> **Why the arch:** an old fort stands at the San Francisco end. The arch carries the road over it, so the fort could stay.
> Simplified: far smaller, with 14 hangers instead of 250 pairs.

*Revised 2026-12-30 (B-096, your request): new "How it works" words, and under them a "Try this" list:*
- Take out the middle cable and the hangers under it. A car crosses, but a truck falls.
- Take out just one hanger near the middle. Even a car falls.

*(New: "and its hangers".)*

> **Akashi Kaikyo Bridge** (the Suspension card)
> **Place:** Kobe, Japan. **Year:** opened 1998. **Span:** main span 1,991 m.
> **Why:** The strait is a busy route for ships, so the main span had to be longer than 1,500 m. The strait is also known for its gales and storms.
> **About:** It links the city of Kobe to Awaji Island. When it was finished, its middle span was the longest of any suspension bridge in the world.
> **More:** George Washington Bridge, USA; Golden Gate Bridge, USA.
> **Link:** https://en.wikipedia.org/wiki/Akashi_Kaikyo_Bridge

**Where the facts come from** (read 2026-12-30):

| Fact | Source |
|---|---|
| Golden Gate: construction began 5 January 1933; opened 27 May 1937; 250 pairs of hangers on two main cables | [Wikipedia](https://en.wikipedia.org/wiki/Golden_Gate_Bridge) |
| The arch was designed "to avoid the need to demolish Fort Point" | the same article |
| It has two side trusses | the same article. **What the truss does** is general engineering, not from the page: **unverified** |
| One tower near shore, one out in the water | **Unverified:** the page doesn't say it. The words don't claim it |
| Akashi: opened 5 April 1998; central span 1,991 m, then the world's longest; links Kobe and Awaji Island | [Wikipedia](https://en.wikipedia.org/wiki/Akashi_Kaikyo_Bridge) |
| The central span "was required to be greater than 1,500 m to accommodate maritime traffic"; the strait is "known for its gales, heavy rain, storms" | the same article. It also mentions a 1955 ferry disaster, but not that it happened in this strait, so the card leaves it out |

## Risks
- **iPad speed:** 143 pieces, against Brooklyn's 98, and two more drawings. Not tried on a real iPad.
- The numbers are exact for this shape. Any change to the bridge means probing again.
- A Sandbox copy has the plain river: no city, fort or pylon, so the pylon's anchors seem to float (decision 8; B-093).
- After M29, about 24,400 bytes are left: room for about two more bridges like this one (B-079).

## Appendix: the bridge
In the form of `src/discover/sydney.json`, so the build can use it as it is. Also in `docs/ideas/b090-golden-gate/golden-gate.json`.

```json
{"level":{"schemaVersion":2,"id":"discover-golden-gate","name":"Golden Gate Bridge","mood":"river-dusk","gridSpacing":0.25,"terrain":{"banks":[{"polygon":[{"x":-14,"y":0},{"x":0,"y":0},{"x":0,"y":-2},{"x":5,"y":-5.75},{"x":5,"y":-20},{"x":-14,"y":-20}]},{"polygon":[{"x":40,"y":0},{"x":54,"y":0},{"x":54,"y":-20},{"x":33.5,"y":-20},{"x":33.5,"y":-3},{"x":40,"y":-3}]}]},"anchors":[{"type":"rock","id":"A1","x":0,"y":0,"support":"pin"},{"type":"rock","id":"A2","x":40,"y":0,"support":"pin"},{"type":"rock","id":"WT","x":6,"y":9,"support":"pin"},{"type":"rock","id":"ET","x":28,"y":9,"support":"pin"},{"type":"rock","id":"P","x":34,"y":0,"support":"pin"},{"type":"rock","id":"F1","x":34,"y":-3,"support":"pin"},{"type":"rock","id":"F2","x":40,"y":-3,"support":"pin"},{"type":"rock","id":"WD","x":6,"y":0,"support":"pin"},{"type":"rock","id":"ED","x":28,"y":0,"support":"pin"}],"towers":[{"id":"north","x":6,"width":0.5,"bottomY":-10,"topY":9.5},{"id":"south","x":28,"width":0.5,"bottomY":-10,"topY":9.5}],"buildArea":{"minX":-1,"minY":-4,"maxX":41,"maxY":10},"road":{"start":{"x":0,"y":0},"end":{"x":40,"y":0}},"goal":{"x":41},"materials":["road","wood","steel","cable"],"vehicles":["heavy-truck"],"budget":1000000000,"vehicleChoice":true,"mirrorAxisX":17},"joints":"R2 2 0;R4 4 0;R8 8 0;R10 10 0;R12 12 0;R14 14 0;R16 16 0;R18 18 0;R20 20 0;R22 22 0;R24 24 0;R26 26 0;R30 30 0;R32 32 0;R36 36 0;R38 38 0;R1 1 0;R3 3 0;R5 5 0;R7 7 0;R9 9 0;R11 11 0;R13 13 0;R15 15 0;R17 17 0;R19 19 0;R21 21 0;R23 23 0;R25 25 0;R27 27 0;R29 29 0;R31 31 0;R33 33 0;B1 1 -1.5;B3 3 -1.5;B5 5 -1.5;B7 7 -1.5;B9 9 -1.5;B11 11 -1.5;B13 13 -1.5;B15 15 -1.5;B17 17 -1.5;B19 19 -1.5;B21 21 -1.5;B23 23 -1.5;B25 25 -1.5;B27 27 -1.5;B29 29 -1.5;B31 31 -1.5;B33 33 -1.5;C2 2 2;C4 4 4.5;C8 8 6.5;C10 10 4.5;C12 12 3;C14 14 2;C16 16 1.5;C18 18 1.5;C20 20 2;C22 22 3;C24 24 4.5;C26 26 6.5;C30 30 4.5;C32 32 2;K1 35 -1.5;K2 37 -1;K3 39 -1.5","members":"A1 R1 r;R1 R2 r;R2 R3 r;R3 R4 r;R4 R5 r;R5 WD r;WD R7 r;R7 R8 r;R8 R9 r;R9 R10 r;R10 R11 r;R11 R12 r;R12 R13 r;R13 R14 r;R14 R15 r;R15 R16 r;R16 R17 r;R17 R18 r;R18 R19 r;R19 R20 r;R20 R21 r;R21 R22 r;R22 R23 r;R23 R24 r;R24 R25 r;R25 R26 r;R26 R27 r;R27 ED r;ED R29 r;R29 R30 r;R30 R31 r;R31 R32 r;R32 R33 r;R33 P r;P R36 r;R36 R38 r;R38 A2 r;R1 B1 t;A1 B1 t;B1 R2 t;B1 B3 t;R3 B3 t;R2 B3 t;B3 R4 t;B3 B5 t;R5 B5 t;R4 B5 t;B5 WD t;R7 B7 t;WD B7 t;B7 R8 t;B7 B9 t;R9 B9 t;R8 B9 t;B9 R10 t;B9 B11 t;R11 B11 t;R10 B11 t;B11 R12 t;B11 B13 t;R13 B13 t;R12 B13 t;B13 R14 t;B13 B15 t;R15 B15 t;R14 B15 t;B15 R16 t;B15 B17 t;R17 B17 t;R16 B17 t;B17 R18 t;B17 B19 t;R19 B19 t;R18 B19 t;B19 R20 t;B19 B21 t;R21 B21 t;R20 B21 t;B21 R22 t;B21 B23 t;R23 B23 t;R22 B23 t;B23 R24 t;B23 B25 t;R25 B25 t;R24 B25 t;B25 R26 t;B25 B27 t;R27 B27 t;R26 B27 t;B27 ED t;R29 B29 t;ED B29 t;B29 R30 t;B29 B31 t;R31 B31 t;R30 B31 t;B31 R32 t;B31 B33 t;R33 B33 t;R32 B33 t;B33 P t;A1 C2 a;C2 R2 t;C2 C4 a;C4 R4 a;C4 WT a;WT C8 a;C8 R8 a;C8 C10 a;C10 R10 a;C10 C12 a;C12 R12 t;C12 C14 a;C14 R14 t;C14 C16 a;C16 R16 t;C16 C18 a;C18 R18 t;C18 C20 a;C20 R20 t;C20 C22 a;C22 R22 t;C22 C24 a;C24 R24 a;C24 C26 a;C26 R26 a;C26 ET a;ET C30 a;C30 R30 a;C30 C32 a;C32 R32 t;C32 P a;F1 K1 t;K1 K2 t;K2 K3 t;K3 F2 t;K1 P t;K1 R36 t;K2 R36 t;K2 R38 t;K3 R38 t;K3 A2 t"}
```
