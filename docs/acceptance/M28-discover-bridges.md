# M28: Discover, the Brooklyn Bridge and the Sea Link

**Status:** **Approved 2026-12-30** (decisions recorded). Backlog card B-065. Built by Codex and signed off by you, 2026-12-30.

**Goal:** Discover shows three bridges you can open and change, each in front of its own city: Sydney, Brooklyn and the Bandra-Worli Sea Link.

## Decided (the user, 2026-12-30)
- Build both. The three spaces are Sydney, Brooklyn, Sea Link. The Sea Link takes Leonel Viera's "coming soon" space. Golden Gate, Leonel Viera and others are out (B-090).
- The Sea Link has one tower in the middle, cables in the middle and a pier near each end.
1. **a.** The Sea Link gets a 1 m steel truss under the road. (A concrete deck with stiff joints is B-091.)
2. **a.** The tuned Brooklyn (in the appendix).
3. **a.** "Highest stress: can't be worked out for this shape", on Sydney too. The calculation fix is B-092, out of scope.
4. **b.** The bridges and backdrops go live together.
5. **b.** The drawings in `docs/design/b065/` are used as they are. The Sea Link's is option C, with the Gateway of India and the Taj hotel.
6. The About words are approved.
7. **a.** A Sea Link copy in the Sandbox has nothing drawn under its two pier anchors. Left for now: B-093.

**Changes after your play-test** (agreed 2026-12-30): the Mumbai drawing sits 2 m lower and 1 m to the left, so the tops of the Gateway of India and the Taj hotel's dome show. The Sea Link's pier anchors move up from 3 m to 1.5 m below the road. Brooklyn's ferry is 40% bigger. All three Discover bridges offer every vehicle choice except the train.

**Approved M26 rules this changes** (agreed 2026-12-30):
- AC-M26-03: the cards are Sydney, Brooklyn, Sea Link.
- AC-M26-04: no card says "Coming soon" until B-090.
- AC-M26-11: five vehicle choices, not three.
- AC-M26-12: the stress line can also be decision 3's words.

## Scope and slices
- **Slice A, the bridges:** AC-M28-01 to 09. **Slice B, the backdrops:** AC-M28-10 to 14.
- **One branch, one pull request, one merge** (decision 4b). Build and check A, then B. Nothing merges until both pass and you've played it.
- `tests/milestones.json` lists A's IDs under `built` while B is being built.
- **Out:** new physics, trains, other bridges, and any change to the About panel's layout, the splash or the lock (AC-M27-08 stays).

## Conventions
**Bridges** (`src/discover/bridges.ts`)
- `BRIDGES` ids, in order: `sydney`, `brooklyn`, `sea-link`. Data: `src/discover/brooklyn.json` and `sea-link.json`, from the appendix, with level ids `discover-brooklyn` and `discover-sea-link`. `COMING_SOON` is empty.
- Your changes are kept under `bridge-game.discover.brooklyn` and `bridge-game.discover.sea-link`. Sydney's key doesn't change.
- Test IDs don't change. `discover-card` now matches three cards; `discover-soon` matches none. Each card's picture keeps the class `discover-picture`.

**Parts, by joint name** (for tests that take parts out; joints left with no piece go too)

| Brooklyn (98 pieces) | | Sea Link (66 pieces) | |
|---|---|---|---|
| Stays | 12 cables ending at W5 to W7 or E5 to E7 | Cables | 6, ending at T3, T4 or T5 |
| Main cables | the other 14 cables | Pier props | 6 steel, ending at Q or R |
| Hangers | 11 steel ending at a C joint | Truss | the other 40 steel |
| Truss | the other 45 steel | Road | 14 |
| Road | 16 | | |

**Backdrops** (a new file, `src/render/backdrop.ts`; nothing in `src/game.ts`)
- The three SVG files are copied to `src/render/backdrops/`, byte for byte, and put in the build as text. There are no network requests.
- `Scenery.backdrop?: 'sydney' | 'brooklyn' | 'sea-link'` replaces `harbour`; the test hook's `getScenery()` shows it. Other levels don't have the key.
- **Scale, the same in all three files:** 50 drawing units are 1 m. Drawing x = 400 is the left bank's edge (x = 0 m); drawing y = 700 is the road (0 m). So x m = (x − 400) / 50, and height m = (700 − y) / 50. *Revised 2026-12-30 (your play-test): `sea-link.svg` is drawn 2 m lower, so its height m = (600 − y) / 50, and 1 m further left, so its x m = (x − 450) / 50. The file itself doesn't change.*
- **The drawings are bigger than their frames.** The `viewBox` shows part of them; the rest continues to the sides and up. The game widens the frame when it draws, or the edges would be cut off:

| File | Bytes | Draw this area | In meters |
|---|---|---|---|
| `brooklyn.svg` | 3,549 | x −800 to 3200, y −800 to 1300 | x −24 to 56, height 30 to −12 |
| `sea-link.svg` | 5,479 | x −800 to 3000, y −800 to 1300 | x −25 to 51, height 28 to −14 |
| `brooklyn-towers.svg` | 1,163 | x 700 to 1700, y 270 to 885 | towers at x = 7 and 25, top 8.5, foot −3.6 |

- **`brooklyn-towers.svg` is a separate layer**, with a clear background. It is drawn over the backdrop and the banks, behind every piece, and **replaces** the game's gray columns for Brooklyn (they would show through its arches). The PNG files are previews only and never ship.

**Order drawn:** backdrop, banks, towers and piers, Force Analysis's pale wash, grid, then the bridge.

## Acceptance criteria

### Slice A: the bridges
- **AC-M28-01** `[Browser]`. **Three cards**, in order. Each opens its bridge by mouse, touch and keyboard. None says "Coming soon". *(Revises AC-M26-03 and 04.)*
  - Sydney Harbour Bridge (Sydney, Australia), Brooklyn Bridge (New York, USA), Bandra-Worli Sea Link (Mumbai, India).
  - Each has its own small picture of its bridge `(check in play-test)`. No two are the same.
  - The three fit in one row, with nothing cut off, at 1366×768, 1280×720, 1180×820 and 1024×768.
  - *Revised 2026-12-30 (M29): four cards, the Golden Gate last; AC-M29-04.*
- **AC-M28-02** `[Logic]`. **Both bridges are legal and carry all three vehicles.**
  - Every piece is within its longest length, and every joint is on the level's grid (0.25 m Brooklyn, 0.5 m Sea Link) and outside the towers.
  - Brooklyn costs $31,194 and the Sea Link $17,021.
  - Highest stress for car, truck and heavy truck: Brooklyn 14%, 26%, 42%; Sea Link 19%, 35%, 54%. All cross. *Revised 2026-12-30 (your play-test): the Sea Link's figures were $18,135 and 20%, 37%, 58%.*
  - *Probed 2026-12-30:* `npm run probe -- --level-file … --design …` → both stable, heavy truck wins (13.17 s and 11.85 s). The percentages come from a script with the same analysis.
- **AC-M28-03** `[Logic]`. **Taking parts out** gives the results in "What was probed", for the heavy truck in every row, and for the car in these two:
  - Sea Link with no cables: the car crosses (53%) and the heavy truck falls. *Revised 2026-12-30 (your play-test): the car was at 45%.*
  - Brooklyn with no truss: the car falls too.
  - Tests check crosses or falls, the percentage where the table gives one, and the card's title where it names one.
- **AC-M28-04** `[Browser]`. **Each opens already built**, with "Discover", its name and its cost in the top bar, the heavy truck chosen and all four materials.
  - *Revised 2026-12-30 (your play-test):* all three bridges offer car, truck, heavy truck, monster truck and two trucks (convoy), and no train. Each whole bridge carries all five. Highest stress with the monster truck and the convoy: Sydney 64% and 58%, Brooklyn 46% and 29%, Sea Link 61% and 40%.
  - *Probed 2026-12-30:* a script with the same simulation and analysis. With the monster truck, not the heavy truck, these fall: Brooklyn without stays; the Sea Link without T3 and T5, or without its truss.
  - The About panel has the approved words below, word for word. It fits without scrolling at the four sizes in AC-M28-01, at most 340 px wide, clear of the toolbar and Test.
  - With the panel closed, both banks' edges and the tower tops are on screen at all four sizes.
  - AC-M26-05 to 10 and 12 hold for both.
  - *Measured 2026-12-30 (DejaVu Sans):* 336 px wide at all four sizes; 415 px tall (Brooklyn), 376 px (Sea Link). Sydney's is 420.
- **AC-M28-05** `[Logic]` + `[Browser]`. **The stress line never says "Infinity%" and is never blank after a crossing.** *(Revises AC-M26-12; all three bridges.)*
  - A number that can be worked out: "Highest stress 42%", as today.
  - No stable answer, or a result that isn't a finite number: **"Highest stress: can't be worked out for this shape"**.
  - If the bridge falls there is no stress line, as today: the card says what broke.
  - Test with Brooklyn and the heavy truck: C22 to E8 out (Infinity today) and all hangers out (blank today). Both cross and give these words. They fit in the result panel at 1024×768.
  - *Probed 2026-12-30, in the browser:* C22 to E8 out → crosses; the words take two lines and fit at 1366 and 1024.
- **AC-M28-06** `[Logic]`. **Each bridge keeps its own changes.**
  - Changing, restoring or exporting one leaves the other two as they were. Changes saved to Sydney before M28 still open.
  - Saved changes that can't be read open the original bridge.
  - An exported copy keeps its pieces, towers and vehicle, and still carries the heavy truck. Its name box starts with "Brooklyn Bridge copy 1" or "Bandra-Worli Sea Link copy 1".
  - AC-M26-13, 14, 19 and 20 hold for both.
- **AC-M28-07** `[Browser]`. **Nothing floats.**
  - Each Sea Link pier (x = 4 and 24) is a concrete column from its anchor down into the water. Its foot is level with the tower's (6 m below the road). *Revised 2026-12-30 (your play-test): the anchor, and so the column's top, is 1.5 m below the road, not 3 m.*
  - On both bridges the banks reach the left, right and bottom edges of the view the bridge opens in, at the four sizes.
  - The columns are drawing only: they block no joint or piece.
- **AC-M28-08** `[Logic]`. **Size.** Slice A adds at most **7,500 bytes**.
  - *Measured 2026-12-30:* the build is 595,992 bytes. Both bridges, their words and the stress line add 5,454. The two card pictures are an estimate (about 700 each).
- **AC-M28-09** `[Manual]`. You play both bridges (see "Manual sign-off").

*CI time budget:* about 2 minutes of new tests (5 browser tests; the logic tests take about 20 seconds).

### Slice B: the backdrops
- **AC-M28-10** `[Browser]`. **Each bridge has its own city.** Brooklyn shows Manhattan with the Statue of Liberty and the ferry; the Sea Link shows Mumbai at sunset with the fort, the Gateway of India and the Taj hotel.
  - Open water fills the gap, with no rock wall, hills, trees or reeds.
  - The drawing brings its own sky, clouds and sun, so the game's own sun and moving clouds are off for these two.
  - Sydney looks as it does today.
- **AC-M28-11** `[Logic]` + `[Browser]`. **The drawings are used as they are, and line up.**
  - `[Logic]` The three files in `src/render/backdrops/` are the same, byte for byte, as those in `docs/design/b065/`.
  - They are placed by the scale in Conventions, within 0.1 m, and stay there as you pan and zoom. *Revised 2026-12-30 (your play-test): the Sea Link's drawing is 2 m lower and 1 m left, and the ferry in `brooklyn.svg` is scaled 1.4 about drawing point (1432, 1009), in `docs/design/b065/` too.*
  - Brooklyn's stone towers stand at x = 7 and 25, with the cables' anchors on them, and you can see through their arches. No gray column shows.
  - The Sea Link's tower stays the game's pale concrete column: there is no drawing for it.
- **AC-M28-12** `[Browser]`. **Scenery stays scenery.**
  - It never covers a piece, joint, anchor, vehicle or force color, and can't be pressed.
  - Joints are refused where they were before (within 0.25 m of a Brooklyn tower's middle), not across the wider drawing.
  - The results in AC-M28-02 are the same with the backdrops in.
- **AC-M28-13** `[Browser]`. **No gaps.** At the widest zoom out, and panned well to each side, sky and water carry on to every edge: no blank strip and no cut-off drawing.
  - If a drawing can't be shown, the bridge still opens and works, with no error.
- **AC-M28-14** `[Logic]`. **Size.** Slice B adds at most **12,500 bytes**, so M28 adds at most **20,000**, within the 650,000 limit (about 616,000, leaving about 34,000).
  - *Measured 2026-12-30:* a rough working version adds 11,904 bytes, of which the drawings are 10,191. Both slices so far: 613,350.
- **AC-M28-15** `[Manual]`. You check both against your art (see "Manual sign-off").

*CI time budget:* about 1.5 minutes of new tests (4 browser tests). Neither slice pushes a job past 20 minutes.

## Implementation tests expected
- **Unit:** both data files load; the stress line for a finite, infinite and missing result; the drawing's scale (meters to screen) and the filled edges.
- **Integration:** changes kept apart for three bridges; export of each.
- **Browser:** one run per bridge from card to result.
- **Older tests to change, once you approve M28:**
  - `tests/acceptance/m26/discover.spec.ts`: the "Coming soon" test, and every step that expects a single `discover-card`.
  - Code or tests that read `harbour` from the scenery. Sydney's own drawing and its unit tests stay.
- **Useful points for color checks** *(read at 1366×768 and 1024×768, 2026-12-30)*: Brooklyn stone (6.8, −1.6), statue (3.15, −2.6), ferry (20.4, −5.1); Sea Link sun (11.7, −4.2), pier (3.9, −4.9), open water (9.1, −8.4).

## Manual sign-off
On a laptop and on the iPad (landscape):
- **AC-M28-09.** The card pictures look like their bridges. The About words read well. Take out Brooklyn's stays: it still crosses. Take out the Sea Link's cables: the car crosses, the heavy truck doesn't. The piers look as if they stand in the water.
- **AC-M28-15.** The backdrops match your art. The bridge is easy to see in front of them, while building and in Force Analysis. Brooklyn's towers look right behind the cables. The Sea Link's plain gray tower looks right beside the drawing. Panning and zooming on the iPad stay smooth.

Two looks were chosen for you; say if you'd rather not `(check in play-test)`:
- The Sea Link's banks use Sydney's dusk colors, not the bright morning green, which clashed with the sunset.
- A pale line in the water marks the foot of each Sea Link column. Without it they look cut off.

## What was probed (2026-12-30)
`npm run probe` on the whole bridges and the rows that name a card; a throwaway script with the same analysis and simulation for the rest.

| Brooklyn | Pieces left | Car | Truck | Heavy truck |
|---|---|---|---|---|
| Whole | 98 | 14% | 26% | 42% |
| No stays | 86 | 31% | 57% | **92%, crosses** |
| No main cables or hangers | 73 | 20% | 34% | 53%, crosses |
| Middle hanger out (C16) | 97 | 20% | 34% | 54%, crosses |
| No hangers, main cables left | 87 | crosses | crosses | crosses; the stress can't be worked out |
| No truss | 53 | falls | falls | falls ("Road pieces swing where they join") |
| No cables or hangers | 61 | falls | falls | falls ("The road was doing too much") |
| No cables, hangers left | 72 | falls | falls | falls ("Squares fold, triangles don't") |

This matches what its designer said: it would sag but not fall if one system failed. The truss is the exception, because the game's road is hinged at each joint.

| Sea Link | Pieces left | Car | Truck | Heavy truck |
|---|---|---|---|---|
| Whole | 66 | 19% | 35% | 54% |
| Middle pair of cables out (T4) | 64 | 33% | 54% | 90%, crosses |
| Top and bottom pairs out (T3, T5) | 62 | 34% | 57% | 97%, crosses |
| No cables | 60 | 53% | 86% | **falls** ("A long piece bends when it's squeezed") |
| Cables on the left only | 63 | 53% | 86% | falls (same card) |
| One pier's props out (Q) | 63 | 27% | 45% | 77%, crosses |
| No truss | 26 | 27% | 53% | 89%, crosses |
| No steel at all | 20 | falls | falls | falls ("Road pieces swing where they join") |

**One piece out, heavy truck** (every piece except road, one at a time; about 30 seconds a bridge, so not a test):

| | Still crosses | Falls | Stress comes out as Infinity |
|---|---|---|---|
| Sydney | 16 of 82 | 66 | 0 |
| Brooklyn | 73 of 82 | 9 | 16 (13 of them cross) |
| Sea Link | 51 of 52 | 1 (B7 to B9) | 0 |

**A rough working version** (thrown away) had both bridges and the drawings in the game:
- The drawings line up with the towers, banks and road with no adjustment. Both bridges fit whole at all four sizes.
- The banks in the pass 1 files stopped above the bottom of the screen. The appendix now takes them to 20 m below the road; no result changed.
- Zooming the view kept 60 frames a second in a desktop browser. **The iPad wasn't tried.**

## About words (approved 2026-12-30)

> **Brooklyn Bridge**
> **Where:** New York, USA
> **Built:** 1870 to 1883
> **Type:** suspension bridge with stays. Stays are straight diagonal cables from the towers to the road.
> **How it works:** the road is held by two big curved cables, straight diagonal cables (“stays”) and a stiff steel frame (a “truss”).
> **Why all three:** its designer, John Roebling, said that if one part failed, the bridge would sag but not fall.
> Simplified: far smaller, with far fewer cables and pieces. Here, it does fall without its truss.

*Revised 2026-12-30 (B-096, your request): new "How it works" words, and under them a "Try this" list:*
- Take out the diagonal cables. With the heavy truck it still crosses, but stress jumps from 42% to 92%.
- Take out the steel frame along the road. Even a car falls.

> **Bandra-Worli Sea Link**
> **Where:** Mumbai, India
> **Built:** 2000 to 2009
> **Type:** cable-stayed. Cables run straight from a tower to the road.
> **How it works:** one tower serves both gaps, because the cables on each side balance each other.
> **Why cables:** they let the road cross two 250 m gaps with only one tower between them, so boats and ferries can pass safely underneath.
> Simplified: far smaller, with 6 cables instead of 264. The steel under the road stands in for a concrete box.

*Revised 2026-12-30 (B-096, your request): new "How it works" words, and under them a "Try this" list:*
- Take out the cables on one side only. A car and a truck cross, but the heavy truck falls.
- Take out the middle cable on each side. With the heavy truck it still crosses, but stress rises from 54% to 90%.

**Where the facts come from** (both read 2026-12-30):

| Fact | Source |
|---|---|
| Brooklyn: construction started 1870, opened 24 May 1883 | [Wikipedia](https://en.wikipedia.org/wiki/Brooklyn_Bridge). Its fact box says 1869 to 1883; the text says 1870 |
| Brooklyn: main cables, stays and truss are three support systems; Roebling's "sag but not fall" | the same article, citing McCullough's book, pp. 32–33 |
| Sea Link: begun 2000; first four lanes opened 30 June 2009, all eight on 24 March 2010 | [Wikipedia](https://en.wikipedia.org/wiki/Bandra%E2%80%93Worli_Sea_Link) |
| Sea Link: two 250 m spans, one center tower, 264 stays, concrete box road | the same article. They describe the Bandra channel part, the one we copy |
| Sea Link: the wide spans let boats and ferries pass safely (added 2026-12-30) | You: the bridge is next to a fishing village. The Wikipedia article doesn't give a reason |
| Sea Link: **why cables were chosen** | **Unverified.** The article gives no reason. Our line says what the cables do, not why they were picked |

The Sea Link article is marked as needing more citations. Its dates and spans weren't checked against a second source (the one tried is blocked here).

## Risks
- The stresses are exact for these shapes. Any later change to a bridge means probing again.
- **iPad speed:** while you pan or zoom, the drawing is redrawn every frame. If the iPad is slow, the build draws it once as a picture and moves that.
- The drawings load a moment after the game starts, so the scenery must be redrawn once they're ready.
- An exported copy has the Sandbox's plain river, not the city; Sydney's does the same. **The Sea Link's two pier anchors float there** (decision 7a; B-093).
- What Force Analysis shows for the shapes in AC-M28-05 wasn't checked (B-092).

## Appendix: the bridges
In the form of `src/discover/sydney.json`, so the build can use them as they are. *Changed in pass 2:* the banks go down to −20, and the Sea Link's `mood` is `river-dusk`. The pieces are as decided.

**Brooklyn**
```json
{"level":{"schemaVersion":2,"id":"discover-brooklyn","name":"Brooklyn Bridge","mood":"river-morning","gridSpacing":0.25,"terrain":{"banks":[{"polygon":[{"x":-8,"y":0},{"x":0,"y":0},{"x":0,"y":-20},{"x":-8,"y":-20}]},{"polygon":[{"x":32,"y":0},{"x":40,"y":0},{"x":40,"y":-20},{"x":32,"y":-20}]}]},"anchors":[{"id":"A1","x":0,"y":0,"type":"rock","support":"pin"},{"id":"A2","x":32,"y":0,"type":"rock","support":"roller"},{"id":"W5","x":7,"y":5,"type":"rock","support":"pin"},{"id":"W6","x":7,"y":6,"type":"rock","support":"pin"},{"id":"W7","x":7,"y":7,"type":"rock","support":"pin"},{"id":"W8","x":7,"y":8,"type":"rock","support":"pin"},{"id":"E5","x":25,"y":5,"type":"rock","support":"pin"},{"id":"E6","x":25,"y":6,"type":"rock","support":"pin"},{"id":"E7","x":25,"y":7,"type":"rock","support":"pin"},{"id":"E8","x":25,"y":8,"type":"rock","support":"pin"}],"towers":[{"id":"west","x":7,"width":0.5,"bottomY":-10,"topY":8.5},{"id":"east","x":25,"width":0.5,"bottomY":-10,"topY":8.5}],"buildArea":{"minX":-1,"minY":-4,"maxX":33,"maxY":9},"mirrorAxisX":16,"road":{"start":{"x":0,"y":0},"end":{"x":32,"y":0}},"goal":{"x":33},"materials":["road","wood","steel","cable"],"vehicles":["heavy-truck"],"budget":1000000000,"vehicleChoice":true},"joints":"R2 2 0;R4 4 0;R6 6 0;R8 8 0;R10 10 0;R12 12 0;R14 14 0;R16 16 0;R18 18 0;R20 20 0;R22 22 0;R24 24 0;R26 26 0;R28 28 0;R30 30 0;S2 2 1.75;S4 4 1.75;S6 6 1.75;S8 8 1.75;S10 10 1.75;S12 12 1.75;S14 14 1.75;S16 16 1.75;S18 18 1.75;S20 20 1.75;S22 22 1.75;S24 24 1.75;S26 26 1.75;S28 28 1.75;S30 30 1.75;C2 2 2;C4 4 4;C10 10 4.75;C12 12 3.5;C14 14 2.5;C16 16 2.25;C18 18 2.5;C20 20 3.5;C22 22 4.75;C28 28 4;C30 30 2","members":"A1 R2 r;R2 R4 r;R4 R6 r;R6 R8 r;R8 R10 r;R10 R12 r;R12 R14 r;R14 R16 r;R16 R18 r;R18 R20 r;R20 R22 r;R22 R24 r;R24 R26 r;R26 R28 r;R28 R30 r;R30 A2 r;R2 S2 t;R4 S4 t;R6 S6 t;R8 S8 t;R10 S10 t;R12 S12 t;R14 S14 t;R16 S16 t;R18 S18 t;R20 S20 t;R22 S22 t;R24 S24 t;R26 S26 t;R28 S28 t;R30 S30 t;S2 S4 t;S2 R4 t;S4 S6 t;S4 R6 t;S6 S8 t;S6 R8 t;S8 S10 t;S8 R10 t;S10 S12 t;S10 R12 t;S12 S14 t;S12 R14 t;S14 S16 t;S14 R16 t;S16 S18 t;R16 S18 t;S18 S20 t;R18 S20 t;S20 S22 t;R20 S22 t;S22 S24 t;R22 S24 t;S24 S26 t;R24 S26 t;S26 S28 t;R26 S28 t;S28 S30 t;R28 S30 t;A1 S2 t;S30 A2 t;A1 C2 a;C2 C4 a;C10 C12 a;C12 C14 a;C14 C16 a;C16 C18 a;C18 C20 a;C20 C22 a;C28 C30 a;C30 A2 a;C2 S2 t;C4 S4 t;C10 S10 t;C12 S12 t;C14 S14 t;C16 S16 t;C18 S18 t;C20 S20 t;C22 S22 t;C28 S28 t;C30 S30 t;W5 R4 a;W5 R10 a;W6 R2 a;W6 R12 a;W7 A1 a;W7 R14 a;E5 R22 a;E5 R28 a;E6 R20 a;E6 R30 a;E7 R18 a;E7 A2 a;C4 W8 a;W8 C10 a;C22 E8 a;E8 C28 a"}
```

**Sea Link**
```json
{"level":{"schemaVersion":2,"id":"discover-sea-link","name":"Bandra-Worli Sea Link","mood":"river-dusk","gridSpacing":0.5,"terrain":{"banks":[{"polygon":[{"x":-12,"y":0},{"x":0,"y":0},{"x":0,"y":-20},{"x":-12,"y":-20}]},{"polygon":[{"x":28,"y":0},{"x":40,"y":0},{"x":40,"y":-20},{"x":28,"y":-20}]}]},"anchors":[{"id":"A1","x":0,"y":0,"type":"rock","support":"pin"},{"id":"A2","x":28,"y":0,"type":"rock","support":"pin"},{"id":"P","x":14,"y":0,"type":"rock","support":"pin"},{"id":"Q","x":4,"y":-1.5,"type":"rock","support":"pin"},{"id":"R","x":24,"y":-1.5,"type":"rock","support":"pin"},{"id":"T3","x":14,"y":3,"type":"rock","support":"pin"},{"id":"T4","x":14,"y":4,"type":"rock","support":"pin"},{"id":"T5","x":14,"y":5,"type":"rock","support":"pin"}],"buildArea":{"minX":-1,"minY":-4,"maxX":29,"maxY":8},"mirrorAxisX":14,"road":{"start":{"x":0,"y":0},"end":{"x":28,"y":0}},"goal":{"x":29},"materials":["road","wood","steel","cable"],"vehicles":["heavy-truck"],"budget":1000000000,"towers":[{"id":"PY","x":14,"width":1,"bottomY":-10,"topY":7}],"vehicleChoice":true},"joints":"R2 2 0;R4 4 0;R6 6 0;R8 8 0;R10 10 0;R12 12 0;R16 16 0;R18 18 0;R20 20 0;R22 22 0;R24 24 0;R26 26 0;B1 1 -1;B3 3 -1;B5 5 -1;B7 7 -1;B9 9 -1;B11 11 -1;B13 13 -1;B15 15 -1;B17 17 -1;B19 19 -1;B21 21 -1;B23 23 -1;B25 25 -1;B27 27 -1","members":"A1 R2 r;R2 R4 r;R4 R6 r;R6 R8 r;R8 R10 r;R10 R12 r;R12 P r;P R16 r;R16 R18 r;R18 R20 r;R20 R22 r;R22 R24 r;R24 R26 r;R26 A2 r;T5 R8 a;T5 R20 a;T4 R10 a;T4 R18 a;T3 R12 a;T3 R16 a;Q R2 t;Q R4 t;Q R6 t;R R22 t;R R24 t;R R26 t;A1 B1 t;B1 R2 t;R2 B3 t;B3 R4 t;B1 B3 t;R4 B5 t;B5 R6 t;B3 B5 t;R6 B7 t;B7 R8 t;B5 B7 t;R8 B9 t;B9 R10 t;B7 B9 t;R10 B11 t;B11 R12 t;B9 B11 t;R12 B13 t;B13 P t;B11 B13 t;P B15 t;B15 R16 t;R16 B17 t;B17 R18 t;B15 B17 t;R18 B19 t;B19 R20 t;B17 B19 t;R20 B21 t;B21 R22 t;B19 B21 t;R22 B23 t;B23 R24 t;B21 B23 t;R24 B25 t;B25 R26 t;B23 B25 t;R26 B27 t;B27 A2 t;B25 B27 t"}
```
