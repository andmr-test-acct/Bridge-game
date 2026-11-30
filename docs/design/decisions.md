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
