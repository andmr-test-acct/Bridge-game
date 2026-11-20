# Bridge-game

A 2D bridge-building puzzle game that runs in the browser. You build bridges across rock cliffs, soft soil, rivers and canyons using wood, steel and cables. A test vehicle then drives across under real structural physics. The game also explains *why* a bridge stands or fails.

**Status:** Milestone 3 is built: you can design bridges in a sandbox level. Testing them under load arrives with the physics in milestones 4 and 5. See [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) for the full plan.

## Playing

| Option | How |
|---|---|
| Single file (no install) | Download the `bridge-game` artifact from the latest **CI** run in the Actions tab, or build it with `npm run build:single`. Then double-click `bridge-game.html` |
| Local development | Install Node.js 22 or newer, then run `npm install` and `npm run dev`. Open the address it prints |
| GitHub Pages | Make the repository public, then go to Settings → Pages and set the source to **GitHub Actions**. Each push to `main` then publishes the game |

**Controls:**
- **Pan:** drag with the right or middle mouse button, or hold **Space** and drag with the left button.
- **Zoom:** use the mouse wheel or pinch. The view zooms around the cursor.
- **Build tool (B):** click a start point, then an end point, to place a member. Points snap to the grid or to a nearby joint. **Esc** cancels.
- **Select tool (V):** click a member or joint to select it, and drag joints to move them. To remove the selection, use the toolbar's **Delete** button or press **Delete**/**Backspace** (the "delete" key on a Mac). With a member selected, clicking a material changes it.
- **Mirror (M):** each member you place is also placed reflected across the centre line.
- **Grid (G):** cycles the grid size through 1 m, 0.5 m and 0.25 m.
- **Undo:** Ctrl/⌘+Z. **Redo:** Ctrl+Y or Ctrl/⌘+Shift+Z.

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
