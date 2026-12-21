# Prompts for the next M18 chats (written 2026-12-19; updated 2026-12-20 after the M18b1 play-test)

Order: 1 the M18b1 build, 3 the M18b3 criteria pass, then 2 M18b2's tests (after M18b3 is planned).

## 1. M18b1 build chat

You are a BUILD chat for the bridge game (CLAUDE.md "Build chat"). Build slice **M18b1** (AC-M18-16 to 20: bridge cards, "About the real bridge", the bridge book, "Bridge book" in place of Next at a pack's last level, and the Stone viaduct). Do not start M18b2.

**Start only once M18a2 is merged into `main`** (branch `claude/optimistic-einstein-rob42w`: stone, the Stone arch, the 0.25 m snap). M18b1 needs stone. Branch: `claude/bridge-m18b1-build` from the latest `main`, then merge `claude/gallant-goldberg-0pilmn` in for the tests and the revised criteria.

Read first (narrowly): CLAUDE.md; `docs/BUILD-SESSION.md`; `docs/TESTING.md` §3 and §7. In `docs/acceptance/M18-real-bridges.md`: the M18b1 section (Conventions, AC-M18-16 to 21, "Implementation tests expected", "Manual sign-off (M18b1)", CI budget), "Earlier criteria and tests that M18b affects" (M18b1 rows) and "What the build chat re-runs (M18b)". Card facts come only from verified rows of `docs/ideas/m18-bridge-facts.md`.

The tests (all failing now for the right reason):
- `tests/acceptance/m18/`: `card-schema.test.ts`, `stone-viaduct-level.test.ts`, `card.spec.ts`, `bridge-book.spec.ts`, `stone-viaduct-touch.spec.ts`; helpers `tests/acceptance/m18/support/m18-cards.ts`, `m18-viaduct.ts`; hook contract `tests/support/hook-m18b1.ts` (merge it into `hook.ts`).
- Fixtures: `tests/fixtures/m18/stone-viaduct-draft.json` is a probed draft of `src/levels/world/stone-viaduct.json` (copy it; its card `why` is a "TO SOURCE" placeholder: see below); `tests/fixtures/levels-wrong/stone-viaduct.json`; `tests/fixtures/m18/known-designs-stone-viaduct.json` (move it to `tests/fixtures/known-designs/stone-viaduct.json`); `world-card-fixture-1/2.json`; `tests/fixtures/progress/m18-stars-1-to-8-and-stone-arch.json`.
- Replacement copies in `tests/m18-updates/acceptance/m18/` (`stone-arch-touch.spec.ts`: Next level after the Stone arch; `stone-arch-level.test.ts`: "2 levels"; `stone-physics.test.ts`): swap them in as the README there says.

Settled with the user (2026-12-19), already in the criteria:
1. AC-M18-20: the whole 24 m opens in view, at least as large as The canyon (not the same zoom).
2. AC-M18-17: the card doesn't cover or move Next level, Replay, Back to build, Level select (no Retry).
3. The "needs a card" rule goes in `validateLevelFully`; `validate-levels --pack world` reports it.
4. `getResult().card` is the card's name on every pass of a world level; null on main levels and the sandbox. `firstPass` alone decides whether the card opens by itself.
5. The size test after M18b (at most 330,000 bytes) is yours: write or revise it with a measured number.
6. *Twentieth batch (2026-12-20, after the play-test):* every card has a `link` to the bridge's English Wikipedia page ("Read more on Wikipedia", `bridge-card-link`; `bridge-book-link` on open book entries; new tab), and the Stone viaduct's mood is `river-dusk`. The draft fixture and the tests already have both. Don't build pier choice, drawings or the diary book: that is M18b3.

The Stone viaduct (24 m, revised 2026-12-19): pier slots P1 (8, −1.5) and P2 (16, −1.5) at $1,700; `gridSpacing` 0.25; build area y −4 to 0; car; Road and Stone. Reference $10,650 (robust, wins 9.52 s); budget $13,200, ★★ $11,420, ★★★ $9,630; calibration $9,177 (seed 1, 300 steps). `WORLD_RESTRICTED_RUNS['stone-viaduct'] = ['pier-without', 'one-pier']` and the two `WORLD_LESSONS` rows of AC-M18-19. Store the restricted results with `npm run optimize-level -- stone-viaduct --write --restricted --steps 300 --seed 1` (**step count, never a time limit**; about 15 minutes in all: run it with `npm run test:frozen` as a tracked background task). Both must find no design.

Also: record the viaduct's reference and wrong-attempt hashes in `tests/fixtures/determinism/hashes-world.json`.

**Ship blocker (not a test blocker):** the Charles Bridge "why" is still to source. Don't invent it. Ask the user for wording (a general line about short arches on piers is the fallback), and note it in the manual sign-off.

Re-run (per "What the build chat re-runs (M18b)"): unit, the M18b1 ids (`npm run test:acceptance -- --ids AC-M18-16,…`), `--only M6,M11,M13,M18`, then `calibrate-check --pack world` once. Add AC-M18-16 to 20 to `built` in `tests/milestones.json`. Commit small; open a draft PR only when the user asks. Update `docs/BUILD-SESSION.md` and push before you stop. Finish with the manual sign-off list (AC-M18-21) for the user's play-test.

## 2. M18b2 test chat (planning)

You are a PLANNING chat for the bridge game (CLAUDE.md "Planning chat"). Work on branch `claude/gallant-goldberg-0pilmn` (merge `main` into it first). Never change `src/`. Task: write the failing acceptance tests for slice **M18b2** (AC-M18-22 to 27: the train (locomotive and two 8 t wagons), "the train" in running text, the sandbox's "Train (28.0 t)", the train's looks, and the Railway truss level). Do not start M18c. Read the M18b3 outline too (it comes first and may change the card fields).

Read first (narrowly): CLAUDE.md; `docs/PLANNING-SESSION.md` ("Start here"); `.claude/agents/test-writer.md`; `docs/TESTING.md`. In `docs/acceptance/M18-real-bridges.md`: the Status line, "Calibration notes", the M18b2 section (Conventions, AC-M18-22 to 27, "Implementation tests expected", "Manual sign-off (M18b2)", CI budget), "Earlier criteria and tests that M18b affects" (the four M18b2 rows: AC-M5-20 vehicle picker, the M5 `vehicles` unit test, AC-M14-09 and AC-M14-10/11), "What the build chat re-runs (M18b)", "Settled (M18b questions)" and "Pass 2 probes (M18b)". Look at the M18b1 tests you build on: `tests/acceptance/m18/card*.ts`, `bridge-book.spec.ts`, `tests/support/hook-m18b1.ts`, `tests/m18-updates/README.md`.

Then run the test-writer agent (Sonnet, medium) for M18b2, with these rules:
- Tests and fixtures only. Tests must fail now for the right reason (feature missing). Check with a short timeout and only the new files.
- Helpers that import unbuilt code go in `tests/acceptance/m18/support/`, never `tests/support/`. Replacement copies of earlier tests (the four M18b2 rows) go in `tests/m18-updates/`, keeping each copy's meaning, changed lines marked `// M18b2 revision`; update the README there.
- Browser tests use the fake clock; prefer logic tests; never wait in real time.
- Card facts: the Hayden Railroad Bridge's span and "why" are **to source**. Tests pin only the structure, the name, and verified items ("built 1882"; more "Bollman Truss Railroad Bridge, USA"), never those two fields or anything marked "check in play-test".
- Railway truss lesson: "No lesson to check" is the expected output (settled, question 4 (a)); no `locomotive-only` run.
- Probe before you promise: every number from AC-M18-25 as it stands, checked with `npm run probe`. The train and stone exist only on build branches, so for a design fixture make a scratch worktree (in the scratchpad) of the latest branch that has them (`main` once M18b1 merges, else ask), add only what is missing there (never commit), and run `npm run probe -- --level-file <file> --design <file> --margin`. Remove the worktree at the end. Otherwise mark the fixture unverified.
- Determinism: the main fingerprints must not move; the Railway truss's world hashes are the build's to record.
- Never write the designs of levels 9 and 10 (the-canyon, last-crossing).
- Measure each new file's CI time against the slice's budget. The Railway truss's optimiser runs stay in `calibrate-check`.
- Commit small, push to `claude/gallant-goldberg-0pilmn`; merge `main` if it moves; no force-push. Open a PR only when the user asks, as a draft.
- Update `docs/PLANNING-SESSION.md` ("Start here") when you finish, and push.

Final report to the user, about 40 lines: tests per criterion, which fail and why, the replacement copies, measured CI time against the budget, and numbered questions (each with a recommendation).

## 3. M18b3 criteria chat (planning)

You are a PLANNING chat for the bridge game (CLAUDE.md "Planning chat"). Work on branch `claude/gallant-goldberg-0pilmn` (merge `main` into it first). Never change `src/`. Task: write the criteria for slice **M18b3** (the M18b1 play-test changes), outlined in `docs/acceptance/M18-real-bridges.md` under "## M18b3". Criteria only: no tests until the user approves.

Read first (narrowly): CLAUDE.md; `docs/PLANNING-SESSION.md` ("Start here"); the M18b1 and M18b3 sections of the criteria file; `docs/ideas/m18-bridge-facts.md`; `docs/design/brief.md`.

The user decided (2026-12-20):
1. **Pier choice:** the Stone viaduct offers five slots, at x = 6, 8, 12, 16 and 18 (at −1.5). Probe first, with the requirements-writer, on a scratch worktree of the latest branch with stone (`main` once M18b1 merges). One pier must still fail; re-probe the budget, stars, known designs and both lesson rows (`--steps 300`, never a time limit; run long ones with `npm run test:frozen` as tracked background tasks). If one pier wins with some slot, say so and give options.
2. **Pictures:** a drawing of each bridge in the game's own style (no photos), about 1 to 2 KB each; the Wikipedia link is the way to photos.
3. **The bridge book:** larger, a travel diary with pages, one bridge per spread, a stamp when passed (an empty outline while locked), and a new card field `about` (one or two sentences about the bridge, from verified facts only; mark any fact not there "to source"). The book shows `about`, not the physics `why`. Ask the design-reviewer agent for a mock-up first (laptop and iPad landscape), for the user to approve.

New criteria take the next free IDs after AC-M18-45; revisions to AC-M18-16, 18, 19 and 20 are dated. Estimate size and CI time. Give the user numbered questions, each with a recommendation. Commit small, push, and update `docs/PLANNING-SESSION.md` before you stop.

## 4. M18b3 build chat (added 2026-12-21)

You are a BUILD chat for the bridge game (CLAUDE.md "Build chat"). Build slice **M18b3** (AC-M18-46 to 53: `card.about` and `card.picture`, the three drawings, the drawing on the card, the travel-diary bridge book (style C2, grape cover and tabs, a stamp when passed, an empty outline while locked, no button on a locked spread), and four pier slots on the Stone viaduct at 6, 8, 16 and 18 with the tap-area fix). Do not start M18b2 or M19.

Branch: `claude/bridge-m18b3-build` from the latest `main` (M18b1 is merged, PR #58), then merge `claude/gallant-goldberg-0pilmn` in for the tests and criteria. Read first (narrowly): CLAUDE.md; `docs/BUILD-SESSION.md`; `docs/TESTING.md` §3 and §7; the M18b3 section of `docs/acceptance/M18-real-bridges.md` (Conventions, AC-M18-46 to 54, Manual sign-off, CI estimate) and the dated notes in AC-M18-16, 18, 19, 20; `docs/design/m18b3-bridge-book.md` and `docs/design/mockups/m18b3-bridge-book.html` (build C2; ignore A and B); `tests/support/hook-m18b3.ts` (the contract).

First step: swap in the copies in `tests/m18-updates/acceptance/m18/` over the M18b1 tests (see its README block). Then, in this order: (1) schema, `about`, `picture`, the three shipped cards (the texts are in AC-M18-48; the drawings are in `tests/fixtures/m18/pictures-b3.json`; the `why` of the viaduct card is still a placeholder to source: don't invent it); (2) the four slots and the viaduct level (`tests/fixtures/m18/stone-viaduct-draft-b3.json`; keep budget $13,200, stars $11,420 / $9,630, calibration best $9,177; move `known-designs-stone-viaduct-b3.json` to `tests/fixtures/known-designs/stone-viaduct.json`; re-record the stored restricted runs and lessons with `--steps 300`, never a time limit, via `npm run test:frozen`); (3) the pier tap-area and tag fix (AC-M18-53); (4) the card drawing; (5) the book. Run only `npm run test:acceptance -- --ids …` for these criteria plus M18b1 and M16 (`--only`).

Known traps: designs with members over their maximum length pass `probe` and the optimiser but can't be built (every stored known design must be within max length; the tests check it); the book must stay under the single-file size target (M18b1's 334,500 plus 12,000: measure and report). Report under 40 lines; update `docs/BUILD-SESSION.md` before you stop.
