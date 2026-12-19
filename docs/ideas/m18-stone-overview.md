# Stone bridges in the "Bridges of the world" pack: decisions, problems and the current plan

Written 2026-12-19 for a fresh chat (the Stone arch difficulty discussion). Everything here comes from `docs/acceptance/M18-real-bridges.md` (approved criteria, with "Probed" notes), `docs/BUILD-SESSION.md` on the M18a2 build branch (`claude/optimistic-einstein-rob42w`) and `docs/ideas/m18-bridge-facts.md`. Numbers marked *probed* were measured with `npm run probe` and `optimize-level`; nothing here is a guess unless it says so.

## 1. The idea and why stone is special

- The pack has nine levels, each inspired by a real bridge type; two are stone: **level 1 Stone arch** (card example Alcántara, Spain) and **level 3 Stone viaduct** (Charles Bridge, Prague). A third stone-themed level (Brooklyn Bridge, stone towers with steel cables) is a backlog item, M18e, not scheduled.
- You said real stone bridges were chosen for **longevity, not cheapness**. That settled two things: **stone levels offer no wood and are not compared with wood**, and **stone costs more than wood** ($70/m against wood's $50/m).
- Stone is **strong when squeezed, weak when pulled**. The lesson is "shape the stone so it is squeezed" (an arch).

## 2. The decisions, in the order we made them

| Date | Decision | Why / what changed |
|---|---|---|
| 12-17 | Stone is a new material with its own look (mortar lines), not a re-skin of wood | Early pass 1 design: tension 0, compression 200 kN, 150 kg/m, $30/m, 2 m long |
| 12-17 | **D5**: a one-way "stone can't pull" member, like a cable in reverse, with a sturdier solver loop | Idea: in the static solver stone that would pull goes slack, like a cable that would push |
| 12-17 | **D6**: you build **below the road** on the Stone arch | An arch springs from ledges below the road |
| 12-17 | **Q1 (b)**: no wood on stone levels, no wood comparison, no lesson check | Your longevity reasoning; tentative until stone was probed |
| 12-17 | Stone's price: first $30/m, then **$70/m** | $30 let the cheapest "stone arch" be built in wood; you said stone must cost more |
| 12-17 | **Q6 (a)**: stone gets a **small tension strength** (20 kN) as a stand-in | The no-pull stone is impossible here (section 3) |
| 12-17 | **Car only** on the Stone arch ("part of the learning") | A truck needs about 30 kN of stone pull and a very narrow design |
| 12-18 | The **symmetric $2,974 arch** is the reference; the optimiser's lopsided $2,744 design is only a known design | The lopsided one uses the road as a tie and hides the lesson |
| 12-18 | **Stone viaduct**: 18 m, three 6 m arches on two piers, a car | One long arch is impossible; piers are the lesson |
| 12-19 | Build: unshown materials are removed from the toolbar on pack levels, not just hidden | Build chat decision, recorded in its "Build record (M18a2)" |

## 3. The big problem: a true no-pull stone is impossible in this game

Your question: "Stone bridges are very common historically. What is preventing them from working in our example? Is that because we are only using straight blocks?" The answer, from probing:

- The game is a **pin-jointed truss**: members carry only push or pull along their length, and joints are pins with no thickness. There is no bending or rotation anywhere in `src/physics`.
- A real arch stays up because the blocks have **thickness**, the road has **fill** above them, and **friction** holds them. A pin-jointed ring stands for **one** load pattern only; a moving car (or a truck about as heavy as the whole bridge) changes the pattern and the ring folds.
- Probed: about **5,000 Road-and-Stone designs** with zero tension (rings, posts, X braces, thick arches, a road 3 to 10 times heavier as fill, a car at 12 m, a truck at 8 and 6 m): **none won**. With the car and zero pull, **5,552 designs, none won**.
- Option (d), **bending stone** (real thickness), would be a new physics milestone of its own: my estimate (not probed) was 3 to 4 slices and 15 to 25 criteria, high risk, because it adds a rotation unknown, a determinism proof across Node, Chromium and WebKit, Force Analysis moments, and more.
- You chose **(a)**: stone **pulls up to 20 kN** (about a third of wood's 60 kN), as a stand-in for thickness, fill and grip. The solver and simulation are untouched. If bending is ever added, stone goes back to zero pull and these levels are re-probed.

## 4. What the physics gave us at each stone strength (probed, car, 12 m, Road and Stone only, building below the road)

| Stone pull | Robust designs found |
|---|---|
| 0 kN | none (5,552 tried) |
| 10 kN | 0 |
| 15 kN | 8 |
| **20 kN (chosen)** | **27** |
| Truck at 20 kN | none; 1 design at 25 kN (springing at −2 m only); 4 at 30 kN, 1 of them at springing −1.5 |

So at 20 kN the car has room, but only because the designs sit in a narrow family: a ring springing about 1.5 to 2 m below the road. Stone's **2 m maximum member length** limits how deep a ring can spring and how long a post can be.

## 5. The current plan for stone in the pack

**The material (AC-M18-09 to 12), built in M18a2:** name "Stone" (`masonry`), tension 20 kN (a target, plus or minus 5), compression 200 kN, EI 80, 150 kg/m, **$70/m**, 2 m, look `#c2b49c` with mortar lines. Nothing under `src/physics/` changes (a test guards this). Two new diagnosis cards, "Stone is weak when pulled" and "A stone piece was crushed", never mention wood or steel.

**Level 1, Stone arch (AC-M18-13, difficulty 3):** 12 m gap, rock banks, springing ledges 1.5 m below the road at each end, **build below the road only**, Road and Stone only, **a car**, budget **$4,000** (stars $3,440 and $2,880).
- Reference (the symmetric arch): 13 joints, 28 members, **$2,974**, two stars, road at 62%, the stone most pulled at 10 kN of 20; wins at 5.52 s; robust.
- Known designs: $2,744 (the optimiser's best, lopsided, uses the road as a tie), $3,409, $3,849, $4,254 and $4,797 (the last two are over budget).
- Wrong attempt: a stone truss under the road ($3,508): the bottom chord would need 654% of stone's pull; the card says stone is weak when pulled.
- Hints: 1 "Stone holds well when it is squeezed, but only a little when it is pulled. Build an arch below the road, from ledge to ledge." 2 "Rest the road on short stone posts standing on the arch, and brace the panels near the banks. The top of the arch can touch the road." Hint 3 shows the first third as a guide, hint 4 the solution.
- No lesson-check row; the lesson is taught by the wrong attempt and its card.
- **The level's grid is 0.5 m, but the reference's ring heights (−0.75, −0.5, −0.25 m) need the 0.25 m grid.** The manual check says "you find the 0.25 m grid when you need it". This is a likely contributor to "needs more precise placement" (my reading, not confirmed).

**Level 3, Stone viaduct (AC-M18-19, difficulty 4), in M18b1 (tests not yet written):** 18 m, two pier slots at 6 and 12 m ($1,700 each), a car, Road and Stone, budget $11,900 (stars $10,300 and $8,700). Reference: three 6 m arches on both piers, 29 joints, 72 members, **$9,288**, two stars. **Probed: no pier, or one pier, gives no design at all**; both piers work. Lesson rows "Short arches need piers" and "One pier is not enough". Wrong attempt: one long arch, $6,676, the road crushed at 0.75 s under its own weight; today's "road was overloaded" card already suggests a pier. Charles Bridge is the card; its "why" is still to source.

**Other pack levels using stone material:** none. M18e (Brooklyn-style stone towers) is backlog.

## 6. Play-test feedback so far (the user, 2026-12-19, on M18a2)

1. **Stone looks like grey wood, not stone.** The design-reviewer wrote three directions and a guide colour: `docs/design/m18a2-stone-look.md`, mock-ups in `docs/design/mockups/m18a2-stone.html`. **Decided 2026-12-19 (the user): Direction B** (irregular courses, about +200 to +250 bytes, about 50 over the 319,000 target), the cream guide `#f6f0e2` for stone, guide core stays 3 px for all materials, and a hint-button wording change (exact wording to be proposed in the difficulty session). The user is OK with raising the size limit for this, but **size changes are on hold** because another planning chat is also changing size; the 319,000 target and the 370,143 limit stay as they are for now.
2. **The Stone arch is hard** (the user, 2026-12-19, in their own words, recorded for the difficulty session; nothing is solved yet):
   - **Placement needs a lot more precision** than the other materials.
   - **The arch shape is simple to understand but tricky to design.** The user says this could be a mental block: they are not used to stone bridges looking like the triangulated structures of wood or steel bridges.
   - **For the same reason, stone "pulling" did not make sense** to them. A real stone bridge is not thought of as holding any pull, so the 20 kN stand-in (section 3) reads as odd.
   - Possibly related, from the build chat's reading (not confirmed): the level opens on a 0.5 m grid, but the reference's ring heights need the 0.25 m grid (section 5).
   - Instruction: do not solve these in the M18a2 chat; they are the topic of a separate difficulty session.
3. **Hint 3 seemed to load nothing**: the build chat could not reproduce it, and the design-reviewer confirmed the likely cause: the guide turns on at once, but on an empty canvas only thin dark dashes show (stone's guide colour is 1.05:1 against the beige build area), and pressing "Show guide" again turns it off. The user has not yet said what was on screen.

## 7. Levers for the difficulty discussion (not decisions; none probed except where stated)

- **Grid:** make the Stone arch open on the 0.25 m grid, or move the reference's heights to the 0.5 m grid (probe whether a robust design exists at 0.5 m; the probe so far searched the 0.25 m grid).
- **Stone's pull strength:** 25 or 30 kN widens the room (15 kN gave 8 designs, 20 kN gave 27; 25 and 30 kN with the car are not yet counted) but makes stone less "weak when pulled".
- **Span:** a shorter first stone level (8 or 10 m, not yet probed) before the 12 m arch; the viaduct would stay at 18 m.
- **Hints:** an earlier or larger guide (hint 3 shows 11 of 28 members); a clearer hint about the grid; a better guide colour.
- **Difficulty rating and order:** Stone arch is rated 3 and is level 1 of the pack, while the stone lesson is the hardest design problem the pack has. It could move later (the order and difficulty-never-goes-down rule are in the pack plan), or a gentler level could come first.
- **Budget and stars:** budget $4,000 is 1.46 times the best known $2,744; a looser budget does not make the design easier to find, only the star targets.
- **Vehicle:** the car is the lightest vehicle in the game; there is no lighter option.
- **Everything touching the physics is out of scope** unless you choose option (d) (bending stone), a separate milestone.

## 8. Constraints to keep in mind

- Approved criteria and tests change only with your agreement, marked "Revised YYYY-MM-DD". The criteria IDs never change.
- Size: the single file is **318,830 bytes** against a 319,000 target (limit 370,143); only 170 bytes spare until you raise it.
- The M18a2 build is on branch `claude/optimistic-einstein-rob42w` (not merged to `main`); the criteria and tests are on `main` (PR #55).
- Never write the designs of levels 9 and 10 (the-canyon, last-crossing).
- Probe before you promise: `npm run probe -- --level-file <file> --design <file> --margin`; the Stone arch draft is `src/levels/world/stone-arch.json` on the build branch, and the known designs are `tests/fixtures/known-designs/stone-arch.json` there.
