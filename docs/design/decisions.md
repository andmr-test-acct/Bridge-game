# Design decisions

Decisions on visual design and usability, from the usability audit (`usability-audit.md`) and the style mock-ups (`mockups/`). The requirements-writer turns these into acceptance criteria.

## 2026-11-30
1. **Style:** mock-up B (bold cartoon, low-poly, flat-shaded) as the base, with A's pale far layers behind the bridge so it stands out. Our own palette, shapes and vehicles; drawn in 2D canvas code, no images.
2. **Moods:** follow terrain (for example green river, desert canyon, autumn marsh), with some variety in time of day (dawn, midday, dusk) across levels to break the monotony.
3. **Vehicle colours by type:** each vehicle type has its own body colour (car, truck, heavy truck), none of them a physics colour (stress bands, tension and compression, the guide's materials, the highlight colours). Variations within a type (several car or truck designs and colours) are for later (backlog).
4. **File size:** adding about 25–40 KB of drawing code to the single file (about 130 KB today) is acceptable.
5. **A new level starts on the Road material**, and placing members chains on from the last joint.
6. **Panels have fixed places,** and the camera frames the part of the scene left visible.
7. **After a failure,** the scene shows the moment of failure behind the result panel.
8. **Force Analysis colours:** keep scaling to the most-loaded member as the default, and add a fixed "% of capacity" mode.
9. **Buying a pier attaches joints already at its top** (this reverses the earlier "rebuild onto the pier" rule, AC-M6-23, because the audit shows it trips players up).
10. **Two milestones:** usability fixes first (M13), then visual polish (M14), because the usability fixes set rules the art depends on (where panels sit, what's reserved for physics colours).

Requirements from the mock-ups that the brief must carry:
- every member has a dark outline, so the stress colours stay readable over scenery;
- the static scenery is drawn once into an offscreen canvas and reused, so frames stay fast on an iPad;
- the vehicle is drawn behind the truss's web members.

## 2026-11-30 (the design brief)
11. **The convoy** is two violet trucks numbered 1 and 2, matching the cards' "Truck 2".
12. **The road in the guide** (hints 3 and 4) uses a lighter grey dash, so it shows over the guide's dark outline.
13. **Main buttons** use the grape accent `#5a2d82` instead of green and blue.
14. **Deep canyon floors:** a depth haze and a dust puff rising from below when wreckage lands; the camera stays put. The camera following wreckage down is in the backlog.
15. **Effects:** the brief's seven must-haves are in M14; its nice-to-haves (pier drop, wheel dust, birds and fireflies, camera shake) are in the backlog.

## 2026-11-30 (from the M11 play-test, for M13)
16. **Show the level number and name**, for example "Level 4 · Soft ground", in Build mode's top bar and in the result panel's title.
17. **Explanation cards lead with plain words.** Each card's "Why" starts in everyday language; the textbook version (for example "chord force", "∝ 1/L²") moves under an expandable "The physics" line. This revises M9's card criteria and tests.
18. **Text in panels can be selected and copied** (explanation cards, hints, the result panel). Selection stays off on the canvas and buttons, so touch gestures still don't select text by accident (M12).
19. **Mirror mode stays as it is:** off at the start, not remembered per level.
20. **Clear offers two choices:** "Clear the structure (keep the road)" as the default, and "Clear everything". Each is one undo step.
21. **Shorter wait for the result:** the result panel appears about 1 s after a win and about 2 s after a failure (instead of 3 s for both). This revises M5's play-on rule and M7's replay length.
22. **Levels 9 and 10** are left unplayed by the owner for now, to play later without knowing the answer; M11's sign-off defers that check.

## 2026-12-18 (M17 re-scoped; level packs)
23. **Heavier loads become a separate "Heavy loads" pack**, planned after the real-bridges pack (M18): longer spans, where convoys and the train matter; normal stars; optional sequel sites (a level-1-to-10 site with a heavier load and a "Start from your bridge" button). Record: `docs/acceptance/M17-parked.md`.
24. **M17 becomes "Replay (challenges and marks)"** for levels 1 to 10, keyed by level ID: at most one bonus challenge per level (M15's 10% rule); "gap to best" shown only with 3 stars and a cost above the level's engineer's cost; an engineer's mark for matching or beating that cost (a fixed figure per level, shipped as a small field); "load your best design" when you replay; one "More to try" list on the level note and result panel and one save key for these extras, ready for earthquake and wind to join later.
25. **M18 (the real-bridges pack) is not changed by this:** no ladder, condition, challenge or engineer's-cost fields; each level's engineer's cost and a candidate challenge are kept in its probe notes; the train is ordinary vehicle data.
26. **Level packs (M18, agreed 2026-12-17 to 19):** a pack registry with the main pack frozen at ten levels; no pack namespace in the save (level IDs unique across packs); a toolbar scoped to the pack's materials; stone with a small 20 kN pull as a stand-in for real masonry. Detail: `docs/acceptance/M18-real-bridges.md` and `docs/architecture/2026-12-level-packs.md`.
