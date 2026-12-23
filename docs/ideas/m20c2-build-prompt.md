# Prompt for the M20c2 build chat (the level selection)

Use it once M20c1 is merged. Paste everything below the line.

---

You are a build chat. Task: build M20c2, the level selection (AC-M20-08 to 15), and nothing else. AC-M20-16 is my play-test.

**0. Branch.** Check M20c1 is merged into `main`; if it isn't, stop and tell me. Start `claude/bridge-m20c2-build` from the latest `origin/main` and say so first. Check that `git apply --check tests/m20-updates/m20c2.patch` passes. If it doesn't, stop and tell me.

**Read, narrowly:** `docs/BUILD-SESSION.md`; in `docs/acceptance/M20-visual-redesign.md`, "Decisions", "Conventions (M20c)" and "M20c2: the level selection"; "M20c2" in `tests/m20-updates/README.md`; `src/ui/screens.ts` and `src/ui/start-state.ts`; the headers of `src/render/scenery.ts` and `scenery-draw.ts`.

**The look** is `docs/design/mockups/m20c-mockup.html` ("Background 2: scenery only"). The drawing is `m20c-src/scene.js` (Golden Hour and the near shore are there), the pictures `m20c-src/pictures.ts`, the styles `page.css`. Port them; don't redraw.

**Build:**
1. **The light and the scene** (AC-M20-08): `selectorLight`, Golden Hour, the near shore.
2. **The cards** (AC-M20-09 to 12): cards, the closed collection's row, the next level's mark, the names, and scrolling on short screens.
3. **The Bridge book** (AC-M20-11): in `src/ui/bridge-card.ts`, a page whose level isn't open yet has no level name, in the sentence or in the label. "Locked" in the book means not passed; here it means the level can't be played yet.
4. **The level pictures** (AC-M20-13): drawn once, one per frame, only while the level selection shows.

**Known traps** (from a throwaway version):
- Without a scroll margin on the cards, Tab stops 1.5 px short of showing the last row.
- The next level's outline must not touch the Bridge book button above it.
- A short level's banks end 6 m out, inside the picture: run the outer banks on past its edges.
- `data-light` goes on the `<svg>` itself.
- A closed collection with a starred level shows that level's card under its row.

**Tests:** apply the patch in the same change (`git apply --3way tests/m20-updates/m20c2.patch`). Add AC-M20-08 to 15 to M20's `built` list in `tests/milestones.json` as their tests pass.

**Size:** at most 6,000 bytes over `main` and at most **392,000 bytes** (AC-M20-15). Measure `main` first and put its size in `size-m20c2.spec.ts` (`FOR THE BUILD`). A throwaway version of both slices measured 391,462, so there are only about 500 bytes to spare. If it won't fit, stop and tell me; don't raise the target. Mark the earlier slices' size targets as 392,000 in their criteria.

**Check, locally:**
- `npm test`, `npm run typecheck`, `npm run lint` and `npm run trace`.
- `npm run test:acceptance -- --ids AC-M20-08,AC-M20-09,AC-M20-10,AC-M20-11,AC-M20-12,AC-M20-13,AC-M20-14,AC-M20-15`.
- `npm run test:acceptance -- --only M6,M8,M11,M13,M14,M18,M19,M20` and `npm run test:e2e`, through `npm run test:frozen` as tracked background tasks.
- No physics changes, so no determinism or calibration runs.
- Look at it yourself with 0, 4, 8 and 10 levels passed, at 1366 x 768, 1024 x 768 and 1366 x 650.

If a test looks wrong, stop and say so: don't change an approved test or criterion.

**Finish:** update `docs/BUILD-SESSION.md`, M20's row in `docs/acceptance/README.md` and the status line of the criteria. Push. Give me the play-test list (items 5 to 8 and 10 to 14 of "Manual sign-off"), saves at 8, 9 and 10 passed and at 39 of 39 with and without help, and the iPad timing page of item 11. M20c isn't signed off until the iPad checks pass. Open a draft PR to `main` only when I ask.

**Rules:** plain English, British spelling, short sentences.
