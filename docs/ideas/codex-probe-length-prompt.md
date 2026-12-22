# Codex prompt: make `probe` flag members that are too long

Written 2026-12-22. A small first task to try Codex on. `AGENTS.md` must be on `main` first. Paste everything below the line.

---

Read `AGENTS.md` first. Work on a new branch, `codex/probe-member-length`, from the latest `main`.

**The problem.** Each material has a longest allowed member (`maxLength` in `src/core/materials.ts`). The game's editor enforces it, but `npm run probe` doesn't check it. So `probe` can report a win for a bridge a player can't build. This has already caused one wrong cost finding.

**Reproduce it.** Take the `reference` design in `src/levels/l01.json`, set `y` to 2 for joints T1 to T4, and save it as a temporary file outside the repository. Then run:

`npm run probe -- first-crossing --design <file> --margin`

Today it prints "Cost $1,994 of budget $2,750", "win (reached_goal)" and "Margin: passes, robust". But eight wood members (M5 to M12) are 2.24 m long, and the limit for wood is 2 m.

**What to build**
1. A small function in `tools/lib/` that takes a level and a design and returns each over-length member: its ID, material, length and limit. Reuse `positionsOf` and `memberLength` from `src/core/design.ts`. Count pier slots as well as anchors as fixed points. Allow the same 1e-9 tolerance as the editor, so a member exactly at the limit is fine.
2. In `probe`'s text output, when there are any, a clear warning straight after the cost line. It says a player can't build this design, then lists each member with its length and limit. Always list them all: `--top` doesn't shorten this list.
3. In `--json` output, a new `overLength` array, always present and empty when every member is legal.

**What must not change**
- `probe` still runs the simulation and still exits with code 0 for an over-length design: this is a warning, not a refusal.
- For a legal design, the text output stays the same, apart from the timing line. Existing JSON fields keep their names and values.
- No changes to `src/`, level files, fixtures, acceptance tests or criteria.
- The optimiser, `parseKnown`, `knownDesignCost` and `validateLevelFully` have the same gap. Leave them alone: that's a separate decision for the user.

**Tests, written first and seen to fail**
- Unit tests in `tests/unit/tools/` for the function: a legal design, a member exactly at the limit, one over it, materials with different limits, and a member ending on a pier slot.
- A test that runs `probe` on the example above and on the level's reference, checking the text, the JSON and the exit code. Keep it fast, and clean up any temporary file.

**Checks:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run trace`. Then search `tests/acceptance/` for tests that run `probe`, and run those too.

**Finish** by updating the comment at the top of `tools/probe.ts`, then commit. Summarise as `AGENTS.md` asks, and show `probe`'s output before and after for the example. Don't open a pull request until I ask.
