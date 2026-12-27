# Monster redraw build prompt (Codex)

Paste into the Codex chat that drew the pictures.

You're now **building** the monster redraw you drew. The user has chosen **Rumble A** and **Rift B2** (the smaller knee), at the size in your pictures. Repository: `andmr-test-acct/Bridge-game`.

Claude, the sandbox coordinator, reviews your work, opens the PR and merges with the user's yes.

**Branch:** `git fetch origin main claude/modest-babbage-mbzc29 codex/monster-redraw-pictures`, create `codex/monster-redraw-build` from the latest `origin/main`, and push only there. No PR.

## The reference
On `codex/monster-redraw-pictures` (`7e3f6ed`), in `docs/design/sandbox-disasters/monster/redraw/`:
- Rumble: column A of `rumble-round-two.jpg`.
- Rift: `rift-b2-knee.jpg`.

Your trial drawing code was restored before you committed, so draw it again to match these. The user approved these pictures: don't redesign them.

## Apply the approved criteria change first
`git show origin/claude/modest-babbage-mbzc29:docs/sandbox/monster-size-revision.patch | git apply`
It revises the look and scale lines of `docs/acceptance/S5-monster.md`. Commit it as it is. Change no other criteria and no acceptance test.

## What to build
1. `src/render/monster.ts`: both bodies, heads and striking arms. About 6 m (Rumble) and 6.2 m with the crest (Rift) above the road; fists about 2.4 m and 2.8 m across. The same world scale on every bridge.
2. Both faces for the end cards, and Rumble's for the chooser, matching the new heads.
3. The longer rise and sink travel from your trial (about 11.5 m), so that it comes from below the road and sinks out of sight.
4. **Unchanged:** `monsterPose` and all timings, the physics and the 1 m hit, `MONSTER_COLOURS`, the ink, mirroring, the layering (body behind the bridge, striking arm in front, ring and first-break outline on top), replay and Reduce Motion. Rumble has no brow.
5. The fist meets the road at the ring on each thump.
6. Don't change shared files (`src/render/design-renderer.ts`, the toolbar, app, screens, game, input, styles). If you can't do it without them, stop and report.
7. Your own tests (`tests/integration/monster-draw.test.ts`) may gain cases. Don't weaken one: if an existing test fails, report it.

## Size
Measure `npm run build:single` before and after. The overall limit is 550,000 bytes. Report the added bytes. Don't cut agreed detail or squeeze other code to save space.

## Checks before you report
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage` (lines at least 80%), `npm run trace`.
- `CI=true npm run -s test:acceptance -- --only S5`, then `--only S11` if it has reached `main`.

If a command won't run in your setup, say so plainly and the coordinator will run it.

## Pictures for the user
At most 12 compressed JPGs from the built game, in `redraw/build/`:
- both monsters raised on Railway truss (a long bridge);
- both aimed near each bank of the starter (check Rift's tail and both monsters' legs against the banks);
- one rising frame and one sinking frame;
- the chooser button and both end cards.

Say honestly where one looks wrong: the pictures you chose from covered only the starter, one aim and two poses.

## Report
Update `docs/sandbox/STATUS.md` (starting and final SHA, size, each check with passed, failed and skipped, anything to look at), merge the latest `origin/main` before your last push, and give the user the final pushed SHA.

Plain English, British spelling, "you" for the player. Never describe the solutions of levels 9 and 10: the repository is public.
