# Codex prompt: phase 1 size prototype (throwaway)

Paste everything below the line into Codex.

---

You're building a **throwaway prototype** of phase 1 of the Sandbox disasters for the bridge game (`andmr-test-acct/Bridge-game`). Its only purpose is **to measure how many bytes phase 1 adds to the single-file build.** The main team's one size raise (before their toolbar) waits on this number, so an honest number matters more than polish. **This branch never merges.**

## Setup
- Branch `codex/sb-prototype` from the latest `origin/main`. Push it there and open **no PR**.
- Read first, narrowly:
  - `CLAUDE.md`;
  - `docs/architecture/2026-12-sandbox-disasters.md` (the agreed architecture, including the section "Added after the main lane's review");
  - `docs/design/sandbox-disasters/round-2/README.md` (the agreed design and the user's answers);
  - `docs/design/sandbox-disasters/round-2/screens.md` §1 to §5;
  - `docs/sandbox/decisions.md` (the rows dated 2026-12-25).
- All of these are on branch `claude/modest-babbage-mbzc29`: `git fetch origin claude/modest-babbage-mbzc29`, then use `git show FETCH_HEAD:<path>`.
- Reference only: `docs/design/sandbox-disasters/round-2/trial-7.patch` was a quick earthquake trial on old code (70a29df). Use it for ideas, such as how the shake was applied. **Don't apply it**: `main` has changed a lot since.
- The starter bridge is `docs/design/sandbox-disasters/round-2/starter-bridge.json`.

## Build, at the size the real thing would be
Write it the way you'd write the real build: real code, the agreed module boundaries, and the game's usual wording style. **No padding, and no skimping** (no stubs that skip a feature just to save bytes). If you leave something out, list it with your estimate of its bytes.

1. **The engine** (`src/physics/events/`, types in `src/core/event-plan.ts`):
   - a new simulation option `events?: SimEvents`, kept separate from `modifiers`;
   - deterministic from a seed;
   - "no events" runs exactly today's code path;
   - **a failure cause of its own for an event** (today `FailureInfo.loadCase` is only 'self-weight' or 'vehicle'; see the architecture note).
2. **The earthquake:** Strong, Severe and Extreme, shaking the supports.
3. **Destroy it** (`src/ui/sandbox/`, `src/sandbox/`):
   - the bottom dock with the strength choice and Shake it;
   - Traffic on and off, with the line "A quake does much less to an empty road";
   - Edit and Put it back;
   - the status line, and the first break outlined and named;
   - the replay with its break label (Skip button, no tap-anywhere-to-skip);
   - the end cards (the bridge fell, the road is cut, held), with the closest-call replay for held;
   - **paper-only confetti when a bridge survives Extreme** (see below);
   - the car waits at the left until the first press on the starter.
4. **Wording** in `src/learning/event-words.ts`.
5. **The two-door landing:** Destroy it and Build it, with Your bridges below (Open, Rename, Delete), Carry on at the top right naming the bridge and activity, and the starter bridge as a row.
6. **The starter bridge,** built in.
7. **The campaign route:** a "Try it in the sandbox" button on the victory screen.
   - It shows on every pass once level 2 is passed, never after a fall or over budget.
   - It opens a temporary copy; Back returns to the same result.
   - It asks before you leave an edited copy, and Save a copy puts it in Your bridges.
8. **The Force Analysis label** "disaster moment" beside "From your test" and "Estimate", and the words saying an estimate leaves disasters out.

**The confetti:** reuse `src/render/celebration.ts` by adding a `'paper'` kind to `rain()`, with plain paper in `CONFETTI_COLOURS` only. `'badge'` and every material must give exactly the same pieces as today. Call `mountCelebration` from sandbox files, not through `intro-panel.ts`.

## Rules
- Touch only what phase 1 needs. Don't change existing behaviour outside it.
- **Never commit `node_modules`** (it's a symlink in some checkouts; check `git status` before every commit).
- Don't write acceptance tests: criteria come after this measurement. Run `npm test` (unit and integration) once at the end and report the result, but don't spend long fixing failures in a throwaway.
- Save and push as you go.

## Measure and report
1. `npm run build:single`, then the size of `dist-single/bridge-game.html` in bytes. Do the same on the `origin/main` commit you branched from. Report both and the difference.
2. Split the difference by piece, in the same rows as the table in `round-2/screens.md` §9 (engine and earthquake, Destroy it controls, end cards and replay, held ending and confetti, landing, starter, campaign route, words). A rough method is fine, such as building with a piece removed, or measuring minified module sizes. Say which method you used.
3. Optional, if quick: does the starter fall at Severe and stand at Strong, with traffic, pressed at the start? One line.
4. Write the report to `docs/sandbox/prototype-size.md` on your branch (about 40 lines): the numbers, the split, what you left out with estimates, and anything that surprised you. Then tell the user it's done, with the branch and commit.
