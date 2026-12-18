# M18 pass-1 design check (2026-12-17)

*Note 2026-12-17 (numbering and stone):* the AC-M18 IDs below are **pass-1 IDs**. In the current criteria (`docs/acceptance/M18-real-bridges.md`), numbering within a pack is AC-M18-03 and 05, the train's result text is AC-M18-23 (renumbered 2026-12-18), and stone is **no longer a one-way member**: it pulls a little (20 kN), so there is no slack stone wording and no "Stone can't pull" card (item 13 is superseded; the card is "Stone is weak when pulled", AC-M18-12). The rest of this check stands as written.

Basis: `docs/acceptance/M18-real-bridges.md` (pass 1), the M14 brief, `styles.css`, `toolbar.ts`, and measurements on today's test build (`build:test`). Scratch levels only (12, 24 and 32 m, Heavy river's JSON replaced through `__bridgeLevelOverrides` in a local test build); no level 9 or 10 design was opened or printed. Scripts are in the session scratchpad, not the repo.

Mock-up: `docs/design/mockups/m18-pack.html`; screenshots `m18-pack-1280x800.png` and `m18-pack-1024x768.png` (deviceScaleFactor 1, 96-colour PNG). Sections: (a) result panel with a bridge card, (b) level select locked and open, (c) bridge book, (d) stone, (e) towers, ship channel, refusal, Golden Gate card, and the train. Card text uses only `docs/ideas/m18-bridge-facts.md`; unconfirmed fields say "to confirm".

## Measurements

**1. Scale (the game's own framing, level note open, as a new level opens).** Heavy river reproduces the M16 figure (25.8 px/m on the iPad), so the method matches.

| Span | Laptop 1280 × 800 | iPad 1024 × 768 | Touch snap radius (28 px) on the iPad | Mouse snap (12 px), laptop |
|---|---|---|---|---|
| 12 m | 48.9 px/m | 38.1 px/m | 0.74 m | 0.25 m |
| 20 m (Heavy river) | 33.1 | 25.8 | 1.09 m | 0.36 m |
| 24 m | 30.5 | 23.7 | 1.18 m | 0.39 m |
| 32 m | 24.4 | **18.8** | **1.49 m** | 0.49 m |
| 32 m, note hidden | 30.8 | 24.4 | 1.15 m | 0.39 m |

- The 1 m grid is the px/m figure: 18.8 px on the iPad at 32 m (the 0.5 m grid on the 12 m stone arch is 19 px, the same).
- The scene is limited by width (a 9 m tall build area at 32 m changes nothing but the vertical centre). The level note takes about 370 px on the iPad; hiding it reframes the 32 m span to 24.4 px/m, about Heavy river's scale.
- **You can build a 32 m bridge without zooming** (the whole span is on screen, 373 to 975 px on the iPad), but on touch the 1.49 m snap radius is wider than the 1 m grid: a tap on a grid point next to an existing joint snaps to the joint. That's already true on Heavy river (1.09 m), so it isn't new, only worse. On touch you pinch to zoom and pan with two fingers (AC-M12-08, 09).

**2. Frame time (AC-M14-26's method: paused at 4.5 s, scenery clock 0, iPad canvas at DPR 2, CPU slowed 4×, 120 frames, real clock).** This sandbox is slower than the M14d machine, so I measured the baseline here too.

| Fixture | ×1 mean | ×4 mean | ×4 p95 | ×4 max |
|---|---|---|---|---|
| Heavy river reference (17 joints), two runs | 1.2 to 1.5 ms | 6.1 to 7.3 ms | 10.7 to 12.1 ms | 14 to 16 ms |
| 32 m scratch box truss, **111 joints + 5 anchors, 275 members** (wins: probe "win (reached_goal) after 12.68 s") | 2.4 ms | **10.4 ms** | **16.2 ms** | 27 ms |

- Ratio 1.5 to 1.7×. Scaled to M14d's 4.5 ms, a 120-joint design draws in about **7 ms mean, 11 ms p95** on the throttled iPad canvas. With physics at 5 to 7 ms (pass 1's estimate), that's 12 to 14 ms of a 16.7 ms frame: it fits, with little spare. On this sandbox the 32 m fixture would fail AC-M14-26's local 8 ms mean; the CI limits (12, 24) pass.
- The white joint discs dominate at 1 m panels (see the scratch screenshot): 120 joints is the right cap (D3). Guard: add the largest pack level's reference to AC-M14-26's fixtures (mean ≤ 8 ms, p95 ≤ 16 ms locally; 12 and 24 in CI).

## The player-facing choices (verdict, then a guard or a change)

1. **D2 level names on tiles: OK, shorten one.** "Suspension over shipping" wraps in a 150 px tile; use "Suspension" (the channel is the surprise inside). Others fit.
2. **AC-M18-05 (pass 1; now AC-M18-03 and 05) numbering within a pack: OK, with the pack in the title.** "Level 1 · Stone arch" collides with "Level 1 · First crossing" in your memory. Top bar and result title: "Level 1 · Stone arch", with "Bridges of the world" in small muted text beside it (mock-up (a)). The first pack needs a heading too: I suggest **"First bridges"** (your call).
3. **D10 unlock rule and the lock line: OK, change the wording.** Recommended: "Get a star on any 5 levels above to open these. You have 3 of 5." plus five dots (mock-up (b)). It says what to do and how far you are, with no level numbers. Show the six locked tiles with names, as levels 9 and 10 are shown today. Measured: the locked select card is 637 px tall at 1024 × 768 (it fits 768; if M17's 92 px tile row lands later, scroll the grid inside the card rather than shrink tiles).
4. **The unlock moment (missed in pass 1): add it.** When your fifth star arrives, the result panel adds one line, "New: Bridges of the world is open", and the Level select button reads "See the new levels". No pop-up.
5. **D11 Next at a pack's last level: OK, say what replaces it.** At Suspension (the last), the primary button becomes "Bridge book" (it ends the pack on the reward). At Last crossing, it becomes "Level select", as now.
6. **D9 the card: OK, placed beside the result panel, not inside it.** The free corner right of the panel is 286 px wide on the iPad and 542 px on the laptop; the card (280 / 330 px, about 225 to 260 px tall) sits there, so the panel doesn't grow and Next level and Retry don't move. It slides in about 0.6 s after the panel, **on the first pass only**. Close is a 44 px "×"; Esc closes it; tapping the scene doesn't (no lost card by a stray tap). On a re-pass there's no card; an "About the real bridge" button in the panel opens it. The card never blocks Next.
7. **Card fields: change two.** "year (opened)" doesn't fit Alcántara ("built between 104 and 106 AD"); make it a short phrase ("opened 1890", "built 104 to 106 AD", "completed 2004"). "span (main span)" doesn't fit a six-arch bridge; also a phrase ("largest arch 28.8 m", "main span 1,280 m"). Metres only, with thousands commas. Kicker: "Inspired by a real bridge"; never "a copy of".
8. **A scale line on the card: worth it (polish).** "Your bridge: 32 m. One of its main spans: 518 m." It's computed, not a fact, and it makes the real size land.
9. **Card text that pass 1 can't yet write.** Alcántara's "why" must be the arch page's general line, written as about stone arches ("Stone is strong when squeezed but can't resist much pulling, so a stone arch is shaped to stay squeezed"), not a claim about this bridge. Millau's and the railway card's "why" are to confirm. Golden Gate: don't say ships set the clearance.
10. **The bridge book: OK, as a button on the level select once the pack is open** ("Bridge book (3 of 6)"). Locked cards name only the level ("Pass Level 4 · Cable-stayed to add this card."), never the real bridge. A card opened from the book has Close and "Play this level".
11. **D4 stone's look: recommend `#c2b49c` fill, mortar lines `#7a6a55` across the member every 0.5 m (at least 8 px apart, alternate ones offset), a `#d8ccb6` top highlight, width 0.30 m × 1.15 (at least 5.5 px), square ends.** It's the only member with cross-lines, so shape tells it apart (as M14b did for car and heavy truck).
    - ΔE2000 (normal / deuteranopia / protanopia, Machado matrices): road 51/52/50, **wood 17.7/15.5/16.1**, steel 27/30/28, **cable 17.6/17.8/17.6**, ok 27.6/16.7/17.0, warn 21, danger 35/20/29, highlight 21, selection 22, broken 24/21/23. Against the ink outline 8.2:1.
    - Close: **pier concrete 7.8** and **slack grey 12.7**. A search of every warm light neutral found nothing better than 13.6 against all of these at once, so the shape must carry it. Slack grey and stone never meet (Force Analysis recolours stone). Concrete does meet it on Stone viaduct: the outline separates them; play-test it (option: draw that level's piers in a cooler grey).
12. **Stone in the picker: change the toolbar.** Measured: a fifth material button wraps the iPad toolbar from two rows to three (96 → 144 px), on every level, since disabled materials still show. Recommended: show only the level's materials (the button's "Locked on this level" title goes). Pack 2's levels then show 3 or 4. Guard: the toolbar is at most two rows at 1024 × 768 on every bundled level.
13. *(Superseded 2026-12-17: stone pulls a little, so it's never slack; see AC-M18-11 and 12.)* **AC-M18-04 (pass 1) slack stone wording: "Slack: stone can't pull".** Draw it as the slack cable is drawn (dashed grey, white under), with that tag on hover or tap. Legend: "Slack (cable or stone)". Diagnosis card title: "Stone can't pull", with "These posts would have to pull; use wood". In Test mode a slack stone member stays its band colour, as a slack cable does.
14. **D7 the train's look: one colour for the type, slate green `#446655`, cream trim.** Locomotive with a cab window and stripe; wagons with plank lines and cream roundels "1" and "2" counted from the locomotive, matching the cards' "Wagon 2, rear axle". ΔE2000: at least 23.7 from every reserved and material colour, 16.0 from building feedback, 22.8 from the truck types (21.9 under deuteranopia or protanopia). Passes C4.
15. **AC-M18-10 (pass 1; now AC-M18-23) result text: "the train", not "the Locomotive".** "The train made it across" and "The train fell at 18 m". The cards name a carriage only when it matters ("Wagon 2, rear axle").
16. **D13 given towers: OK.** Drawn like piers but taller: faceted concrete with a `#a9a39b` face and `#cbc5bd` lit side (ΔE 15.7 from cable silver, so cables read against them), a rock pin at each cable point. Not selectable, no price tag.
17. **D14 ship channel: OK, with a look and a refusal.** A box from the water up to the clearance: white at 28% with ink hatching at 18%, a thin ink edge, black-and-white marker posts each side, a cream tag "Ship channel · keep clear", and a cream ship. Never red or green, though real channel buoys are (those are stress colours). Trying to build in it: the preview stays the invalid red dashed line, the box's edge flashes `#d32f2f` once, and a toast "Keep the ship channel clear" shows above your finger for 2 s; the member isn't placed. A joint dragged into it springs back. Guard: the toast and the flash by touch at 1024 × 768.
18. **D6 build only below the road: OK, say it.** The build area is drawn below the road only, and the note says "Build below the road, as on a stone bridge."

## Size
Stone look about 0.3 KB, towers and channel about 1 KB, train looks about 1.5 KB, card and book CSS about 2 KB: all inside pass 1's 12 to 18 KB estimate.

## Questions for you
1. The first pack's heading: "First bridges"? (Or "The first ten", or none.)
2. The lock line: "Get a star on any 5 levels above to open these. You have 3 of 5." OK?
3. Material buttons: show only the level's materials (recommended), or keep all and accept three rows on the iPad?
4. Stone `#c2b49c` with mortar lines, close to the concrete piers: accept with a play-test, or a cooler pier grey on Stone viaduct?
5. The train in slate green `#446655`?
6. The card on the first pass only, beside the panel, with "About the real bridge" afterwards (recommended)?
7. At the pack's last level, "Bridge book" in place of Next (recommended), or "Level select"?

**Needs a play-test:** the touch snap at 32 m (1.49 m) on a real iPad; the card's place over the far bank; stone against concrete on Stone viaduct; the channel toast under a finger.
