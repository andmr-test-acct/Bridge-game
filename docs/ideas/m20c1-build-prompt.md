# Prompt for the M20c1 build chat (the opening)

Use it once this branch's tests and docs are in `main`. Paste everything below the line.

---

You are a build chat. Task: build M20c1, the opening screen (AC-M20-01 to 06), and nothing else. AC-M20-07 is my play-test. The level selection stays exactly as it is today: that's M20c2.

**0. Branch.** Start `claude/bridge-m20c1-build` from the latest `origin/main` and say so first. Check that `git apply --check tests/m20-updates/m20c1.patch` passes. If it doesn't, stop and tell me.

**Read, narrowly:** `docs/BUILD-SESSION.md`; in `docs/acceptance/M20-visual-redesign.md`, "Decisions", "Conventions (M20c)" and "M20c1: the opening"; "M20c1" in `tests/m20-updates/README.md`; `src/ui/screens.ts` and the menu's styles; `src/levels/packs.ts`.

**The look** is `docs/design/mockups/m20c-mockup.html` (open it; the bar at the bottom switches states). Its drawing is `docs/design/mockups/m20c-src/scene.js`, and its styles `page.css` beside it. Port them; don't redraw. Leave out what only M20c2 needs (Golden Hour, the near shore): size is tight.

**Build:**
1. **The state** (AC-M20-01): `src/ui/start-state.ts`. `levelOpen` and `packProgress` take the packs as an optional last argument.
2. **The scene** (AC-M20-04): made when the opening shows, removed when a level or the sandbox opens, redrawn on a resize without losing the keyboard focus.
3. **The buttons, message and title** (AC-M20-02, 03, 05). The words are final: take them from the criteria exactly.

**Known traps** (from a throwaway version):
- `menu-play` is the button that opens the level selection in every state. It reads "Play" or "Choose a level". Don't rename it.
- "Bridges of the world 2 · Covered wooden truss" must wrap to two lines on Continue: buttons don't wrap by default, and the button has to grow.
- The storage notice sits at the top centre today, over the new title. On the opening, put it at the bottom.
- The game's name is typed once in `src/`.

**Tests:** apply the patch in the same change (`git apply --3way tests/m20-updates/m20c1.patch`). In `tests/milestones.json`, set `"M20": "in-progress"` and add AC-M20-01 to 06 to its `built` list as their tests pass. Merge `tests/support/hook-m20.ts` into the hook contract as earlier milestones did.

**Size:** at most 16,000 bytes over `main` and at most **386,500 bytes** (AC-M20-06). Measure `main` first and put its size in `size-m20c1.spec.ts` (`FOR THE BUILD`; 370,498 on 2026-12-23). A throwaway version measured 386,184, so there are only about 300 bytes to spare. If it won't fit, stop and tell me; don't raise the target. In their criteria, mark the earlier slices' size targets (AC-M18-08, 57; AC-M19-08, 15, 21, 28, 29) as 386,500: "*Revised 2026-12-23 (M20c; the user agreed)*".

**Check, locally:**
- `npm test`, `npm run typecheck`, `npm run lint` and `npm run trace`.
- `npm run test:acceptance -- --ids AC-M20-01,AC-M20-02,AC-M20-03,AC-M20-04,AC-M20-05,AC-M20-06`.
- `npm run test:acceptance -- --only M6,M8,M11,M13,M14,M18,M19` and `npm run test:e2e`, through `npm run test:frozen` as tracked background tasks.
- No physics changes, so no determinism or calibration runs.
- Look at the opening yourself in all four states, at 1366 x 768 and 1024 x 768.

If a test looks wrong, stop and say so: don't change an approved test or criterion.

**Finish:** update `docs/BUILD-SESSION.md`, M20's row in `docs/acceptance/README.md` and the status line of the criteria. Push. Give me the play-test list (items 1 to 4 and 9, 11 of "Manual sign-off"), a save for each state so I don't have to earn it, and the iPad timing page of item 11. Open a draft PR to `main` only when I ask.

**Rules:** plain English, British spelling, short sentences.
