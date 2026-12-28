# The backlog table from REQUIREMENTS §16, to 2026-12-28

Not current: the live list is the backlog board (`CLAUDE.md`, "The backlog"). Kept for its longer notes. Grep for an item; don't read it whole.

## Where each row went

| Row | Card |
|---|---|
| Mirror tool rework | B-047 |
| Labels toggle (key L) | B-062 |
| Overlapping kN labels | No card: accepted, and improved by M13 |
| Richer piers (post-MVP) | B-054 |
| Replay: scrubbing during a live run (post-MVP) | B-058 |
| Replay: watch the last test from Build (post-MVP) | B-057 |
| Breathing-room levels (post-MVP) | B-051 |
| A wide-gap level where cables are essential (post-MVP) | B-052 |
| Marsh's soil lesson has gone soft (M15 lesson check) | B-035 |
| Accessibility (post-MVP) | B-046 |
| Vehicle variations (post-MVP) | B-059 |
| Camera follows wreckage into deep gaps (post-MVP) | B-060 |
| Extra visual effects (post-MVP) | B-061 |
| Hints: a "joints only" step (post-MVP) | B-049 |
| Manual iPad checks for M12, M6, M7 and M8 | B-006 |
| Save resilience (independent review S1, S2) | No card: built as M21 |
| Sandbox of cleared levels (independent review U7) | No card: built as S1 |
| Save export and import (independent review S3) | B-056 |
| Backward replay speed (independent review R1) | No card: built (AC-M19-24 to 28) |
| Long-span performance baseline (independent review R2) | B-081 (the repeat) |
| Pre-built roads or a separate Learn to play level (independent review U1, U2) | B-048 |
| Force Analysis: show the most stressed piece (independent review U5) | B-050 |
| Construction legality checked the same way everywhere | B-026 |
| "Ringed joints" message when no joint is ringed | B-018 |
| More vehicles and loads (idea, the user) | B-044, B-075 |
| A disaster menu (was: more weather than earthquakes and snow) | B-031, B-033, B-074 |
| Improve a famous bridge (idea, the user) | B-041 |
| Win panel covers River crossing's pier on the iPad, with hints used | B-017 |

## The table, unchanged

**Backlog** (logged for later; each gets criteria when it is scheduled):
| Item | Logged | Notes |
|---|---|---|
| Mirror tool rework | 2026-11-18, kept out of M12 on 2026-11-21 | You don't like how the M3 mirror tool works, and it's awkward on the iPad. Start by agreeing what it should do (for example: mirror the whole design on demand, show the mirrored preview while placing, or make mirroring a selection action), then write criteria. The code is contained in `Editor.addMember`, covered by AC-M3-20 and AC-M3-21 |
| Labels toggle (key L) | 2026-11-20 | Optional extra: show every member and joint ID. Review at the end of the MVP |
| Overlapping kN labels | 2026-11-20 | Force labels can overlap a little at a busy joint in the free body diagram. Accepted for now. *2026-11-30:* M13 stops them overlapping in free body diagrams (AC-M13-17) |
| Richer piers (post-MVP) | 2026-11-21 | M6 uses one pier slot per river level, bought by tapping its outline. Later options to consider: **several possible pier slots**, of which the player picks at most one (adds a placement decision); and **piers as a building material**, drawn anywhere on the riverbed (most freedom; needs new physics and level-design rules) *2026-12-16:* M16 (draft) takes the first option, with several slots priced by depth and no cap: prices decide |
| Replay: scrubbing during a live run (post-MVP) | 2026-11-21 | Drag the timeline back while a test is still running, like rewinding live TV. M7 only replays a run after it has finished |
| Replay: watch the last test from Build (post-MVP) | 2026-11-21 | A "watch the last test again" button after you've gone back to building. In M7 the replay is offered only on the result panel |
| Breathing-room levels (post-MVP) | 2026-11-29 | As more levels are added after the MVP, insert easier levels between harder ones to give the player a break. Difficulty is a rating that can repeat or dip between packs, and level order is a separate list, so this needs no schema change |
| A wide-gap level where cables are essential (post-MVP) | 2026-12-01 | Cable stays (level 6) can be beaten with wood alone, by a deep truss ($5,604, under the ★★★ line; found in play-testing). That is kept as an easter egg. Add a later level that looks like Cable stays but is too wide for a wood-only bridge, so cables are essential. Probe its numbers (span, anchor heights, budget, star lines) when it's planned |
| Marsh's soil lesson has gone soft (M15 lesson check) | 2026-12-16 | Fresh optimiser runs give Marsh $5,178 on soil against $4,728 on rock anchors (+9.5%, just under the 10% threshold; the stored results still say 21%). `npm run lessons` reports it as a narrow fail. Probe a slightly softer soil or anchors placed further back when it's next looked at |
| Accessibility (post-MVP) | 2026-11-30 | A broader accessibility pass: colour-blind safety for the physics colours (stress bands, tension and compression, the guide's materials), for example patterns or labels as well as colour; text size and contrast; keyboard and screen-reader use of the panels. Not part of M14's visual polish |
| Vehicle variations (post-MVP) | 2026-11-30 | Several designs and colours within each vehicle type (cars, trucks, heavy trucks), beyond the one colour per type planned for visual polish |
| Camera follows wreckage into deep gaps (post-MVP) | 2026-11-30 | On deep canyons the floor is below the normal view; M14 shows a depth haze and a dust puff rising from below instead. Later, optionally let the camera follow wreckage down after a failure, then return |
| Extra visual effects (post-MVP) | 2026-11-30 | The design brief's nice-to-haves, left out of M14: a pier dropping into place when bought, dust behind the wheels, ambient birds and fireflies, and a small camera shake on a heavy failure |
| Hints: a "joints only" step (post-MVP) | 2026-11-21 | Show the solution's joint positions as dots, without members, as a puzzle-like hint before the partial solution (hint 3 in M8) |
| Manual iPad checks for M12, M6, M7 and M8 | 2026-11-21 | M12 and M6 were marked done without a tablet. Run M12's five manual checks and M6's touch check on a real iPad (Safari) and the laptop trackpad when possible, and log anything found |
| Save resilience (independent review S1, S2) | 2026-12-21 | Saved `best` and `last` designs are not checked before use (a bad one can throw when the level opens); one malformed level record, or a save from a newer version, moves the whole save aside (`parse()` in `src/storage/progress.ts`); a write that fails mid-session isn't shown (AC-M6-17 reads `available` once). Deferred by the user (limited preview). Bring back with the sandbox of cleared levels, M17, player profiles or any save change |
| Sandbox of cleared levels (independent review U7) | 2026-12-21 | Open a cleared level in the sandbox from your saved bridge, just the road, or empty. Never changes stars, unlocks, hints or saved designs. Plan with or after M17 (which loads your best design); needs save resilience first. Later decisions: do assisted passes count, an optional budget, other materials and vehicles. No terrain editor |
| Save export and import (independent review S3) | 2026-12-21 | Whether progress survives a renamed or moved file is browser-dependent: check in the next play-test. Export and import only if friends want to carry progress across versions. No accounts or backend |
| Backward replay speed (independent review R1) | 2026-12-21 | **Decided 2026-12-23:** draw backward seeks from the frames `TestSession` already keeps, as a small slice of its own. **Moved forward the same day:** before M18b2. **Ready to build** from `claude/replay-fix-plan`; not built. Criteria approved and tests written the same day (AC-M19-24 to 28; revises AC-M7-01, 02, 14 and 15 and AC-M9-19; record in `docs/ideas/replay-fix-criteria.md`). It doesn't wait for the file size limit. Today a step back on Last crossing takes about 0.5 s on a laptop, 1.6 s with the CPU slowed 4 times (`docs/ideas/2026-12-long-span-baseline.md`) |
| Long-span performance baseline (independent review R2) | 2026-12-21 | **Done 2026-12-23:** `docs/ideas/2026-12-long-span-baseline.md`. Repeat it after M18d1. Not yet tried on a real tablet. AC-M18-43 covers drawing on the largest pack level |
| Pre-built roads or a separate Learn to play level (independent review U1, U2) | 2026-12-21 | Only if the play-test after M19b shows the guided Level 1 and "Lay road" aren't enough. Pre-built roads touch the level schema, saves, Clear, hints, calibration, known designs and fingerprints |
| Force Analysis: show the most stressed piece (independent review U5) | 2026-12-21 | A button that highlights the most stressed piece for the chosen load case. After M19b |
| Construction legality checked the same way everywhere | 2026-12-22 | **Investigate first; no fix agreed.** The rules for what a player can build (member length, allowed materials, build area, duplicate members, bought piers) are applied unevenly. **Checked:** the editor's edits, and the level schema (`checkReference` in `src/core/level-schema.ts`) for a level's reference and stored calibration designs, so level validation covers those. **Not checked:** `npm run probe` (a length warning is planned: `docs/ideas/codex-probe-length-prompt.md`); known designs (`parseKnown`, `knownDesignCost`) and the optimiser's starts from them (its own moves do check length); and saved designs, which `Editor.restore` takes as they are (see Save resilience). Questions: one shared check in `src/core/`, or several; refuse, warn or repair in each place, above all for a player's save; whether any stored design would fail; what must be recalibrated. The margin check's nudged trials move joints on purpose, so they must stay exempt. Found through the false $9,103 viaduct result |
| "Ringed joints" message when no joint is ringed | 2026-12-22 | **After M19b.** When a design's cables never settle (AC-M18-45), Force Analysis says it isn't stable and that "The ringed joints can move freely", but no joint is free, so none is ringed. Give that case its own wording. UI text only; the solver's result stays as it is. Found while building AC-M18-45 |
| More vehicles and loads (idea, the user) | 2026-12-24 | **An idea, not a commitment; campaign, sandbox or both isn't decided.** For example a monster truck, or a plane landing on the bridge. **Heavier or odd-shaped vehicles are small jobs:** a weight, axle positions and a drawing (`src/core/vehicles.ts`, `src/render/vehicle-looks.ts`). To be more than "a heavier truck" each needs its own axle pattern. **A plane that lands is new physics:** today every vehicle drives on from the bank at a set speed, so nothing can come down on the road part-way, hit it or brake. A plane that only taxis across would fit today's rules. Suggested: sandbox first, best ones as campaign challenges later. See also "Vehicle variations" |
| A disaster menu (was: more weather than earthquakes and snow) | 2026-12-24 | *Revised 2026-12-25 (the user, in the sandbox chat):* **both modes start in the Sandbox,** and its lane leads; disasters may come back to campaign levels later. What follows is the earlier plan. **Direction decided by the user in the weather chat, 2026-12-24; no criteria, not scheduled.** Details and measurements: `docs/ideas/2026-12-disaster-menu.md` on `claude/weather-research`. **Two modes:** "Destroy it" in the sandbox first (turn a disaster up until the bridge falls; no stars), then "Survive it" in the campaign (fixed, checked challenges on passed levels). **Order** (updated the same day, reported by that chat): earthquake; ice storm; rockfall, with a meteor as its top setting; tornado; fire, which replaces corrosion. Hurricane and ship wait for M18d; flood is last. **The user approved the "Destroy it" trial** (version 3, `trial-7.patch`, reported by that chat, 2026-12-24), with fire and a giant monster in it; the monster has no place in the order yet. Next: detailed criteria in a planning chat, with the file size as the first question: about 28 KB of untrimmed trial code, on top of the earthquake's 13.1 KB, with some overlap. Size is the limit: earthquakes alone are 15 to 17 KB, the others are guesses |
| Improve a famous bridge (idea, the user) | 2026-12-24 | **An idea, not a commitment.** You're given a finished bridge modelled on a real one (for example the Golden Gate), and a few challenges to improve it: carry more, cost less, survive an earthquake. **Suspension (M18d2, AC-M18-41) already has the Golden Gate as its bridge card,** and a complete reference bridge at game size (a 32 m gap; the real main span is 1,280 m). **It could answer the open M17 question** of challenges on the real-world bridges, and uses what M17b needs anyway (a challenge that opens with a bridge in place). **It can be tried without M18d:** the cheapest known Stone arch fails under a truck, and one that carries it costs 9% more (`docs/ideas/2026-12-m17-slim.md`). Open: showing a finished bridge gives away a solution of that level, so it should come after you've passed it |
| Win panel covers River crossing's pier on the iPad, with hints used | 2026-12-24 | **Not caused by M17a; the user agreed to leave it for later.** After a pass of River crossing with hints used, at 1024 × 768, the win panel is 143 px high and covers 4.1 px of the foot of the bought pier (AC-M20-34 allows 1 px). Without hints it's clear. `tests/acceptance/m17/win-panel-fit.spec.ts` uses no hints on that level: put them back with the fix |
