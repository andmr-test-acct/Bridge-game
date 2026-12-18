# Prompt for the real-bridges pack planning chat

Paste everything below the line into a fresh chat. **Updated 2026-12-17:** pier placement (M16) is done and merged; conditions (M17) were parked, then re-scoped on 2026-12-18 as Replay (challenges and marks), planned after this pack, so this pack doesn't wait for them (planning chats share one branch, so run them one after the other; see the review's §11). Model: Sonnet at medium effort for the chat (the project's rule, `docs/PLANNING-SESSION.md`, "Model and effort for each task"); the requirements-writer runs on Opus at high effort by itself. Run the design-reviewer on Opus for the bridge cards' look and the pack's level select.

---

You're a **planning chat** for the bridge game. Your task: plan the **"Bridges of the world" pack** (working title), up to approved criteria. Write no code in `src/`, and no tests yet. Follow `docs/PLANNING-SESSION.md` ("How a milestone goes": pass 1, the design check, the user's answers, pass 2), using the requirements-writer and design-reviewer agents. Work on `claude/gallant-goldberg-0pilmn`. Merge `main` into it first. Check "Start here" in that file. **Where things stand (2026-12-17):** M16 (pier placement) is done: use River crossing, Heavy river and the pier slots as they are on `main`. **M17 is now Replay (challenges and marks), planned** (`docs/acceptance/M17-parked.md`, read only its first two sections; re-scoped 2026-12-18): record each level's engineer's cost and one candidate bonus challenge in the probe notes; the Replay milestone (M17) adds them later. Define the train as ordinary vehicle data: the Heavy loads pack reuses it. **M14 (visual polish) is treated as signed off** (the user said so on 2026-12-17; `tests/milestones.json` may still say `in-progress` until a build chat marks it done: mention this to the user, don't edit it). Two build tasks have **landed on `main` (2026-12-17)**: the **calibration strip** (the shipped builds no longer carry the 56 KB of `calibration` blocks; see 'The single-file size' below) and **the same physics on every device** (our own trig, no `Math.hypot` or `**` in the physics, bit-for-bit equal in Node, Chromium and WebKit). Merge `main` first. Numbers probed before 2026-12-17 may differ in the last digits: re-probe any you rely on. One open item to look at if you touch Marsh: its stored calibration has drifted on `main` (best $5,178 against the recorded $5,739), within the 10% line.

**The user's aim (2026-12-12 to 16):** a second pack of levels where each one is **inspired by a real bridge type at a real kind of site**. After you pass a level, a **bridge card** names the real bridge, with its year, its span and one or two sentences on why it was built that way. It's realism and learning, not photorealism: the art stays in the game's own M14 style, with no copied photos or logos. The players are the user, and adults and teenagers in the family, on a laptop and an iPad. The game is private for now. Background: `docs/ideas/2026-12-roadmap-review.md` §4c and §9 on `main` (read only those sections).

**Starting ideas (pass 1 confirms or changes them; probe each before promising it):**

| Level idea | Inspired by (examples) | What it needs |
|---|---|---|
| Stone arch | Roman bridges and aqueducts | **Masonry:** cheap, heavy, strong in compression, **no tension**. The static solver already handles one-way members (slack cables), and this is the mirror. The dynamic solver needs it too |
| Railway truss | Warren or Pratt trusses of the 1800s | A **train** (vehicles are data entries; check a long vehicle on 2 m road pieces) and a tight sag limit (the planned `PeakDeflection` objective) |
| Cantilever | The Forth Bridge | Long arms out from strong supports and a short middle span |
| Cable-stayed | The Millau Viaduct | Tall towers. Decide whether a tower is built from members or given by the level. Also the backlog's "wide gap where cables are essential" level |
| Suspension over shipping | The Golden Gate | Main cables and hangers, and a **ship channel** (if pier placement didn't add it) |
| River crossing with piers | A multi-span viaduct | Reuses **pier placement** |
| Lifting or swing bridge | Tower Bridge | Moving supports (the `LoadModifier` idea in §10). Probably too big: propose leaving it for later |

**Things you must check (probe or measure; don't assume):**
1. **Scale:** members are at most 2 m long, and the solver is built for about 200 joints. The largest level today spans 24 m. A real bridge can only be matched by **type and shape**, not size. Find the largest span that stays fast: the static solver, the optimiser's calibration time, and frame time on the throttled iPad canvas (M14d's measurements).
2. **The single-file size:** the single file on `main` is now **322,731 bytes against the limit of 370,143** (about **47,400 bytes** of headroom; the limit is the M14d baseline of 293,343 plus 75 KB). It was 370,012 before the calibration strip removed the 56,133 bytes of `calibration` blocks the game never reads from the shipped builds. The 10 levels take about 39 KB minified without calibration, of which 21,822 are `reference` designs; so a level costs about 3.9 KB, and a pack of 6 to 8 levels about 24 to 31 KB, before any new code (masonry, the train, the cards). Check the build log on `main` for the real figure, then say whether the pack fits, and if not, propose a fix (a more compact level format, dropping `reference` where hint 4 isn't needed, or a new limit agreed with the user). Remember that new levels' `calibration` blocks are stripped too, but the calibration tools still read them from the source.
3. **The lesson check:** every level must pass the lesson check milestone's report (`npm run lessons`): ignoring its lesson costs at least the agreed threshold. Each "inspired by" claim must hold in the physics: an arch level whose cheapest answer isn't an arch fails.
4. **The facts on bridge cards** must be right. Check each from a reliable source (the `web-fetch` agent, if your network allows it). If you can't check one, list it for the user to confirm, and never make one up. Keep each card short, in plain words, and say "inspired by".
5. **Long spans and convoys:** the M17 probes (`docs/acceptance/M17-conditions.md`, the convoy section) found that on today's 8 to 20 m spans a convoy of two of the same vehicle almost never changes the answer, because the gap keeps the loads apart. A real train is long: check whether a train needs the long spans you propose, and whether a train on a 2 m road piece loads the deck sensibly.
6. **The level select:** levels aren't grouped by `pack` on screen today (`src/ui/screens.ts`). A second pack needs that, plus a rule for when it unlocks.

**Decisions to put to the user (in one numbered list, recommendation first; add any others you find):**
- which 6 to 8 levels, in what order, with an easy first one and breathing room between the hard ones;
- masonry's numbers and look;
- the train;
- what a bridge card shows and when, and whether the cards collect in a "bridge book";
- how the pack unlocks. The user is keeping levels 9 and 10 of the first pack fresh, so the second pack shouldn't need them finished;
- the size fix (after the calibration strip);
- what's left for later (moving supports).

**Out of scope:** levels 9 and 10 (change nothing, and don't show their solutions); changes to pier placement itself; feel, sound and family features (other chats).

**Finish with:** approved criteria in `docs/acceptance/MNN-real-bridges.md` (M17 is taken by Replay (challenges and marks), planned, so the next free ID is probably **M18**; check `tests/milestones.json`, the README and open PRs, and confirm it with the user). Split them into slices of about 6 to 8 criteria. A sensible split: masonry and the arch level, then the train and the truss level, then the rest of the levels with the cards. Give each number its "*Probed*" note and each slice a CI time budget. Add rows in `docs/REQUIREMENTS.md` §16 and `docs/acceptance/README.md`. Update `docs/PLANNING-SESSION.md`'s "Start here", and push after every decision.
