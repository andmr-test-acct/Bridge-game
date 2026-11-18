# Bridge-game

A 2D bridge-building puzzle game that runs in the browser. You build bridges across rock cliffs, soft soil, rivers and canyons using wood, steel and cables. A test vehicle then drives across under real structural physics. The game also explains *why* a bridge stands or fails.

**Status:** Milestone 2 is done. The project skeleton is in place, with a scene you can pan and zoom. Building bridges arrives in milestone 3. See [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) for the full plan.

## Playing

| Option | How |
|---|---|
| Single file (no install) | Download the `bridge-game` artifact from the latest **CI** run in the Actions tab, or build it with `npm run build:single`. Then double-click `bridge-game.html` |
| Local development | Install Node.js 22 or newer, then run `npm install` and `npm run dev`. Open the address it prints |
| GitHub Pages | Make the repository public, then go to Settings → Pages and set the source to **GitHub Actions**. Each push to `main` then publishes the game |

**Controls:**
- **Pan:** drag with the right or middle mouse button, or hold **Space** and drag with the left button.
- **Zoom:** use the mouse wheel. The view zooms around the cursor.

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
