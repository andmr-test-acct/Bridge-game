# Review of progress and what comes next (2026-12-12)

Written on `claude/sharp-babbage-wy341m` as a review for the user. It is not criteria, and it changes nothing in `src/` or `tests/`. Every number about the physics here is a guess until it's probed (`npm run probe`).

## 1. Where the game stands

- **Built:** M2 to M14. That's the full MVP (10 levels, builder, Force Analysis, Test mode, replay, hints, explanations, validation pipeline, touch), plus usability fixes (M13) and visual polish (M14). M14 still needs your play-test and sign-off.
- **Size:** about 16,400 lines of source, about 43,000 lines of tests (323 files) and about 7,100 lines of docs.
- **What's strong:** the layers are clean. `core/`, `physics/`, `scoring/` and `validation/` never touch the DOM. The physics is deterministic. Levels are data. The hooks for most planned features already exist: `LoadModifier` (wind and other loads), the objective registry (challenges), `pack`, `difficulty` and `tags` (packs), seeded randomness (daily challenges), and the optimiser (budgets and stars).
- **What's thin for fun:** there's **no sound at all**, no goal after three stars, no reason to come back tomorrow, and no way to show anyone what you built. Levels use only the default objectives. Each river level has one pier slot at a fixed price (Heavy river: one slot at x = 10, $3,000).
- **What's costly:** the process. M14 (visual polish) took about seven planning chats plus five build slices. Tests outnumber code by about 2.6 to 1. A lot of them are browser tests tied to one milestone's layout (`tests/m13-updates/`, `tests/m14-updates/`). This is now the main brake on speed and on Actions minutes.

## 2. Architecture and refactoring

**Recommendation: no big rewrite.** The overall structure is sound. Do two targeted pieces of work, and do each one only just before the feature that needs it.

### 2a. Split the two "do everything" files (before the level editor or daily challenge)
- `src/app.ts`: `startApp` is one closure of about 380 lines. It holds the camera, dirty flags, framing, the ring pops, the layout and the render loop. Split it into a **render scheduler** (frames, dirty flags and caches), a **camera and framing controller**, and the **wiring**.
- `src/game.ts`: `Game` is a 750-line class. It mixes screen navigation, the state of a visit, hints and the guide, and Test-mode sessions. Split it into a small **screen and mode state machine** (menu → levels → build ⇄ analysis ⇄ test → result → replay) with one controller per mode. The level editor, sandbox and daily challenge each add a mode, and that's much cheaper with this in place.
- The split keeps the test hook's contract (`window.__bridgeTest`), so the acceptance tests shouldn't change. That's the safety net.

### 2b. Make the tests cheaper (do this soon: it pays back on every milestone)
- **Retire superseded copies:** fold `tests/m13-updates/` and `tests/m14-updates/` into place, and delete what they replaced.
- **Move behaviour down to logic tests:** where a browser test only checks a number that the game logic already knows, keep the logic test and drop the browser one. Keep a thin browser layer for layout, input and pictures.
- **A regression tier:** once a milestone is done, its browser tests become a smaller "still works" set. The full set runs only when files it covers change.
- **Lighter process for content:** a new level shouldn't need new acceptance criteria. The validation pipeline (§12) already proves that a level is solvable, calibrates it and checks its margin. Add a play-test checklist per pack, and keep full criteria for new *mechanics* only.

### 2c. Groundwork for the ideas below
- **A cost model** (`core/costs.ts`): today cost is `costPerMetre × length` plus a fixed pier price. Ideas 4a and 4b need cost to depend on the site (water depth, bed type, foundation type). One function that both the HUD and the optimiser call keeps them in step.
- **Materials that work only in compression** (masonry, for arches) and **zones where you can't build** (a ship channel). Both are small changes to the solvers and the level schema, but they touch the physics, so probe them first.

## 3. More levels, and real bridges

The schema already supports packs, so the main cost of new levels is design and balancing, not code.

### 3a. A "Bridges of the world" pack (recommended as the second pack)
Each level is **inspired by** a real bridge type at a real kind of site, simplified to 2D and scaled down (members are 2 m long at most). After you pass, a **bridge card** shows the real bridge: its name, year, span, and one sentence on why it was built that way. It's cheap to make, it teaches, and it gives you something to collect.

| Idea | Real-world example | New thing it needs |
|---|---|---|
| Stone arch | Roman aqueducts and old stone bridges | Masonry: cheap and heavy, strong in compression, **no tension** |
| Warren or Pratt truss railway bridge | 19th-century railway trusses | A **train** (a long, heavy vehicle that's just a data entry) and a strict sag limit |
| Cantilever | The Forth Bridge (Scotland) | Building out from the towers, and a tight middle span |
| Cable-stayed | The Millau Viaduct (France) | Tall towers (a "tower" anchor or material) |
| Suspension | The Golden Gate | Main cables and hangers, with a ship channel underneath |
| Bascule or lifting bridge | Tower Bridge (London) | Moving supports (the `LoadModifier` "moving supports" in §10) |

Names of real bridges are facts, so using them is fine. Keep the art your own (the M14 style), not copies of photos.

### 3b. Other cheap ways to add levels
- **Variants of the existing 10** using `LoadModifier`: "windy" and "stormy" tiers (§10). These reuse the terrain and need wind built first.
- **Breathing-room levels** (backlog): easier ones between the hard ones.
- **The wide gap where cables are essential** (backlog): a natural part of the cable-stayed level above.
- **Aim for:** 3 packs of 10 levels, then let the level editor and the daily challenge supply the rest.

## 4. Variables that make it more realistic

**Rule of thumb:** add a variable only when it creates a **visible trade-off you can see while building**. Introduce it alone in one level, then mix it with the others. Too many variables at once makes the game feel like homework.

### 4a. Piers you place yourself (recommended first: it's what you described)
This grows the "Richer piers" backlog item into a proper mechanic:
- **A riverbed profile:** the level gives the river's depth across the span. A pier's cost rises with depth (the slot data already has `bottomY`), so shallow water near the banks is cheap and the middle is expensive.
- **A pier zone instead of a fixed slot:** you drag the pier anywhere in an allowed stretch, on the grid, and the price updates as you move it.
- **A navigation channel:** a band where no pier (and no structure below a clearance line) is allowed. That forces a longer middle span, like real rivers with shipping.
- **Bed type:** rock (normal price), or silt (dearer, because the pier needs deep piles).
- **Then possibly more than one pier,** each with its own price.
- **Physics:** easy, because a pier is just an anchor. **The work** is in the UI, the cost model (2c), and the **optimiser**, which now has to search over pier positions too. Probe how much longer calibration takes.

### 4b. Choosing foundations on soft ground
Today soft soil has a fixed pull-out limit. Instead, let you **choose per anchor**: a cheap shallow footing (low limit) or a pile (dearer, high limit). It turns a hidden limit into a decision.

### 4c. Others, roughly from most to least worthwhile
1. **Sag (deflection) limit:** a bridge that passes but sags too much loses a star. `PeakDeflection` is already a planned objective. It's realistic and easy to show.
2. **Wind** (§10): already planned. It makes deep, thin designs risky.
3. **Traffic:** several vehicles at once, braking, a train. Mostly data entries.
4. **Clearance for ships or a road underneath:** a no-build zone. Cheap, and very real.
5. **Materials with trade-offs:** masonry (3a) and possibly a high-strength steel that's light but expensive.
6. **Skip for now:** temperature, corrosion, maintenance and lifetime cost. They're realistic but invisible while you build, so they add reading, not fun.

## 5. Making it fun enough to come back to

The core is already good: build, test, watch it fail, understand why, fix it. The gaps are feel, goals, a reason to come back, and something to show off. None of these need photorealism.

### 5a. Feel (cheap, big effect)
- **Sound, made in code with Web Audio** (it works offline in the single file): a click when you place a member, wood and steel creaking as stress rises, a snap when a member breaks, a splash, a short tune when you pass. This is probably the **biggest feel improvement per hour of work** left. It needs a mute toggle, and it must respect reduced motion and quiet settings.
- **The "extra visual effects" backlog:** a small camera shake on a heavy failure, dust behind the wheels, a pier dropping into place.
- **Slow motion at the moment of failure:** the replay already has slow motion; play the first break in slow motion automatically.
- **Faster retries:** one key or tap from failure back to building, with the camera where you left it.

### 5b. Goals after three stars
- **Challenges per level** (the objective registry exists): no steel, fewer than N parts, peak stress ≤ 70%, no hints. Each one ticks a box on the level card.
- **"Beat the engineer":** the optimiser already finds a cheap design for every level. Show its cost as the target, and give a gold badge for matching or beating it. Few bridge games can do this, and this one already has it.
- **Personal bests:** your cheapest, lightest and least-stressed designs, kept side by side (the "Design gallery" in §11).

### 5c. A reason to come back tomorrow
- **A daily bridge:** a level generated from the date's seed and checked by the validation pipeline, the same for everyone, and offline. Keep a streak count. This is the strongest proven habit-forming feature, and §11 already planned for it.
- **A light campaign map:** each bridge you finish connects two towns on a map, and traffic starts using it. This gives you progress you can see, with almost no story writing.
- **Unlocks:** new vehicles (a bus, a train, a fire engine) and cosmetic paint colours or flags for your bridges, earned by stars and challenges.

### 5d. Creativity and showing off
- **Sandbox with silly loads:** choose any vehicle, or a "how much can it take?" mode that makes the load heavier until something breaks. Your score is the biggest load it held.
- **Share codes:** a design (or a home-made level) as a short code or URL. The deterministic physics means your friend sees exactly the same crossing. "Beat my $4,210 on The canyon" needs no server.
- **The level editor** (§11): once the mode split (2a) is done, it reuses the builder.

### 5e. Find out what actually works
- **Play-test with someone new,** not only yourself. Watch where they stop playing.
- **Local, private stats:** count attempts per level, time to first pass, and where people give up. They stay in `localStorage` and are shown only to you. That tells you which levels are too hard, without any tracking.

## 6. Suggested order

Each step is a milestone split into slices of about 6 to 8 criteria, as now.

1. **M15 Feel and goals:** sound, the failure slow-motion and camera shake, challenges per level, and "beat the engineer". These mostly use hooks that already exist, and they have the biggest effect on fun for the least work.
2. **Test-suite trim (2b),** alongside M15 in its own chat. It makes every later milestone cheaper.
3. **M16 Pier placement and foundations (4a, 4b),** with the cost model (2c). This is the realism you asked for, built as a mechanic.
4. **M17 Bridges of the world pack (3a),** with masonry, the train, the ship channel and bridge cards. It uses M16.
5. **Architecture split (2a),** then **M18 Daily bridge, sandbox and share codes.**
6. **Later:** wind and its level tiers, the level editor, and the campaign map.

## 7. Decisions for you

1. **Sign-off on M14:** play-test it and mark it done before anything new starts? **Recommended: yes**, so that new work starts from a settled base.
2. **What comes next:** M15 "Feel and goals" (sound, challenges, beat the engineer) first, or start with the realism of pier placement (M16)? **Recommended: M15 first.** It makes every later level more fun, and it's cheap. Alternatives: M16 first; or both in parallel in separate chats.
3. **The test-suite trim and lighter process for levels:** do them now? **Recommended: yes**, in a separate chat on its own branch, alongside M15.
4. **The real-bridge pack:** keep the real names on the bridge cards (for example "Inspired by the Forth Bridge, 1890")? **Recommended: yes**, on cards only. Level names stay your own.
5. **Variables to skip:** leave out temperature, corrosion and lifetime cost for now? **Recommended: yes.**
6. **Where this goes:** turn the chosen items into backlog rows in `docs/REQUIREMENTS.md` §16, in the planning chat? **Recommended: yes**, once you've chosen.
