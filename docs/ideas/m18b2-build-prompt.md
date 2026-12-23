# Prompt for the M18b2 build chat

Ready to use since 2026-12-23. Paste everything below the line.

---

You are a build chat. Task: build M18b2, the train and the Railway truss (AC-M18-22 to 26 and 55 to 57), and nothing else. AC-M18-27 is my play-test.

**0. Branch.** Start `claude/bridge-m18b2-build` from the latest `origin/main` and say so first. Check that `git apply --check tests/m18-updates/m18b2.patch` passes. If it doesn't, stop and tell me.

**Read, narrowly:** `docs/BUILD-SESSION.md`; "M18b2: the train and the Railway truss" in `docs/acceptance/M18-real-bridges.md` (grep for the heading; don't read the whole file); "M18b2" in `tests/m18-updates/README.md`; the headers of `tests/acceptance/m18/train*`, `railway-truss-*`, `world-wording-b2`, `steel-road-cards`, `size-m18b2` and `support/m18b2.ts`.

**Build, in two slices, saving as you go:**
1. **The train** (AC-M18-22 to 24): the two vehicles, `ROAD_VEHICLE_IDS`, the train as one load, "the train" in text, the sandbox choice, the looks.
2. **The level and words** (AC-M18-25, 26, 55, 56): `src/levels/world/railway-truss.json` from `tests/fixtures/m18/railway-truss-draft.json` plus the words, then calibrated; the Stone arch's and viaduct's new hints and "Why?"; the two road cards on steel levels.

**The words are final** and already agreed: take them from `tests/fixtures/m18/wording-b2.json` exactly. `docs/BUILD-SESSION.md` still says to reword the hints first: that is done.

**Tests:** apply the patch in the same change (`git apply --3way tests/m18-updates/m18b2.patch`). Update `tests/unit/levels/packs.test.ts`, `bridge-book-pages.test.ts` and `tests/unit/tools/calibrate-check.test.ts` yourself. Add `railway-truss/reference` and `wrong/railway-truss` to `tests/fixtures/determinism/hashes-world.json`; no existing fingerprint may change. M18 is already `in-progress`: add an ID to its `built` list in `tests/milestones.json` only when its tests pass.

**Size:** the single file must be at most **370,000 bytes** (AC-M18-57). A rough throwaway version measured 368,489, so there are only about 1,500 to spare. Check the size after each slice. If it won't fit, stop and tell me; don't raise the target.

**Check, locally:**
- `npm run typecheck`, `npm run lint`, `npm run trace` and `npm run test:coverage`.
- `npm run test:acceptance -- --ids AC-M18-22,AC-M18-23,AC-M18-24,AC-M18-25,AC-M18-26,AC-M18-55,AC-M18-56,AC-M18-57`.
- `npm run test:acceptance -- --only M5,M9,M12,M13,M14,M18,M19`, through `npm run test:frozen` as a tracked background task.
- `npm run test:determinism`.
- `npm run calibrate-check -- --pack world`, as a tracked background task (it takes a while).

Probe before you promise (`npm run probe -- railway-truss`). If a test looks wrong, stop and say so: don't change an approved test or criterion.

**Finish:** update `docs/BUILD-SESSION.md`, M18's row in `docs/acceptance/README.md` and the status line of M18b2 in the criteria. Push. Give me the play-test list ("Manual sign-off (M18b2)"). Open a draft PR to `main` only when I ask.

**Rules:** plain English, British spelling, short sentences.
