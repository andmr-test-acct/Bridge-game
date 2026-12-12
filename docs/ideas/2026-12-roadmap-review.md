# Review of progress and what comes next (2026-12-12, second pass)

Written on `claude/sharp-babbage-wy341m` as a review for the user. It isn't criteria, and it changes nothing in `src/` or `tests/`. The first pass (in this file's git history) was mostly ideas. This pass checks them against evidence: the level data, `npm run probe`, the repository's settings, the vehicle code, and a look at the built game as a new player sees it. Anything still marked *probe* is a guess until it's measured.

## 1. What the second look changed

| First pass said | The evidence | Now |
|---|---|---|
| Start with sound and goals (M15) | Nobody but you can play the game. The repository is private and GitHub Pages is off (`has_pages: false`). Nothing has been tested on a new player | **First, put it in front of 3 to 5 people and watch them play** (§2) |
| Add pier placement for realism | The game's one pier decision has an obvious answer. On River crossing, the bridge without the pier costs 32% more ($6,809 against $5,142), which is past the ★★ line. Several "lessons" don't change the cheapest bridge (§4) | **First make the validation pipeline check that each level's lesson changes the answer.** Then add pier placement, designed with that check |
| "Beat the engineer" is a big new hook | ★★★ is already set at the optimiser's best × 1.05 or less (§12), so beating the engineer is only about 5% past ★★★ | **A small "platinum" mark,** not a headline feature |
| Share codes and a daily bridge rely on determinism | The vehicle physics uses `Math.sin`, `Math.cos` and `Math.atan2` (`src/physics/dynamic/vehicles.ts`, lines 264 to 406). JavaScript lets browsers compute these slightly differently, so the same design could pass on a laptop (Chrome) and fail on an iPad (Safari) | **Fix this before sharing or a daily challenge** (§3) |
| The process is costly | Lesson 6: choices about what you see and do were reversed after play-testing, again and again. Fun can't be written as criteria in advance | **Add a quick "try it first" lane for feel work** (§3) |
| Masonry (for arches) needs new physics | The static solver already handles members that work one way only (slack cables). Compression-only is the mirror image | **Cheaper than I said** (*probe* first) |

## 2. The biggest gap: no one else has played it

The game is well built and well tested, but you can't learn what makes someone **come back** without players. Everything in §5 is a guess until then.

- **Make it reachable.** Pick one:
  1. **Recommended:** publish only the built single file from a separate public repository (or as a GitHub release), so the source stays private.
  2. Make this repository public, and turn on the Pages deploy that's already written (`.github/workflows/deploy.yml`).
  3. Host it somewhere else (Netlify, itch.io).
- **Make it installable on the iPad:** a web app manifest and an offline service worker, so it opens full screen from the home screen and keeps its saves. Without this, "coming back" means finding a link again.
- **Choose a name.** "Bridge Builder" was already the name of a well-known freeware game from about 2000. Pick a name of your own before anyone else sees it. A name also gives the game a personality.
- **Watch 3 to 5 new players** play levels 1 to 5 without help. Note where they hesitate, what they say out loud, and where they stop. One afternoon of this beats any amount of guessing.
- **What a new player meets (from screenshots of the build):** level 1 shows about 17 controls (Select, Delete, Mirror, Grid, Force Analysis, Hint, Speed, Fit view, Undo, Redo, Clear and four materials) and a paragraph of instructions. That's a lot to read before the first fun moment.

## 3. Architecture and process

### 3a. Make the physics the same on every device (before sharing or a daily bridge)
- **The risk:** `Math.sin`, `Math.cos` and `Math.atan2` can differ in the last digit between Chrome (V8) and Safari (JavaScriptCore). The simulation runs thousands of steps, so a bridge right at its limit can pass on one and fail on the other. The optimiser also calibrates in Node (V8), while you play on Safari.
- **The fix:** compute the vehicle's angle with vectors (direction = difference ÷ length), which needs only `+ − × ÷` and `Math.sqrt`. All of those are exact in every engine. Or use one small trig function of the game's own.
- **The guard:** run the level references and a few fixtures in Playwright's WebKit as well as Chromium, and compare the results frame by frame. Run it only when files in `physics/` change.
- **Why it matters:** replays, share codes ("beat my $4,210"), daily scores, and the promise that ★★★ is always reachable all depend on it.

### 3b. Two lanes of work
- **The criteria lane (as now):** for physics, scoring, saves and anything another feature builds on. Correctness matters here, and the process works.
- **A new "try it first" lane:** for feel (sound, effects, onboarding, the pace of the tutorial). Build a rough version quickly behind a switch (for example `?lab=sound`), play it, keep or throw it away, and **then** write criteria for what you keep. That stops weeks of criteria for choices that play-testing reverses.

### 3c. Tidy-ups (still worth doing, lower priority)
- Split `src/app.ts` (`startApp`, about 380 lines in one function) and `src/game.ts` (a 750-line class) into a small sequence of screens with one controller each. Do it just before the level editor or the daily bridge, which add screens.
- Trim the tests: fold `tests/m13-updates/` and `tests/m14-updates/` into place. There are 86 browser test files; move checks that only read a number into logic tests.
- A cost model in one place (`core/costs.ts`), needed by §4.

## 4. Levels: make each decision real before adding more

### 4a. The levels teach less than the level table says
| Level | The lesson it claims | The evidence |
|---|---|---|
| Soft ground (4) | Anchors pull out, so keep it light | Its best cost is **$1,821, the same as First crossing's**. Lesson 1 found rock anchors gave no saving |
| River crossing (5) | A pier or a longer span? | Not buying the pier costs 32% more. The pier is always right |
| Cable stays (6) | Cables carry only tension | A wood-only deep truss beats ★★★ (kept as an easter egg) |

So most levels come down to "build a cheap truss". The challenge is the budget, not the level's idea. That's also why adding realistic variables alone won't help: **a variable is worth adding only if it changes the best answer.**

### 4b. A "lesson check" in the validation pipeline
AC-M11-07 already does this for the pier. Generalise it. Every level names its lesson and an alternative, and the optimiser checks two things:
- **The lesson matters:** ignoring it (no pier, no cable, a heavy design on soft ground) costs at least *X*% more, or fails.
- **It's still a choice:** where the level offers a trade-off, the other option is within *Y*% and under budget.

Then fix the levels that fail it, starting with Soft ground. The same check makes the level editor and a level generator safer later.

### 4c. Real bridges: by type and proportion, not by size
- Members are at most 2 m long, and the solver is built for about 200 joints. The canyon's 24 m already counts as "very long". So a real bridge can only be its **type and shape** (an arch, a cantilever, cable-stays), not its scale. Say "inspired by" on the bridge card.
- **Masonry** (cheap, heavy, strong in compression, no tension) gives arches. It's the mirror of the cable, so it's cheaper to add than I first said. *Probe* it on a 12 m arch.
- **A train** is a data entry. **A ship channel** (no building below a line) is a small schema and editor change.
- **Bridge cards** after you pass a level: the real bridge's name, year, span, and why it was built that way. They're cheap, they teach, and they give you something to collect.

## 5. Realism that changes decisions: piers and the "economic span"

This is the real engineering behind the decision you described:
- A longer span costs more **per metre**, because the bridge needs more depth and more material to carry its own weight. So the cost of the bridge itself rises faster than its length.
- Each pier has a cost that **rises with water depth** and with soft riverbeds.
- So the cheapest number of piers, and where they go, **depends on the riverbed**. Shallow water near the banks makes piers there cheap. A deep middle, or a ship channel, pushes them apart.

**As a mechanic:**
- the river has a depth profile, and the pier slots already record a bottom (`bottomY`);
- you drag a pier along the bed, and its price updates with depth;
- there's a ship channel where piers aren't allowed;
- then up to two piers.

**Design rule:** use the lesson check (4b) to tune each river so that 0, 1 and 2 piers all cost within about 10% of each other. That's when placing a pier becomes a puzzle instead of an obvious purchase. *Probe* how much longer the optimiser takes when it also searches pier positions.

**Later, real but bigger:** **foundations on soft ground** (a cheap footing or a dear pile, chosen per anchor). Also **building in stages**: real long bridges must stand up while they're half-built, with no props in deep water (the Forth Bridge was built out from its towers). Each stage must hold its own weight, which the static solver can check. It's realistic and new, but it's a big change to how you play, so it comes after the others.

**Still skip:** temperature, corrosion and lifetime cost. You can't see them while you build.

## 6. Fun, and a reason to come back (refined)

In rough order of value for the work:
1. **The first five minutes:** show only Road and Test on level 1. Bring in each tool on the level that needs it, with a short "new: Wood" moment. Each unlock is a small reward. Show the first click with an animated hand or ghost instead of a paragraph. *Check it with the new players from §2.*
2. **Sound** in code (Web Audio, works offline): clicks, creaks as stress rises, a snap, a splash, a tune when you pass. It's probably still the biggest gain in feel.
3. **The moment of failure** in slow motion, plus a small camera shake.
4. **Goals after ★★★:** challenges per level (no steel, fewer parts, low stress), using the objective registry, and the engineer's cost as a platinum mark.
5. **More to play:** 10 levels last about 1 to 2 hours. To keep people coming back, more levels matter more than more features. The validation pipeline is the asset here: it can verify generated levels. The **daily bridge** comes from the date's seed, is the same for everyone and works offline, with a streak count. It needs 3a first. *Probe* how long it takes to generate and verify one level: if it's too slow for the browser, make the year's levels at build time (terrain settings only, which are small).
6. **Showing off:** share codes for designs and home-made levels (needs 3a), and a sandbox mode where the load keeps getting heavier until the bridge breaks.
7. **A light frame:** a map where each bridge you finish joins two towns and traffic starts using it. It shows your progress and needs almost no writing.

## 7. Suggested order
1. **Get it played:** a name, a public build, installable on the iPad, 3 to 5 new players. Small and mostly not code.
2. **The "try it first" lane:** level-1 onboarding and unlocking tools, sound, the failure moment. Informed by step 1. Criteria come afterwards, for what you keep.
3. **Lesson check (4b),** and retune the levels that fail it.
4. **Pier placement and the economic span (§5),** with the cost model.
5. **Physics the same on every device (3a),** then share codes, the daily bridge and the sandbox's heavier loads.
6. **Bridges of the world pack (4c),** with masonry, a train, a ship channel and bridge cards.
7. **Later:** the screen split and test trim (3c, before the editor), the level editor, wind, building in stages.

M14 still needs your play-test and sign-off before step 2's code starts.

## 8. Decisions for you
1. **Get new players before new features?** **Recommended: yes.**
2. **How to publish:** **Recommended: the built single file only, from a separate public repository or a release.** Alternatives: make this repository public and turn on Pages; or itch.io or Netlify.
3. **A new name** before it's public? **Recommended: yes.** Would you like a short list?
4. **A "try it first" lane** for feel work, with criteria written after the play-test? **Recommended: yes.** It only applies to feel; physics and saves keep the criteria lane.
5. **Add the lesson check to the validation pipeline, and retune the levels that fail it** (Soft ground first)? **Recommended: yes.**
6. **Pier placement with depth-based prices and a ship channel,** tuned so that 0, 1 or 2 piers are close in cost? **Recommended: yes,** after decision 5.
7. **Make the physics the same on every device** before share codes or a daily bridge? **Recommended: yes.**
8. **Who is the game for?** This changes the priorities, so please say: (a) curious adults who like puzzles; (b) students learning structures (more Force Analysis, explanations and bridge cards); (c) your own family or friends (more sandbox and silliness); (d) something else.
