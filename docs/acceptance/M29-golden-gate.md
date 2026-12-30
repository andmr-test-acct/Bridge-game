# M29: The Golden Gate in Discover, and the Akashi Kaikyo Bridge for Suspension

**Status:** **Draft outline (not approved).** Pass 1, 2026-12-30: scope, planned criteria, probes and decisions. No full criteria yet. Backlog card B-090. Builds on M28 (pull request #183).

**Goal:** Discover gets a fourth bridge, the Golden Gate, in front of its own bay. The Suspension level's real bridge becomes the Akashi Kaikyo Bridge in Japan, so the two don't repeat each other.

**A picture of the rough version:** `docs/ideas/b090-golden-gate/preview-1024.png` (1024 × 768, About closed, plain gray towers).

## Draft outline (not approved)

### Scope
**Slice A, the Akashi card** (small; can merge alone)
- In: the Suspension level's real-bridge card (name, place, year, span, why, about, more, link, drawing). It shows in the card after a pass, the level's tile and the Bridge book.
- Out: the level itself. Towers, channel, budget, stars and hints don't change.

**Slice B, the Golden Gate in Discover**
- In: the bridge, its About words, card, backdrop, towers and fort. Four cards in one row.
- Out: new physics, trains, wind, other bridges (Leonel Viera and the rest stay in B-090).

### Settled already (the user, or carried over from M28)
- Equal side spans, one tower near shore and one out in the water, and the fort arch under the San Francisco end. A different length and design from the Suspension level.
- The backdrop is `golden-gate.svg` (see "The backdrop"), used byte for byte as M28 used its drawings.
- Every vehicle choice except the train, as on the other three bridges.
- Changes kept under `bridge-game.discover.golden-gate`; level id `discover-golden-gate`; Export, Restore, the stress line and the lock work as they do now.

### Planned criteria
| ID | Kind | What it will say |
|---|---|---|
| **Slice A** | | |
| AC-M29-01 | Logic | The Suspension level's card is the Akashi Kaikyo Bridge, with the approved words. Nothing else in the level file changes *(revises AC-M18-41)* |
| AC-M29-02 | Logic + Browser | Its drawing is new, follows the card rules (AC-M18-46, 47) and shows on the tile, the card and the book |
| AC-M29-03 | Logic | Old saves: Suspension passed before M29 keeps its stars, and its book page shows Akashi |
| AC-M29-04 | Manual | You check the card and its drawing |
| **Slice B** | | |
| AC-M29-05 | Browser | Four cards in one row, Golden Gate last, each opening by mouse, touch and keyboard *(revises AC-M28-01, AC-M26-03)* |
| AC-M29-06 | Logic | The bridge is legal and carries all five vehicle choices, at the probed cost and stresses |
| AC-M29-07 | Logic | Taking parts out gives the probed results |
| AC-M29-08 | Browser | It opens already built, with the approved About words, and fits at the four sizes. With About closed, both towers and the fort arch are on screen |
| AC-M29-09 | Logic | It keeps its own changes; the other three and older saves aren't touched. Export works |
| AC-M29-10 | Logic + Browser | The backdrop is the supplied file, lined up with the bridge, with no gaps at the widest zoom |
| AC-M29-11 | Browser | Towers, pylon and fort look right and stay scenery: they cover no piece and can't be pressed. The left tower stands by the shore, the right one in the water |
| AC-M29-12 | Logic | Size: within 650,000 bytes, with its own growth limit until it merges |
| AC-M29-13 | Manual | You play it on the laptop and the iPad |

*CI time budget:* slice A about half a minute (1 browser test); slice B about 2.5 minutes (5 or 6 browser tests, and about 30 seconds of logic tests). Neither pushes a job past 20 minutes.

### The candidate bridge (A, 40 m)
- Road 40 m: side span 6, main span 22, side span 6, then the fort arch 6. Towers at x = 6 and 28, tops at 9.5 m. The cables end at a pylon at x = 34. The real side and main spans are 343 m and 1,280 m (1 to 3.7; the side span is **unverified**); ours are 1 to 3.7.
- A steel truss 1.5 m deep **under** the road, with posts, so the road pieces are 1 m long. The Suspension level's truss is above its road, and its gap is 32 m.
- 143 pieces: 14 hangers, two side cables and a middle cable.
- Files: `docs/ideas/b090-golden-gate/a-level.json` and `a-design.json`.
- **Without the posts it fails.** 2 m road pieces bend when squeezed: the heavy truck falls at 136% (1 m truss) or 105% (1.5 m truss).

### What was probed (2026-12-30)
*Probed 2026-12-30:* `npm run probe -- --level-file docs/ideas/b090-golden-gate/a-level.json --design docs/ideas/b090-golden-gate/a-design.json` → $33,283; stable; heavy truck wins in 15.83 s; highest 55% (road, squeezed). The same with `b-…` → $35,283; wins in 16.5 s; 62%.
The rest: `npx tsx docs/ideas/b090-golden-gate/variants.ts a` (or `b`), with the same analysis and simulation.

| Whole bridge | Length | Pieces | Cost | Car | Truck | Heavy truck | Monster truck | Two trucks |
|---|---|---|---|---|---|---|---|---|
| **A: 6 + 22 + 6, arch 6** | 40 m | 143 | $33,283 | 23% | 36% | 55% | 63% | 42% |
| B: 6 + 24 + 6, arch 6 | 42 m | 151 | $35,283 | 26% | 39% | 62% | 69% | 47% |

| A, with parts out | Pieces left | Car | Truck | Heavy truck |
|---|---|---|---|---|
| Middle cable and its hangers | 122 | **crosses, 74%** | **falls, 103%** | falls, 145% ("The road was doing too much") |
| Both side cables and their hangers | 133 | 23% | 36% | 55%, crosses: no change |
| One middle hanger (C18) | 142 | falls | falls | falls ("A cable can pull, but not push") |
| All hangers | 129 | falls | falls | falls ("Squares fold, triangles don't") |
| Truss | 78 | falls | falls | falls ("Road pieces swing where they join") |
| Fort arch | 133 | falls | falls | falls ("Road pieces swing where they join") |

- **The lesson that works:** take out the middle cable and a car still crosses, but a truck falls.
- **Side cables do nothing here,** because the game's towers stand firm on their own. In a real one they hold the towers back. The words must not suggest taking them out.
- **One missing hanger brings it down,** even under a car, though the bridge with no middle cable at all carries a car. The likely reason is that the cable jerks straight and loses its shape (not proved). Deeper trusses and other cable shapes didn't fix it for the heavy truck (`tune.ts`). It's a harsh result, so the words don't invite it.
- Two side hangers are slack under the heavy truck, and Force Analysis will show that. Pass 2 can try to tidy it.

### The backdrop
- `docs/design/b065/golden-gate.svg`, 4,190 bytes, on `origin/codex/b065-backdrops` (3dfae28a). **Copy only this file and its PNG:** that branch's `sea-link.svg` is not the one you chose.
- **Same scale as M28:** 50 units are 1 m; the road is at y = 700; the water starts at y = 880 (3.6 m below the road). Drawn area to use: x −900 to 3300, y −800 to 1300. Colors past the edges: sky `#4078aa`, deep water `#34366a`.
- **It fits a 40 m gap** (x = 400 to 2400), with Marin's hills on the left and San Francisco on the right. So the fort arch is on the right.
- **As drawn, two things clash:** each tower's foot meets a sailboat, and the right tower stands over the tall rounded skyscraper. **Drawn 2 m further right,** all three are clear (checked in the rough version at 1024 × 768).
- **It has no towers and no fort.** Brooklyn had a separate tower drawing; this doesn't.

### Size
- *Measured 2026-12-30, a rough version (thrown away):* 614,539 → **622,648 bytes, +8,109** (bridge 3,239, drawing 4,190, words and wiring the rest).
- Still to come, **estimates:** towers, fort and pylon about 2,000; card picture about 300. **M29 would end near 625,000, leaving about 25,000.** The Akashi swap is about the same size as today's card.
- So M29 fits without settling B-079. At about 10,000 a bridge, only about two more would.

### Screens
*Measured 2026-12-30 (DejaVu Sans), rough version, at 1366×768, 1280×720, 1180×820 and 1024×768:*
- **Four cards fit in one row,** nothing cut off (237 px wide each at 1024). Needs a fourth column in the style sheet.
- The About panel with the draft words is 336 × 415 px, no scrolling. At 1024 it covers the right tower and the fort arch until you close it.

### What the Akashi swap touches
- `src/levels/world/suspension.json`: only the `card` block.
- **Saves are safe.** They keep the level's id and stars, never the card's text. A player who has passed Suspension just sees the new bridge on the tile and in the book.
- **Tests to change, with your yes:** `m18d2-suspension-level.test.ts` (names the Golden Gate), and the Suspension fingerprint in `tests/acceptance/s08/baseline.json` (AC-S8-02 fixes each level's whole file, card included; the sandbox coordinator should agree).

**Slice B's tests to change:** the counts of three cards and the list of bridges in `tests/acceptance/m26/discover.spec.ts`, `tests/acceptance/m28/bridges.spec.ts` and `bridges.test.ts`.

### Draft words (for approval)

> **Golden Gate Bridge**
> **Where:** San Francisco, USA
> **Built:** 1933 to 1937
> **Type:** suspension bridge. The road hangs from long cables draped over two tall towers.
> **How it works:** the hangers pass the load up to the main cables. A steel truss under the road spreads each vehicle over several hangers.
> **Why the arch:** an old fort stands at the San Francisco end. The arch carries the road over it, so the fort could stay.
> Simplified: far smaller, with 14 hangers instead of 250 pairs. Take out the middle cable: here, a car still crosses, but a truck falls.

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

### Decisions for you
1. **Two slices?** (a) **Recommended:** Akashi first, on its own; then the Golden Gate. (b) Both together. With (a), the Golden Gate is out of the game, apart from a mention on the Akashi card, until slice B merges.
2. **Which bridge?** (a) **Recommended:** A, 40 m. It fits the drawing and has the real proportions. (b) B, 42 m, a longer middle.
3. **Move the drawing 2 m right,** so the towers miss the boats and the skyscraper? (a) **Recommended:** yes. (b) Leave it as drawn.
4. **The towers and the fort,** which the drawing doesn't have: (a) **Recommended:** one more small drawing in the same style, as Brooklyn had: orange towers, the pylon and the fort under the arch, from whoever drew the backdrop. (b) The game's plain columns, painted orange, and no fort. (c) Plain gray columns, no fort.
5. **The Akashi card's drawing:** (a) **Recommended:** ordered with number 4. (b) The build draws it and you approve it, as for the other cards. (c) You supply it.
6. **The Golden Gate's Discover card picture:** (a) **Recommended:** reuse the approved Golden Gate drawing that Akashi replaces. (b) A new small one.
7. **The words above:** approve or change them, both bridges.
8. **A Sandbox copy** shows no city, and nothing under the pylon's anchors, like the Sea Link's piers. (a) **Recommended:** leave it and add it to B-093. (b) Fix it here.

### Risks
- **iPad speed:** 143 pieces, against Brooklyn's 98. Not tried on a real iPad.
- The bridge's numbers are exact for this shape. Any change means probing again.
- M29 depends on M28's code, so slice B waits for pull request #183. Slice A doesn't.
