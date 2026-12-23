# Direction after the independent review (agreed 2026-12-21)

The user commissioned an independent review after a friends-and-family play-test: `docs/ideas/2026-12-independent-review.md` (it reviewed `main` at 39d67d5, after M18b1). A planning chat checked it against the repository and the user agreed this direction on 2026-12-21. Review IDs (U1 to U7, S1 to S3, N1, R1, R2, A1 to A3, P1) are local to the review; they are not criterion IDs. Nothing here is a criterion: each slice gets criteria, with the user's approval, when it is planned.

**The goal:** adults can pick up the game and play without help. It stays a standalone HTML file, with the same physics, determinism, testing discipline and offline delivery.

## Agreed order

| Step | Work | Notes |
|---|---|---|
| 1 | **Finish M18b3** (tests, build, play-test) | Criteria approved 2026-12-21 (AC-M18-46 to 54). |
| 2 | **Pause M18** | M18 stays `in-progress`. Resume checklist below. |
| 3 | **Editing** (provisional name M19a) | Universal Erase tool (U4), main levels open on Grid 0.5 m (U6), a "Lay road" action (U2), seeded edit-sequence tests (A3). |
| 4 | **First steps** (provisional name M19b) | Guided Level 1 (U1), plain-English hints and cards (U3), Force Analysis discovery (U5). |
| 5 | **Play-test** (P1) | Two or three fresh adults, no instructions, one on a real iPad. |
| 6 | Decide after P1 | A separate Learn to play level and/or pre-built roads, only if P1 shows the need. |
| 7 | **Resume M18:** the R1 replay fix, then M18b2, then M18c, then M18d1 and M18d2 | R1 decided and the R2 baseline taken (2026-12-23); build the R1 replay fix once M19b2 has merged, before M18b2 (the user, 2026-12-23). Revise approved hint text in M18b2 to M18d2 to the new style before each is built (dated revisions, with the user's agreement). |
| 8 | **M17** Replay (challenges and marks), with the sandbox of cleared levels (U7) planned alongside or straight after | The save checks (S1) come back with it. |

The full order, including what comes after M17, is the "Build order (current)" table in `docs/PLANNING-SESSION.md`. Milestone numbers are provisional: M19 is the next free number. The user decides the final names when the criteria are written.

**Decided on the way (2026-12-21, the user):**
- Usability comes before save resilience: the game is in a limited preview, so the save fixes (S1, S2) wait in the backlog.
- A tutorial is wanted in the usability work, not only after a play-test. Recommended form: a **guided Level 1** (step-by-step prompts on First crossing itself, reusing the level, test, hint and failure machinery; stars earned normally; shown once, with "Show me again"). The choice between a guided Level 1 and a separate Learn to play level is confirmed when M19b's criteria are written.
- "Lay road" belongs to Editing, so the guided Level 1 teaches the final controls.
- M18: finish M18b3, then stop (not M18b2 as well).

## The slices in outline

### M19a: Editing (about 7 criteria)
- **Erase (U4)**, as agreed in the review: one Erase tool beside Build and Select; a click or tap removes one editable piece; stays on for repeated use; each removal is one undo; Escape or toggling returns to the previous tool; Delete and Backspace keep working in Select.
- **Settle when writing criteria** (found in this check, not in the review):
  1. The Delete button is also **Sell pier** (`src/ui/toolbar.ts:219`), and AC-M13-09 teaches selling a pier through it. Sell pier needs a home (Erase on a bought pier, or a button when a pier is selected).
  2. AC-M12-19 needs an on-screen control for every shortcut, so deleting a selection in Select still needs one.
  3. If Erase never removes joints, deleting a misplaced joint by touch has no control. Option: Erase on a free joint removes it and its members, as AC-M3-14 does.
  4. Red hover clashes with red for compression. Use another highlight.
  5. With the mirror tool on, what happens to the mirrored piece?
- **Grid 0.5 m (U6):** main levels open on Grid 0.5 m; level data (`gridSpacing`) unchanged; specialist grids (Stone arch 0.25 m) unchanged; manual cycling kept; test helpers (`tests/support/ui-only.ts`) set the grid they need. Agreed in principle 2026-12-20 and on hold until now.
- **Lay road (U2):** one action lays Road across the gap at the longest allowed piece length, as ordinary undoable members. No level, save or calibration change. A cheaper alternative to pre-built roads; pre-built roads only if P1 still shows friction.
- **Seeded edit tests (A3):** random edit sequences keep IDs unique, costs finite, endpoints valid, and undo and restore exact.
- **Criteria likely to need revising:** AC-M3-24, AC-M3-13 and 14 (the control, not the rules), AC-M12-16, AC-M12-19, AC-M13-03 (toolbar contents), AC-M13-09, and the M18a2 rule that the snap opens at the level's grid.

### M19b: First steps (about 7 or 8 criteria)
- **Guided Level 1 (U1):** place a road, test, watch it fail, add wood, retest, win. Laptop and iPad wording ("Click a bank" is mouse wording today). No effect on other levels' records. Mind the single-file size limit (AC-M14-27).
- **Hint language (U3):** lead with what to do in everyday words; move engineering terms and numbers to an optional "Why?" layer (progressive hints and Explain already exist); introduce a term when it first matters and use it consistently ("squeezed", "pulled"). Examples of today's terms: "top chord", "strut", "buckles", "truss", "deck", "stays", "hangers", "32 kN". Audit the ten main levels now; world levels when M18 resumes. Probe every changed claim (`npm run probe`); early hints must not give the full answer.
- **A card for an unsupported road (U3):** today a plain road that falls gets "add a diagonal across each square", but there are no squares. The new card says to connect each end of a road piece to a point above it with two wood pieces. Precedent: AC-M13-20.
- **Force Analysis (U5):** on opening, say how to inspect ("Hover over a piece" / "Tap a piece"), gone once done; on iPad a tap inspects in Force Analysis without switching to Select first (today it needs Select, AC-M12-15), and Erase must never delete while inspecting; a plain legend ("Blue: being pulled · Red: being squeezed · Grey: loose"; today "Tension, Compression, Slack"), terms in the "Why?" detail; one line explaining the two colour modes, and consider opening on "% of capacity". The Stone legend is already plain and is the model. "Show the most stressed piece" is for later.
- **Browser regression:** rejected placement, unsupported road, failure, Explain, design kept, triangles added, win and unlock (rework wf07 and wf08).
- **Criteria likely to need revising:** AC-M9's mechanism card, AC-M13-19, the M11 and M16 level hint texts, AC-M12-15, AC-M12-18, AC-M13-16 (if the default mode changes), AC-M4-21 (the legend).

### P1: play-test
Observe first placement, first test, response to failure, finding help, editing, first win and whether they carry on. Record where coaching was needed, device, browser and time to first action. Also check that progress survives a renamed or moved file on the browsers used (S3), and run the owed iPad checks (M6, M7, M8, M12, M13) on the real iPad.

## M18 resume checklist (paused after M18b3)
- M18b2 (AC-M18-22 to 27): approved, no tests yet. Revise its hint text to the new style first (rules at the top of `docs/ideas/m19b-hint-wording.md`, with a "Why?" for hints 1 and 2). **In the same slice, reword the shipped Stone arch and Stone viaduct hints the same way** (the user, 2026-12-22; for example "Spring each arch" and "brace the panels"), after the play-test shows whether the style works. Probe each claim.
- M18c (AC-M18-28 to 32): approved, no tests. New hint style from the start.
- Before M18b2, once M19b2 has merged: build the R1 replay fix, a small slice of its own (**decided 2026-12-23:** backward seeks are drawn from the kept frames; moved forward the same day). The AC-M7-01 and AC-M7-14 wording goes to the user first (agreed in principle only): `docs/ideas/replay-fix-criteria.md`. The file size limit no longer has to be settled before it, only before M18c. The R2 baseline is **done** (`docs/ideas/2026-12-long-span-baseline.md`).
- M18d1 (AC-M18-33 to 37 and AC-M18-45) and M18d2 (AC-M18-38 to 44): approved, no tests. Revise their hint texts (Cable-stayed, Cantilever, Suspension) to the new style before writing tests (added 2026-12-22). AC-M18-45 (cable solver never throws, N1) ~~stays in M18d1~~ is built early, on the side lane, and so is the R2 baseline (the user, 2026-12-22; `docs/PLANNING-SESSION.md`, "The side lane").
- No criterion ID changes. The status line in `docs/acceptance/README.md` for M18 is stale (it says M18a2 is being revised): fix it when M18 resumes.

## Every review item

| ID | Category | Where it goes | Notes |
|---|---|---|---|
| U1 Getting started | Usability | M19b (guided Level 1) | Separate level only if P1 shows need |
| U2 Repetitive road | Usability | M19a (Lay road); pre-built roads after P1 if needed | Pre-built roads touch schema, saves, Clear, hints, calibration, known designs, fingerprints |
| U3 Hints and recovery | Usability | M19b (main levels, cards); world levels when M18 resumes | |
| U4 Universal Erase | Usability | M19a | Five points to settle (above) |
| U5 Force Analysis | Usability | M19b | |
| U6 Grid 0.5 m | Usability | M19a | Agreed in principle 2026-12-20 |
| U7 Sandbox of cleared levels | Optional | Backlog, with or after M17 | Needs S1; must never touch campaign records |
| S1 Incompatible saved designs | Confirmed defect | Backlog (save resilience), back with U7/M17 or any save change | Wider than the review says: one bad level record, or a save from a newer version, moves the whole save aside (`parse()` in `src/storage/progress.ts`) |
| S2 Silent write failures | Confirmed defect | Backlog (save resilience) | Revises AC-M6-17 when scheduled |
| S3 Save portability | Resilience | P1 check; export and import in the backlog | |
| N1 Cable non-convergence | Defect | AC-M18-45 in M18d1 (approved) | |
| R1 Backward replay | Performance | **Decided 2026-12-23:** draw from the kept frames; after M19b2 merges, before M18b2 | Revises AC-M7-01 and 14 (agreed in principle; wording in `docs/ideas/replay-fix-criteria.md`) |
| R2 Long spans | Performance | **Baseline taken 2026-12-23**; repeat after M18d1; AC-M18-43 in M18d2 | Partly covered. No real tablet yet (`docs/ideas/2026-12-long-span-baseline.md`) |
| A1 Game coordinator | Architecture | Only inside a change that needs it (the guided Level 1 may) | No slice of its own |
| A2 Level identity | Architecture | Covered by M18a1 (IDs unique across packs) | Rule for U7: no runtime index numbers in saves |
| A3 Tests and architecture record | Architecture | Seeded edit tests in M19a; fix the architecture index when next touched | |
| P1 Play-test | Process | After M19b | Add a real iPad and the S3 check |
