# Review of progress and what comes next (2026-12-12, third pass)

Written on `claude/sharp-babbage-wy341m` as a review for the user. It isn't criteria, and it changes nothing in `src/` or `tests/`. The first pass (in this file's git history) was mostly ideas. The second pass checked them against evidence: the level data, `npm run probe`, the repository's settings, the vehicle code, and a look at the built game as a new player sees it. Anything still marked *probe* is a guess until it's measured.

**Third pass (the user's direction, 2026-12-12): private use for now.** The game is for you, and for family you choose to share it with. Going public (a new name, a public repository or Pages, strangers as players) comes later. This pass changes §2, §6, §7 and §8 to match. §3 to §5 stand as they were, apart from small notes.

**What private use changes:**
- **You are the main player.** You asked for realism (real bridges, pier costs), so that moves up the order.
- **Family members are the new players to watch.** They need an easy way to get the game onto their devices, and their own saves.
- **Who it's for (the user, 2026-12-12):** adults and teenagers are the main players, so the puzzle depth, the realism and competing with each other matter most. Younger children enjoy the visuals and the mechanics (building, driving across, watching it collapse) without needing the physics. They're served by a playground (the sandbox, improved), not by making the levels easier.
- **Comparing with each other** ("beat my $4,210") is the natural reason to come back, more than daily streaks with strangers.

## 1. What the second look changed

| First pass said | The evidence | Now |
|---|---|---|
| Start with sound and goals (M15) | Nobody but you can play the game. The repository is private and GitHub Pages is off (`has_pages: false`). Nothing has been tested on a new player | **First, make it ready for family and watch one or two of them play** (§2, third pass) |
| Add pier placement for realism | The game's one pier decision has an obvious answer. On River crossing, the bridge without the pier costs 32% more ($6,809 against $5,142), which is past the ★★ line. Several "lessons" don't change the cheapest bridge (§4) | **First make the validation pipeline check that each level's lesson changes the answer.** Then add pier placement, designed with that check |
| "Beat the engineer" is a big new hook | ★★★ is already set at the optimiser's best × 1.05 or less (§12), so beating the engineer is only about 5% past ★★★ | **A small "platinum" mark,** not a headline feature |
| Share codes and a daily bridge rely on determinism | The vehicle physics uses `Math.sin`, `Math.cos` and `Math.atan2` (`src/physics/dynamic/vehicles.ts`, lines 264 to 406). JavaScript lets browsers compute these slightly differently, so the same design could pass on a laptop (Chrome) and fail on an iPad (Safari) | **Fix this before sharing or a daily challenge** (§3) |
| The process is costly | Lesson 6: choices about what you see and do were reversed after play-testing, again and again. Fun can't be written as criteria in advance | **Add a quick "try it first" lane for feel work** (§3) |
| Masonry (for arches) needs new physics | The static solver already handles members that work one way only (slack cables). Compression-only is the mirror image | **Cheaper than I said** (*probe* first) |

## 2. Ready for family (private)

Family members are the first players other than you. What they need:

### 2a. A private way to get the game
Pick one. Neither makes the source public.
1. **Send the single file** (`npm run build:single` makes one `.html` that works offline). It costs nothing and works well on a laptop. **On the iPad it's uncertain:** a file opened from the Files app may show only a preview that doesn't run the game or keep saves. *Check this on your iPad first.*
2. **An unlisted link with a password** on a free host for static pages (for example Netlify, Cloudflare Pages, or a restricted itch.io page). On the iPad it can be added to the home screen, and it keeps saves. It needs an account there, and you upload the single file (by hand or from CI).

GitHub Pages isn't an option while the repository is private: it needs a public repository or a paid plan, and a Pages site is public anyway. That stays in "later".

Once the game is at a link, **make it installable** (a web app manifest and an offline service worker). It then opens full screen from the home screen and works without a connection. That matters on a family iPad.

### 2b. Players on a shared device
Saves are one record per browser (`bridge-game.progress` in `src/storage/progress.ts`). If two people play on the same iPad, they share one set of stars and overwrite each other's designs. **Add simple player profiles:** pick your name on the menu, and each name gets its own progress. It's small, and it uses the versioned save format that already exists.

### 2c. A playground for younger children
The menu already has a Sandbox. Make it a playground that needs no reading:
- an unlimited budget, all materials, and big, picture-first buttons;
- fun vehicles to pick from (a bus, a fire engine, a train, a monster truck) by tapping pictures;
- a "heavier and heavier" button that keeps adding load until something breaks;
- the collapse as the show: sound (§6), slow motion, splashes and wreckage.

Adults and teenagers use the same playground to try ideas out. **Relaxed mode is dropped:** the four hint tiers already help an adult or teenager who's stuck, and younger children play in the playground instead.

### 2d. Phones (a question)
Teenagers mostly play on phones. The layout is built for a laptop and an iPad in landscape, and there's no phone layout (no small-screen breakpoints in `src/ui/styles.css`). A phone layout is real work (the toolbar alone fills an iPad's top bar). Decide whether family will play on phones, or on the laptop and iPad only.

### 2e. Watch one or two of them play
Ask a family member to play levels 1 to 5 while you watch without helping. Note where they hesitate and where they stop. **What they'll meet (from screenshots of the build):** level 1 shows about 17 controls (Select, Delete, Mirror, Grid, Force Analysis, Hint, Speed, Fit view, Undo, Redo, Clear and four materials) and a paragraph of instructions. That's a lot to read before the first fun moment.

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
5. **Playing with family:** share codes for designs, sent as a message ("beat my $4,210 on The canyon"). The code opens the level with the design, and the other player sees exactly the same crossing (needs 3a, since family use different devices). Next, a **family challenge of the week**: one generated level, the same for everyone in the family, with each person's best cost shown when they share codes. No server is needed. This replaces the daily streak, which suits strangers more than family.
6. **More to play:** 10 levels last about 1 to 2 hours, so more levels matter more than more features. The validation pipeline can verify generated levels (the source of the weekly challenge). *Probe* how long it takes to generate and verify one: if it's too slow for the browser, make the year's levels at build time (terrain settings only, which are small).
7. **The playground for younger children (2c):** also where adults and teenagers try things out.
8. **A light frame:** a map where each bridge you finish joins two towns and traffic starts using it. It shows your progress and needs almost no writing.

## 7. Suggested order (private use)
1. **Ready for family (§2):** a private way to get the game (check the single file on the iPad first), player profiles, installable from the link, and the playground for younger children (2c). Then watch a teenager and an adult play levels 1 to 5.
2. **The "try it first" lane:** level-1 onboarding and unlocking tools, sound, the failure moment. Informed by step 1. Criteria come afterwards, for what you keep.
3. **Lesson check (4b),** and retune the levels that fail it.
4. **Pier placement and the economic span (§5),** with the cost model.
5. **Bridges of the world pack (4c),** with masonry, a train, a ship channel and bridge cards. Moved up, because you're the main player and realism is what you asked for.
6. **Physics the same on every device (3a),** then family share codes, the weekly family challenge and the sandbox's vehicles and heavier loads.
7. **Later:** the screen split and test trim (3c, before the editor), the level editor, wind, building in stages.
8. **Later, if you decide to go public:** a name of your own ("Bridge Builder" was already a well-known freeware game), a public repository or Pages, and new players outside the family.

**Cost of the process for a private game:** the full criteria-and-CI process makes sense for physics and saves. For a game only family plays, a bug in feel or looks costs little, so the "try it first" lane (3b) can cover more. You decide how far to take that.

M14 still needs your play-test and sign-off before step 2's code starts.

## 8. Decisions for you (third pass)
1. **Get the game to family first** (§2), before new features? **Recommended: yes.**
2. **How family get it:** **Recommended: check the single file on your iPad first; if it doesn't run or keep saves there, an unlisted link with a password on a free host.** Alternative: the single file only, laptops only.
3. **Player profiles** so family can share a device? **Recommended: yes,** if anyone will share an iPad. Skip it if everyone has their own.
4. **A playground for younger children** (the sandbox with fun vehicles, "heavier and heavier", no reading) instead of a relaxed mode? **Recommended: yes.**
5. **A "try it first" lane** for feel work, with criteria written after the play-test? **Recommended: yes.** Physics and saves keep the criteria lane.
6. **Add the lesson check and retune the levels that fail it** (Soft ground first), then **pier placement**, priced by depth with a ship channel? **Recommended: yes, in that order.**
7. **The real-bridges pack before sharing and the weekly challenge?** **Recommended: yes,** because realism is what you want most. Alternative: sharing first, if family competing matters more to you.
8. **Leave going public until later** (a name, open GitHub, Pages)? **Recommended: yes,** as you said. It's recorded in §7, step 8.
9. **Phones:** will the teenagers want to play on phones? **Recommended: laptop and iPad only for now,** and ask them after they've played. A phone layout is a milestone of its own.

## 9. Status (2026-12-16)
- **The user is working on** steps 1 (ready for family) and 2 (feel, tried first) of §7.
- **Step 3, the lesson check, is mostly built already.** M11's restricted runs (AC-M11-06 to 09, 12 and 14) are stored in each level's `calibration.restricted` and re-checked in CI. Stored results:

| Level | Lesson | Stored result | Verdict |
|---|---|---|---|
| Soft ground | keep it light (soil) | rock anchors $1,821, the same as on soil | doesn't bite: the cheapest design is already the lightest, so a number tweak won't fix it. It needs a redesign |
| River crossing | pier or span | with the pier $5,142, without it $6,809 (+32%) | the pier always wins. A pier price of about $2,500 to $3,300 (now $1,500) brings them within 10% (arithmetic: the pier is a fixed add-on) |
| Heavy river | pier or span | with the pier $9,419, without it $9,373 | the pier is worth nothing |
| Cable stays | cables | without cables $6,809 against $6,092 | the optimiser is wrong here: a wood-only truss found in play-testing costs $5,604, below both |
| Last crossing | soil | rock anchors $11,934, the same | soil doesn't bite; cables do (no design without them) |
| Marsh, Stronger stuff, The canyon | soil, steel, cables | $4,728 against $5,739; $4,606 against $3,790; nothing without cables | they work |

- **What's missing:** a one-table report command; per-lesson thresholds; designs found by people stored as optimiser starting points (the Cable stays case shows the optimiser can miss a design by 18%); and retuning Soft ground.
- **Suggestion:** fold the two river levels into step 4 (pier placement redesigns them anyway). Step 3 then covers only the report, the human-found designs, and Soft ground's redesign.
- **Next, the user wants:** step 4 (pier placement) and step 5 (the real-bridges pack).

## 10. Making the existing levels interesting again (2026-12-16)

**The idea:** each level gets **conditions** that unlock once you've passed it normally: heavier loads, an earthquake, a storm. Each has its own stars. The hook is that **your own bridge goes first**: "will my bridge survive the earthquake?" It costs nothing to try, the failure is dramatic, and then you strengthen it.

**What exists (checked in the code):** both solvers already accept `LoadModifier`s (`src/physics/loads/modifiers.ts`). The static solver applies them once, at time 0; the simulation applies them every substep. But **no modifier types exist yet**, there's no level JSON field for them, and nothing is drawn. A modifier gets only joint positions today (`ModifierNode`: id, x and y), with no masses and no members.

### 10a. Ideas, from cheapest to dearest
1. **Heavier loads:** a heavier vehicle, a convoy, or (later) the train. It's only data. Each variant needs its own calibration (budget and stars).
2. **"How much can it take?":** run your passing bridge with the load stepping up until something breaks. Your score is the biggest load it held ("my bridge held 2.6 trucks"). It works on every level, suits family competition, and is the same idea as the playground's "heavier and heavier".
3. **Challenges per level** (the objective registry exists): no steel, fewer than N parts, peak stress ≤ 70%, a sag limit, no hints.
4. **Earthquake:** the ground shakes from side to side (and a little up and down), with a seed so it's the same every time. Shaking the anchors together is the same as pushing every joint with a force equal to its mass × the ground's acceleration, so it fits the existing hook once modifiers know joint masses. **It's realistic for Force Analysis too:** real design codes use an "equivalent static" sideways force (a fraction of the bridge's weight), and Force Analysis can show exactly that. Soft-soil anchors make it sharper. It rewards light, braced designs.
5. **Wind and hurricanes:** a steady part plus seeded gusts, a wind sock, and trees and rain moving in the M14 scenery. **A realism catch:** in real life, wind mostly pushes a bridge **sideways, across the river**, which a 2D side view can't show. In this view, the realistic effects are **uplift and buffeting** (gusts lifting and dropping the deck: the Tacoma Narrows story) and drag on tall towers and cables. Plan wind as those, not as a push along the road. Modifiers would need each member's exposed length.
6. **Snow and ice:** extra weight along the deck. It's simple, but it's close to "heavier loads".
7. **Flood:** rising water and debris loads on piers. It fits with pier placement (piers in deep water). Later.

### 10b. Rules for conditions
- **The condition must matter:** the base level's cheapest design must fail, or cost clearly more, under it. The lesson check report (§9) checks this per variant.
- **Explanations:** the M9 cards need new causes ("a gust lifted the deck", "the shaking pulled anchor A1 out").
- **Levels 9 and 10:** their conditions unlock only after they've been passed, so they stay fresh.
- **Size:** a condition is only a few bytes. Calibration designs stored per variant aren't, so they're kept out of the bundle, or variants have no hint 4 (§4c's size check applies).
- **Determinism:** gusts and shaking are seeded. Cross-device determinism (§3a) matters more here, because shaking magnifies tiny differences.

### 10c. Suggested order
1. **Heavier loads, "how much can it take?" and challenges:** no new physics, and it reuses the objective registry. It could follow the lesson check.
2. **Earthquake:** the most dramatic, and it fits the existing hook with a small change. After pier placement.
3. **Wind** (uplift and buffeting, then a hurricane tier), alongside the real-bridges pack, where the Tacoma Narrows card can sit.

## 11. Sequencing (proposed 2026-12-16; superseded 2026-12-21, see the note below the table)

**Constraints:**
- **One planning chat at a time.** They share `claude/gallant-goldberg-0pilmn`.
- **One build at a time touching levels and calibration.** The lesson check, pier placement, conditions and the real-bridges pack all change the level schema, the optimiser and each level's stored `calibration` block. Calibration data regenerated on two branches doesn't merge cleanly.
- **Family profiles** (the user's other chat) change the progress save, and so do conditions (stars per condition). Conditions wait for profiles.
- **The user's time** (answering decisions, play-testing) is the real bottleneck. At most one build and one planning chat at a time.

**Proposed order:**

| Step | Build chat | Planning chat, alongside it |
|---|---|---|
| Now | Lesson check (in progress) | Pier placement: pass 1, decisions, criteria |
| 2 | Pier placement (redesigns River crossing and Heavy river) | Real-bridges pack (criteria approved 2026-12-19) |
| 3 | Real-bridges pack | Replay (challenges and marks) |
| 4 | Real-bridges pack, slice 1 (masonry and the arch), then slice 2 (the train and the truss) | Earthquake, then wind, including the same physics on every device (§3a) |
| 5 | Same physics on every device, then the earthquake | — |
| 6 | Real-bridges pack, remaining slices, then wind (uplift and gusts, the Tacoma Narrows card) | — |
| 7 | Replay (challenges and marks) | Heavy loads pack (after the real-bridges pack), or the earthquake and wind: you choose |

*Revised 2026-12-18/19 (the user's decision, recorded in `docs/acceptance/M17-parked.md`): "Conditions, first slice" (the ladder of heavier loads) is dropped and replaced by **Replay (challenges and marks)**, planned after the real-bridges pack's criteria. Heavier loads move to a **Heavy loads pack (after the real-bridges pack)**. Conditions part 2 (earthquake and wind) now builds on the Replay milestone's "More to try" list and save. The reasons below about conditions are kept as a record.*

*Superseded 2026-12-21 (the user, after the independent review): the current order is the "Build order (current)" table in `docs/PLANNING-SESSION.md`. In short: finish M18b3, pause M18 for usability (M19a Editing, M19b First steps) and a play-test, resume M18 with M18b2, then M17, then the Heavy loads pack or the earthquake and wind. This table is kept as history.*

**Why this order:**
- **Pier placement goes first:** it's what the user asked for first, it follows on from the lesson check, and the river levels get redesigned once, before any conditions are calibrated on them.
- **Conditions before the real-bridges pack:** it's smaller, it makes all ten existing levels worth replaying, and the new pack's levels get conditions from the start instead of being calibrated twice.
- **Real bridges before the earthquake and wind:** the pack is the realism the user wants most. Wind belongs next to its Tacoma Narrows card.
- **Same physics on every device before the earthquake:** shaking magnifies tiny differences between devices.
