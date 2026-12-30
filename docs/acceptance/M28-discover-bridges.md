# M28: Discover, the Brooklyn Bridge and the Sea Link

**Status:** draft outline, **not approved** (pass 1, 2026-12-30). Backlog card B-065. Nothing is built.

**Goal:** Discover shows three bridges you can open and change: Sydney, Brooklyn and the Bandra-Worli Sea Link.

## Decided (the user, 2026-12-30)
- Build both. The three spaces are Sydney, Brooklyn, Sea Link. The Sea Link takes Leonel Viera's "coming soon" space.
- The Sea Link has one tower in the middle, cables in the middle and a pier near each end.
- Each bridge has its own backdrop, like Sydney's. You're getting the art separately.
- Golden Gate, Leonel Viera and others are out (B-090).

**So the approved M26 rules change:** AC-M26-03 (the three cards) and AC-M26-04 (two say "Coming soon"). No card says "Coming soon" until B-090.

**Decision 1: a** (the user, 2026-12-30): the Sea Link gets the 1 m steel truss under the road. **Decision 2: a**: the tuned Brooklyn. Backdrops chosen: `docs/design/b065/` (Sea Link is option C, with the Gateway of India and the Taj hotel). **Decisions 4 to 6** (the user said "yes to 4, 5, 6", read as the coordinator's picks): 4b, bridges and backdrops go live together; 5b, the SVG files are used as they are; 6, About words approved. **Decision 3: a** (the user): "Highest stress: can't be worked out for this shape". The calculation fix is B-092. A concrete deck with stiff joints is B-091.

## Draft outline (not approved)

### Scope
- **Slice A, the bridges:** both open already built, with their cards, About panels, results, Restore and Export.
- **Slice B, the backdrops:** Manhattan and Mumbai, once the art is here.
- **Out:** new physics, trains, changing the About panel or the Discover screens, other bridges.

### Slice A: planned criteria
- **AC-M28-01** `[Browser]`. Three cards in order: Sydney, Brooklyn Bridge (New York, USA), Bandra-Worli Sea Link (Mumbai, India). Each has its own small picture and opens its bridge. None says "Coming soon". *(Revises AC-M26-03, 04.)*
- **AC-M28-02** `[Logic]`. Both bridges use only legal pieces with every joint on the grid, and carry the car, truck and heavy truck at the stresses in the table below.
- **AC-M28-03** `[Logic]`. Taking parts out gives the results in the table below: what still stands and what falls.
- **AC-M28-04** `[Browser]`. Each opens with its name, cost, all four materials and its About words. The panel fits at 1366×768, 1280×720, 1180×820 and 1024×768. The other M26 rules (AC-M26-05 to 14) hold for both.
- **AC-M28-05** `[Logic]` + `[Browser]`. After a crossing the result never says "Infinity%" (decision 3). This applies to Sydney too.
- **AC-M28-06** `[Logic]`. Each bridge keeps its own changes; Restore and Export act only on the open one. Changes you saved to Sydney earlier are untouched. An exported copy keeps its towers and still carries the heavy truck.
- **AC-M28-07** `[Browser]`. The Sea Link's two piers are drawn down to the bed, not floating, and its banks reach both edges of the screen.
- **AC-M28-08** `[Logic]`. Slice A adds at most **9,000 bytes**, within the 650,000 limit.
- **AC-M28-09** `[Manual]`. You play both on a laptop and the iPad.

*CI time budget:* about 2 minutes of new tests (4 or 5 browser tests; the logic tests take seconds).

### Slice B: planned criteria
- **AC-M28-10** `[Browser]`. Brooklyn shows the Manhattan skyline and the Sea Link the Mumbai skyline, with open water between the banks and no rock behind the bridge. Sydney looks as it does today.
- **AC-M28-11** `[Browser]`. Brooklyn's towers look like stone, with pointed arches; the Sea Link's looks like pale concrete `(check in play-test)`. They stay where the cables join them.
- **AC-M28-12** `[Browser]`. A backdrop never covers a piece, joint, vehicle or force color, can't be pressed, and changes nothing in the physics.
- **AC-M28-13** `[Logic]`. Slice B adds at most **12,000 bytes** (a target: Sydney's drawing file is 4,644 bytes of source).
- **AC-M28-14** `[Manual]`. You check both against your art.

*CI time budget:* about 1 minute of new tests.

**What the art must fit** (meters; the road is at height 0):

| | Brooklyn | Sea Link |
|---|---|---|
| Gap between the banks | x = 0 to 32 | x = 0 to 28 |
| Towers | x = 7 and 25, top at 8.5 | x = 14, top at 7 |
| Pier tops | none | x = 4 and 24, 3 m below the road |
| Highest cable joint | 8 | 5 |

## What was probed (2026-12-30)

### The test-builds as they were
Files: `docs/ideas/b065-discover-bridges/` (`brooklyn-*`, `sea-link-two-piers-*`). Both carry all three vehicles, but neither is ready to ship.

| Test-build | Car | Truck | Heavy truck | What's wrong |
|---|---|---|---|---|
| Sea Link | 25% | 50% | 79% | Take out **any one** cable or prop and it falls in about half a second or less, with the same card each time ("Road pieces swing where they join") |
| Brooklyn | 15% | 27% | 45% | Many hung-cable joints are off the grid, so you couldn't rebuild them. Take out one hanger: it still crosses, but Force Analysis says the bridge isn't stable |

A correction to the notes: without its stays the Brooklyn test-build falls only under the heavy truck. The car and truck cross (29%, 59%).

### Tuned versions (recommended: decisions 1 and 2)
- **Sea Link:** the same bridge with a 1 m steel truss under the road. It stands in for the real bridge's stiff concrete box. $18,135, 66 pieces.
- **Brooklyn:** the truss is 1.75 m deep, not 1.25; the hangers are steel rods down to the truss; the four beside the towers are gone; every joint is on the 0.25 m grid. $31,194, 98 pieces.

*Probed 2026-12-30:* `npm run probe -- --level-file … --design …` on the tuned files → Brooklyn: static stable, heavy truck wins, 42%. Sea Link: static stable, heavy truck wins, 58%. The other rows come from a throwaway script running the same analysis and simulation.

| Brooklyn (tuned) | Car | Truck | Heavy truck |
|---|---|---|---|
| Whole | 14% | 26% | 42% |
| No stays | 31% | 57% | **92%, crosses** |
| No main cables or hangers | 20% | 34% | 53%, crosses |
| One hanger out (the middle one) | 20% | 34% | 54%, crosses |
| No hangers, main cables left | crosses | crosses | crosses; the stress can't be worked out |
| No truss | falls | falls | falls ("Road pieces swing where they join") |
| No stays and no main cables | falls | falls | falls ("The road was doing too much") |

This matches what its designer said: it would sag but not fall if one system failed. The truss is the exception, because the game's road is hinged at each joint.

| Sea Link (tuned) | Car | Truck | Heavy truck |
|---|---|---|---|
| Whole | 20% | 37% | 58% |
| Every other cable out | 31% | 51% | 86%, crosses |
| No cables | 45% | 74% | **falls** ("A long piece bends when it's squeezed") |
| Cables on one side only | 45% | 74% | falls (same card) |
| One pier's props out | 27% | 45% | 77%, crosses |
| No truss under the road | 25% | 50% | 79%, crosses |
| No steel at all | falls | falls | falls ("Road pieces swing where they join") |

**One piece out, heavy truck** (every piece except road, one at a time):

| | Still crosses | Falls |
|---|---|---|
| Sydney (today) | 16 of 82 | 66 |
| Brooklyn (tuned) | 73 of 82 | 9 |
| Sea Link (tuned) | 51 of 52 | 1 (the shortest cable, on the right) |

### A fault found: "Highest stress Infinity%"
Take out one top piece of Brooklyn's main cable (C22 to the tower) and the heavy truck crosses, then the result says **"Highest stress Infinity%"** (seen in the browser). 13 of Brooklyn's 82 single pieces do this. When the analysis finds no stable answer, the line is blank instead. No single piece does it on Sydney; combinations weren't tried. The cause is in `stressLine` (`src/game/discover.ts`). What Force Analysis shows for the same bridge: not checked.

### Size on screen
A throwaway copy of the game with both bridges added, in the test font (DejaVu Sans), with the About words below:

| Screen | Brooklyn, bank to bank | Sea Link, bank to bank | About panel (Brooklyn / Sea Link) |
|---|---|---|---|
| 1366×768 | 251 to 1294 px | 298 to 1256 px | 336 wide; 415 / 376 tall |
| 1280×720 | 239 to 1208 | 282 to 1173 | the same |
| 1180×820 | 213 to 1120 | 235 to 1114 | the same |
| 1024×768 | 184 to 969 | 204 to 966 | the same |

- Both fit whole at every size, towers included, under the toolbar. Nothing in the panel scrolls.
- The panel covers the right-hand part of the bridge until you close it, as on Sydney (approved).
- The three cards fit in one row at all four sizes.
- The Sea Link's first banks stopped short of the screen's edge at 1366; widened to 12 m, they reach it.
- The Sea Link's piers float in the air today: the game draws the anchor and nothing under it (AC-M28-07).

### How much work the code needs
Small. Opening, saving, Restore, Export, the About panel and the results already work for any bridge in the list; both ran without changing them. Still to do:
- `src/discover/bridges.ts`: two entries and two data files; the "coming soon" list becomes empty.
- `src/ui/discover/chooser.ts`: a picture for each card (all three show Sydney's arch today).
- `src/render/scenery.ts` and `scenery-draw.ts`: the backdrop is wired to Sydney alone; it becomes one per bridge. The drawings go in their own files.
- `src/game/discover.ts`: the stress line.
- Drawing the Sea Link's piers.
- **Tests:** the M26 browser tests look for one card, so they need to pick Sydney's. AC-M26-03 and 04's test needs your yes, as their wording changes.
- **File size:** 595,990 bytes today; 601,360 with both bridges and their words, without pictures or backdrops.

## Draft About words (please check)

> **Brooklyn Bridge**
> **Where:** New York, USA
> **Built:** 1870 to 1883
> **Type:** suspension bridge with stays. Stays are sloping cables from the towers to the road.
> **How it works:** three parts share the load: the main cables with their hangers, the stays, and a stiff steel truss along the road.
> **Why all three:** its designer, John Roebling, said that if one part failed, the bridge would sag but not fall. Take out the stays and see.
> Simplified: far smaller, with far fewer cables and pieces. Here, it does fall without its truss.

> **Bandra-Worli Sea Link**
> **Where:** Mumbai, India
> **Built:** 2000 to 2009
> **Type:** cable-stayed. Cables run straight from a tower to the road.
> **How it works:** the cables on each side of the tower hold up the road and balance each other. Near the ends, the road stands on piers.
> **Why cables:** they let the road cross two 250 m gaps with only one tower between them.
> Simplified: far smaller, with 6 cables instead of 264. The steel under the road stands in for a concrete box.

**Where the facts come from** (both read 2026-12-30):

| Fact | Source |
|---|---|
| Brooklyn: construction started 1870, opened 24 May 1883 | [Wikipedia](https://en.wikipedia.org/wiki/Brooklyn_Bridge). Its fact box says 1869 to 1883; the text says 1870 |
| Brooklyn: main cables, stays and truss are three support systems; Roebling's "sag but not fall" | the same article, citing McCullough's book, pp. 32–33 |
| Sea Link: begun 2000; first four lanes opened 30 June 2009, all eight on 24 March 2010 | [Wikipedia](https://en.wikipedia.org/wiki/Bandra%E2%80%93Worli_Sea_Link) |
| Sea Link: two 250 m spans, one center tower, 264 stays, concrete box road | the same article. They describe the Bandra channel part, the one we copy |
| Sea Link: **why cables were chosen** | **Unverified.** The article gives no reason. Our line says what the cables do, not why they were picked |

The Sea Link article is marked as needing more citations. Its dates and spans weren't checked against a second source (the one tried is blocked here).

## Decisions for you
1. **Sea Link: add a shallow steel truss under the road?**
   - a. Yes. You can take parts out and learn something: without cables, the car and truck cross but the heavy truck doesn't. **Recommended.**
   - b. No, keep it as you saw it. It looks lighter, but any one piece out brings it down at once.
2. **Brooklyn: use the tuned version?**
   - a. Yes. It stands without its stays, or without its main cables, as the real designer said. Its hangers are drawn as steel rods. **Recommended.**
   - b. No, keep the test-build, with thin cable hangers. Parts can't all be rebuilt, and Force Analysis gives up after small changes.
3. **When the highest stress can't be worked out, what should the result say?** (Sydney too.)
   - a. "Highest stress: can't be worked out for this shape". **Recommended.**
   - b. Nothing: only the cost.
4. **Do the bridges wait for the backdrops?**
   - a. No: slice A goes in first, with the game's plain river behind both, and the backdrops follow. **Recommended.**
   - b. Yes: nothing goes in until both backdrops are ready.
5. **How are the backdrops made?**
   - a. Drawn in the game's style from your art, as Sydney was. Small, and sharp at any size. **Recommended.**
   - b. Your pictures used as they are. Closer to the art, but they could use much of the 50,000 or so bytes left; a size can't be promised until there's a file.
6. **Are the About words right?** Yes, or tell me what to change.

## Risks
- The stresses are exact for these shapes. Any later change to a bridge means probing again.
- Not probed: wider drawn towers for Brooklyn (0.5 m today). Joints can't be placed inside a tower, so a wider one may need to be drawing only.
- An exported copy has the Sandbox's plain river behind it, not the backdrop. Sydney's does the same today.

## Appendix: the tuned bridges
In the form of `src/discover/sydney.json`, so the build can use them as they are.

**Brooklyn**
```json
{"level":{"schemaVersion":2,"id":"discover-brooklyn","name":"Brooklyn Bridge","mood":"river-morning","gridSpacing":0.25,"terrain":{"banks":[{"polygon":[{"x":-8,"y":0},{"x":0,"y":0},{"x":0,"y":-10},{"x":-8,"y":-10}]},{"polygon":[{"x":32,"y":0},{"x":40,"y":0},{"x":40,"y":-10},{"x":32,"y":-10}]}]},"anchors":[{"id":"A1","x":0,"y":0,"type":"rock","support":"pin"},{"id":"A2","x":32,"y":0,"type":"rock","support":"roller"},{"id":"W5","x":7,"y":5,"type":"rock","support":"pin"},{"id":"W6","x":7,"y":6,"type":"rock","support":"pin"},{"id":"W7","x":7,"y":7,"type":"rock","support":"pin"},{"id":"W8","x":7,"y":8,"type":"rock","support":"pin"},{"id":"E5","x":25,"y":5,"type":"rock","support":"pin"},{"id":"E6","x":25,"y":6,"type":"rock","support":"pin"},{"id":"E7","x":25,"y":7,"type":"rock","support":"pin"},{"id":"E8","x":25,"y":8,"type":"rock","support":"pin"}],"towers":[{"id":"west","x":7,"width":0.5,"bottomY":-10,"topY":8.5},{"id":"east","x":25,"width":0.5,"bottomY":-10,"topY":8.5}],"buildArea":{"minX":-1,"minY":-4,"maxX":33,"maxY":9},"mirrorAxisX":16,"road":{"start":{"x":0,"y":0},"end":{"x":32,"y":0}},"goal":{"x":33},"materials":["road","wood","steel","cable"],"vehicles":["heavy-truck"],"budget":1000000000,"vehicleChoice":true},"joints":"R2 2 0;R4 4 0;R6 6 0;R8 8 0;R10 10 0;R12 12 0;R14 14 0;R16 16 0;R18 18 0;R20 20 0;R22 22 0;R24 24 0;R26 26 0;R28 28 0;R30 30 0;S2 2 1.75;S4 4 1.75;S6 6 1.75;S8 8 1.75;S10 10 1.75;S12 12 1.75;S14 14 1.75;S16 16 1.75;S18 18 1.75;S20 20 1.75;S22 22 1.75;S24 24 1.75;S26 26 1.75;S28 28 1.75;S30 30 1.75;C2 2 2;C4 4 4;C10 10 4.75;C12 12 3.5;C14 14 2.5;C16 16 2.25;C18 18 2.5;C20 20 3.5;C22 22 4.75;C28 28 4;C30 30 2","members":"A1 R2 r;R2 R4 r;R4 R6 r;R6 R8 r;R8 R10 r;R10 R12 r;R12 R14 r;R14 R16 r;R16 R18 r;R18 R20 r;R20 R22 r;R22 R24 r;R24 R26 r;R26 R28 r;R28 R30 r;R30 A2 r;R2 S2 t;R4 S4 t;R6 S6 t;R8 S8 t;R10 S10 t;R12 S12 t;R14 S14 t;R16 S16 t;R18 S18 t;R20 S20 t;R22 S22 t;R24 S24 t;R26 S26 t;R28 S28 t;R30 S30 t;S2 S4 t;S2 R4 t;S4 S6 t;S4 R6 t;S6 S8 t;S6 R8 t;S8 S10 t;S8 R10 t;S10 S12 t;S10 R12 t;S12 S14 t;S12 R14 t;S14 S16 t;S14 R16 t;S16 S18 t;R16 S18 t;S18 S20 t;R18 S20 t;S20 S22 t;R20 S22 t;S22 S24 t;R22 S24 t;S24 S26 t;R24 S26 t;S26 S28 t;R26 S28 t;S28 S30 t;R28 S30 t;A1 S2 t;S30 A2 t;A1 C2 a;C2 C4 a;C10 C12 a;C12 C14 a;C14 C16 a;C16 C18 a;C18 C20 a;C20 C22 a;C28 C30 a;C30 A2 a;C2 S2 t;C4 S4 t;C10 S10 t;C12 S12 t;C14 S14 t;C16 S16 t;C18 S18 t;C20 S20 t;C22 S22 t;C28 S28 t;C30 S30 t;W5 R4 a;W5 R10 a;W6 R2 a;W6 R12 a;W7 A1 a;W7 R14 a;E5 R22 a;E5 R28 a;E6 R20 a;E6 R30 a;E7 R18 a;E7 A2 a;C4 W8 a;W8 C10 a;C22 E8 a;E8 C28 a"}
```

**Sea Link**
```json
{"level":{"schemaVersion":2,"id":"discover-sea-link","name":"Bandra-Worli Sea Link","mood":"river-morning","gridSpacing":0.5,"terrain":{"banks":[{"polygon":[{"x":-12,"y":0},{"x":0,"y":0},{"x":0,"y":-10},{"x":-12,"y":-10}]},{"polygon":[{"x":28,"y":0},{"x":40,"y":0},{"x":40,"y":-10},{"x":28,"y":-10}]}]},"anchors":[{"id":"A1","x":0,"y":0,"type":"rock","support":"pin"},{"id":"A2","x":28,"y":0,"type":"rock","support":"pin"},{"id":"P","x":14,"y":0,"type":"rock","support":"pin"},{"id":"Q","x":4,"y":-3,"type":"rock","support":"pin"},{"id":"R","x":24,"y":-3,"type":"rock","support":"pin"},{"id":"T3","x":14,"y":3,"type":"rock","support":"pin"},{"id":"T4","x":14,"y":4,"type":"rock","support":"pin"},{"id":"T5","x":14,"y":5,"type":"rock","support":"pin"}],"buildArea":{"minX":-1,"minY":-4,"maxX":29,"maxY":8},"mirrorAxisX":14,"road":{"start":{"x":0,"y":0},"end":{"x":28,"y":0}},"goal":{"x":29},"materials":["road","wood","steel","cable"],"vehicles":["heavy-truck"],"budget":1000000000,"towers":[{"id":"PY","x":14,"width":1,"bottomY":-10,"topY":7}],"vehicleChoice":true},"joints":"R2 2 0;R4 4 0;R6 6 0;R8 8 0;R10 10 0;R12 12 0;R16 16 0;R18 18 0;R20 20 0;R22 22 0;R24 24 0;R26 26 0;B1 1 -1;B3 3 -1;B5 5 -1;B7 7 -1;B9 9 -1;B11 11 -1;B13 13 -1;B15 15 -1;B17 17 -1;B19 19 -1;B21 21 -1;B23 23 -1;B25 25 -1;B27 27 -1","members":"A1 R2 r;R2 R4 r;R4 R6 r;R6 R8 r;R8 R10 r;R10 R12 r;R12 P r;P R16 r;R16 R18 r;R18 R20 r;R20 R22 r;R22 R24 r;R24 R26 r;R26 A2 r;T5 R8 a;T5 R20 a;T4 R10 a;T4 R18 a;T3 R12 a;T3 R16 a;Q R2 t;Q R4 t;Q R6 t;R R22 t;R R24 t;R R26 t;A1 B1 t;B1 R2 t;R2 B3 t;B3 R4 t;B1 B3 t;R4 B5 t;B5 R6 t;B3 B5 t;R6 B7 t;B7 R8 t;B5 B7 t;R8 B9 t;B9 R10 t;B7 B9 t;R10 B11 t;B11 R12 t;B9 B11 t;R12 B13 t;B13 P t;B11 B13 t;P B15 t;B15 R16 t;R16 B17 t;B17 R18 t;B15 B17 t;R18 B19 t;B19 R20 t;B17 B19 t;R20 B21 t;B21 R22 t;B19 B21 t;R22 B23 t;B23 R24 t;B21 B23 t;R24 B25 t;B25 R26 t;B23 B25 t;R26 B27 t;B27 A2 t;B25 B27 t"}
```
