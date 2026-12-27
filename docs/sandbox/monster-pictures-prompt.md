# Monster redraw: pictures only (Codex)

Paste into a new Codex session, separate from the S9 build.

The user play-tested the monsters and said: "the visuals for the monsters are very bad and need to be redone. The action itself is good. But the monsters as built don't do justice to the mockups." Your job is to **propose a better drawing and show it in pictures**. Nothing you draw goes into the game yet. The game is a 2D bridge-building browser game, in repository `andmr-test-acct/Bridge-game`.

**Branch:** `git fetch origin main codex/monster-look-handoff`, create `codex/monster-redraw-pictures` from the latest `origin/main`, and push only there. No PR.

## Look at first
- The mock-ups the user shortlisted: `docs/design/sandbox-disasters/monster/shortlist/` on `codex/monster-look-handoff` (`rumble.jpg`, `rift-3-1.jpg`, and the README). **These are the target.**
- What's built: `src/render/monster.ts`. Screenshot it in the game (Sandbox → Destroy it → the disaster button → Monster; Strong or Severe shows Rumble, Extreme shows Rift).
- `docs/acceptance/S5-monster.md`, AC-S5-09 to 11: the pose, the colours and the size.

## Where the coordinator sees the gap
At 1180 × 820, on the starter:
- the body narrows to a thin stalk; the mock-ups have a broad, heavy body down into the water;
- the monster, and above all its head, are much smaller than in the mock-ups;
- the arms read as tubes and the fist is small;
- the face is partly behind the truss and the car; the mock-ups keep it clear above the deck, with the body to one side of the fist.

## What must stay
- The action: `monsterPose`, the three thumps and their times, where the fist lands, and everything in the physics.
- Drawn in canvas code (no image files), with the ink outlines of the rest of the game.
- Monster colours must stay clearly different from the stress colours (AC-S5-10's ΔE rule).
- Reduce Motion, the replay, the chooser icon and the end-card face.

You may **propose** changing the size (about 4 m above the road today) or the colours, if the mock-ups need it. Say exactly what and why: those are approved criteria, and only the user can change them.

## Pictures to deliver
In `docs/design/sandbox-disasters/monster/redraw/`, **drawn by canvas code in the real game**, not painted or generated images:
- Rumble and Rift, each: rising, fist raised, on the thump;
- the fist at a spot left of the middle and right of the middle;
- on the starter, and on one long bridge (Railway truss);
- at 1024 × 768 (iPad) and 1280 × 720 (laptop), with the car on the bridge in at least one;
- the chooser icon and the end-card face;
- one sheet per monster with the mock-up, today's drawing and your drawing side by side.

A throwaway change to `monster.ts` on your branch is fine for making them.

## Report
In `docs/design/sandbox-disasters/monster/redraw/README.md`, short:
- what changed and why;
- anything that doesn't yet match the mock-ups;
- the single file's size with your drawing and without (`npm run build:single`, same Node). `main` is at 529,480 bytes, 1,520 under 531,000, so report the figure even if it's over: don't cut detail to fit;
- any change to criteria or tests your drawing would need (don't make them).

Then give the user the pushed SHA. Plain English, British spelling.
