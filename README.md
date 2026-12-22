# Bridge-game

A 2D bridge-building puzzle game that runs in the browser. You build bridges across rock cliffs, soft soil, rivers and canyons using wood, steel, cables and stone. A test vehicle then drives across under real structural physics. The game also explains *why* a bridge stands or fails.

**Sandbox:** the starting level has a 12 m gap with an anchor at road level and another 2 m down each cliff face. A road segment braced up from the lower anchor makes a stable triangle straight away. The right bank's road-level anchor is a **roller** (drawn on little wheels): it holds the bridge up but lets it slide sideways, like a real bridge bearing, so the deck carries tension. Every material is available, with a $10,000 budget.

**Status (December 2026):** playable, and still being built. There are ten levels with stars, and two of a second set based on real bridges (it opens once you have a star on eight of the ten). There's also a sandbox, hints, replays, saved progress, and explanations of why a bridge failed. It works with a mouse or by touch. See [docs/acceptance/README.md](docs/acceptance/README.md) for what's done, and [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) for the full plan.

**Copyright:** © 2026. All rights reserved. This is a personal project: you're welcome to look, but please ask before reusing anything.

## Playing

| Option | How |
|---|---|
| Single file (no install) | Download the `bridge-game` artifact from the latest **CI** run in the Actions tab, or build it with `npm run build:single`. Then double-click `bridge-game.html` |
| Local development | Install Node.js 22 or newer, then run `npm install` and `npm run dev`. Open the address it prints |
| GitHub Pages | Not switched on. To publish the game, go to Settings → Pages and set the source to **GitHub Actions**; each push to `main` then publishes it |

**Playing:** choose **Play** for the levels (each unlocks the next once you pass it with at least one star) or **Sandbox** to build freely with every material. Pass a level by getting every vehicle across within the budget; cheaper bridges earn more stars. On river levels, tap the dashed pier outline to buy a pier (tap again to sell it). After each test, a result panel shows the stars or what went wrong; any way out of it returns you to building, exactly as you were. Your stars and designs are saved in the browser.

**Controls:**
- **Pan:** drag with the right or middle mouse button, hold **Space** and drag, swipe sideways with two fingers on a trackpad, or use the **arrow keys**. On a touch screen, drag with two fingers.
- **Zoom:** use the mouse wheel, pinch on a trackpad, or press **+** / **−**. The view zooms around the cursor. On a touch screen, pinch.
- **Build tool (B):** click a start point, then an end point, to place a member, or press and drag from start to end. Points snap to the grid, to a nearby joint, or onto the middle of an existing member (which is split there). Whatever the end will connect to is highlighted. **Esc** or the **Cancel** button stops a placement; so does tapping the start point again.
- **Touch (iPad):** everything works with a finger. Snapping reaches further, buttons are finger-sized, the length tooltip sits above-left of your finger, and tapping a member (with the Select tool) shows its force when Force Analysis is open. A second finger always means pan and zoom, and cancels whatever the first finger was doing.
- **Select tool (V):** click a member or joint to select it, and drag joints to move them. Press **Delete**/**Backspace** (the "delete" key on a Mac) to remove the selection. With a member selected, clicking a material changes it.
- **Erase (E):** click or tap a piece to remove it, one at a time; a bought pier is sold with the members on it. To remove a joint and its members, press and hold it for half a second. **Esc**, **E** or the button again goes back to the tool you had.
- **Lay road:** lays Road across the gap in 2 m pieces, as one undo step. It's off once any road is on the bridge, and on the stone bridges.
- **Mirror (M):** each member you place is also placed reflected across the centre line.
- **Grid (G):** cycles the grid size through 1 m, 0.5 m and 0.25 m. Levels open on 0.5 m (the stone bridges on 0.25 m).
- **Undo:** Ctrl/⌘+Z. **Redo:** Ctrl+Y or Ctrl/⌘+Shift+Z.
- **Force Analysis (F):** colours each member by its force: blue for tension, red for compression, grey dashes for a slack cable. The darker the colour, the closer the member is to its limit.
  - Hover over a member to see its force, its capacity and the percentage used.
  - It opens on the worst case. Choose a load case: self-weight, the vehicle at a position you set with the slider (the vehicle is drawn on the bridge), or the worst case across every position (the vehicle is drawn where the highest load occurs). A line under the controls explains what's being modelled.
  - Colours are scaled to the most heavily used member; the legend says what the darkest shade means.
  - With the Select tool, click a joint to see its free body diagram: every force acting on it, drawn to scale with labelled arrowheads, adding up to zero. The panel says in words whether each member pulls or pushes the joint, and breaks the applied load into the joint's share of self-weight and each vehicle wheel pressing on it. The joint, its members and their other ends are labelled on the bridge, and hovering a row highlights that member (hovering a member highlights its row).
  - You can keep building while the view is open, and it updates as you go.
- **Test (T):** drives the level's vehicles across a simulation of your bridge. Members turn green, yellow or red as they approach their limit (below 60%, 60–90%, above 90%). Members that break snap, and soil anchors can pull out. The Test bar shows the time and the outcome.
  - **Pause / Play (P)**, **Slow-mo (S)** at a quarter speed, and **Reset (Esc)**, which goes back to building with your design exactly as it was.
  - **Speed** (next to Test) picks whether a test starts at normal speed or in slow motion.
  - **Vehicle** (sandbox only) picks what crosses: a car, a truck, a heavy truck or two trucks. Force Analysis uses the same vehicle.
  - The clock stops at the result. The scene plays on for a second or two, then stops until you press Reset.
  - A vehicle that leaves the road keeps its shape. If it's still mostly on the bank it hangs off the edge; otherwise it falls into the gap.
  - Building is locked while a test runs.

## Development

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `build:single` / `build:test` | Build the site (`dist/`), the single file (`dist-single/`) or the site with the test hook (`dist-test/`) |
| `npm run lint` / `npm run typecheck` | Check code style and types |
| `npm test` | Run unit and integration tests |
| `npm run test:acceptance` | Run acceptance tests, filtered by `tests/milestones.json` |
| `npm run test:all` | Run everything, as CI does |

The development process is test-driven. See [docs/TESTING.md](docs/TESTING.md), and [docs/acceptance/](docs/acceptance/README.md) for the criteria for each milestone.
