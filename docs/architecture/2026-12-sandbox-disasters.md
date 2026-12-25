# Sandbox disasters: size, options and where the event engine lives

*Architect's note, 2026-12-25, step 1 of the Sandbox brief (`docs/ideas/Bridge-Builder-Sandbox-Brief.md`, §7, §9, §11, §13 item 6). Proposal only: the user decides. No experience design and no criteria here.*

## 1. The question, and what a good answer does

Destroy it and Survive it bring five disasters into the Sandbox first, and perhaps into campaign levels later. How much do they cost in the single file, how do we pay for that, and where should the code live so that both the Sandbox and a future campaign level can use it? A good answer keeps one offline file that opens in the Claude app on the iPad, leaves ordinary runs, saves and campaign results bit-for-bit unchanged, and says exactly what each step forces us to re-test.

## 2. What was measured

All sizes are bytes of minified code, not gzipped (the single file isn't compressed; design brief §5.3).

| What | Command | Result |
|---|---|---|
| `main` today (9209742, this branch's tree) | `npm ci && npm run build:single`, `wc -c dist-single/bridge-game.html` | **454,938 bytes** (gzip -9: 155,157) |
| Headroom under AC-M14-27 | 470,000 − 454,938 | **15,062 bytes**, spoken for by M18c (about 15,600) |
| Trial 7's base `70a29df` | scratch worktree, `npx vite build --mode single` | 412,292 bytes |
| Trial 7 as shipped (levels 9 and 10 left out) | `git apply trial-7.patch`, same build | 462,806 bytes |
| Trial 7 with levels 9 and 10 put back | `src/levels/index.ts` restored, same build | **468,839 bytes: the trial costs 56,547 bytes** (gzip +18,843) |
| Trial 7 by source file | `vite build --sourcemap`, bytes per source file from the map (scratch `attr.cjs`), trial minus base | table below |
| Time to open the file | Playwright Chromium, `file://`, median of 12 loads, `loadEventEnd` | see §2.3 |

The earlier figures (13.1 KB for the earthquake, about 28 KB more for Destroy it) were taken before fire and the monster were added. The full trial 7 is 56.5 KB, of which 9.7 KB is trial-only data.

### 2.1 Trial 7, by part (measured, untrimmed)

| Part | Trial files | Bytes |
|---|---|---|
| Ready-made repaired bridges (trial-only data, `src/trial/fixed.ts`) | fixed | 9,652 |
| Earthquake: shake, simulation changes, shaking analysis, cards, "why", instant replay, state, Force Analysis and Explain changes | shake, simulation, quakestatic, bend, why, instant, state, analysis-*, explain-panel, test-session | 10,941 |
| Drawing changes for movement, loose anchors and breaks | design-renderer, structure*, vehicle-* , effects-frame | 1,694 |
| Glue | app, game, toolbar, layout-dom | 1,810 |
| Event engine (the endless run, aiming, traffic loop, frames, tally) and shared drawing | wreck.ts and wreck-draw.ts, shared lines | 7,174 |
| Destroy it strip and result card | wreck-panel | 5,779 |
| Styles | trial.css | 4,659 |
| Ice storm (physics + drawing) | wreck, wreck-draw | 1,043 |
| Rockfall and meteor (incl. the target marker every aimed event uses) | wreck, wreck-draw | 3,357 |
| Tornado (incl. flying vehicles) | wreck, wreck-draw | 3,682 |
| Fire | wreck, wreck-draw | 2,772 |
| Giant monster (undecided) | wreck, wreck-draw | 3,995 |

Lines were sorted into disasters by hand from the function names, so the per-disaster split is good to about ±20%. The file totals are exact.

### 2.2 Likely cost once built properly (estimates)

Built code is usually larger than trial code per feature (copy, accessibility, Reduce Motion, keyboard, tests' hooks) but loses the trial's shortcuts and data. These are estimates from the measured trial parts.

| Part | Estimate | Confidence |
|---|---|---|
| Event engine (plan, live commands, seeded timing, frames for replay) | 5,000 to 8,000 | Medium (trial measured 7,174) |
| Earthquake (physics, cards, cause, Force Analysis notes, drawing) | 11,000 to 14,000 | High (measured twice: 13.1 KB in trial 4, 12.6 KB here) |
| Destroy it screen, prompts and "Down it came!" summary | 8,000 to 12,000 | Low (the brief asks for more than the trial strip) |
| Instant replay and results for events (Skip, still sequence for Reduce Motion) | 2,000 to 4,000 | Medium |
| Ice storm | 2,000 to 3,000 | Medium |
| Rockfall with meteor | 4,000 to 6,000 | Medium |
| Tornado | 5,000 to 7,000 | Medium |
| Fire | 4,000 to 6,000 | Medium |
| Survive it screens (challenge list, conditions, three outcomes, compare attempts, records) | 8,000 to 14,000 | Low (no trial) |
| Survive it challenge data (about 1.2 KB a bridge, from `fixed.ts`) | 3,000 to 7,000 for 3 to 6 challenges | Medium |

Totals (estimates):

| Scope | Disasters alone | File after M18c (≈470,500) |
|---|---|---|
| Phase 1: engine + earthquake + Destroy it + replay and results | 26,000 to 38,000 | ≈ 497,000 to 509,000 |
| + ice storm | 28,000 to 41,000 | ≈ 499,000 to 512,000 |
| All five disasters with Destroy it | 41,000 to 60,000 | ≈ 512,000 to 531,000 |
| + Survive it | 52,000 to 81,000 | ≈ 523,000 to 552,000 |

The main lane has more queued beyond M18c: M18d (about 18,000; `docs/PLANNING-SESSION.md`), so it passes 470,000 without any disaster. (S2 has merged and is already in the 454,938.) Main lane plus all of the above lands at about **540,500 to 569,500** (estimate), which is about 85,000 to 115,000 over today. M17b and the toolbar work aren't in this sum; their costs aren't known yet. *Corrected 2026-12-25 after the coordinator's review: S2 was counted twice.*

### 2.3 Time to open the game

Measured on this machine, not on an iPad. Chromium headless, `file://`, median of 12 loads (scratch `open.cjs`):

| File | Normal CPU: load / script | CPU slowed ×4: load / script |
|---|---|---|
| Base `70a29df` (412 KB) | 108 ms / 62 ms | 541 ms / 305 ms |
| Trial 7 with levels 9 and 10 (469 KB) | 125 ms / 71 ms | 700 ms / 399 ms |
| `main` today (455 KB) | 106 ms / 60 ms | 626 ms / 356 ms |

The runs are noisy (the 455 KB file beat the 412 KB one at normal speed). As a rule of thumb, about **2 to 3 ms per 10 KB** at normal speed and about 15 to 30 ms per 10 KB slowed four times. So 60 KB of disasters adds roughly 15 to 20 ms here, and an estimated 0.1 to 0.2 s at worst on a slow device. Most of that is the browser reading code it doesn't run until you open the Sandbox. A real-iPad check in the Claude app is still owed.

### 2.4 How much would the campaign share?

Of trial 7's 46.9 KB (without the trial-only bridges), about **33 KB (70%) is shareable** with a campaign level: the earthquake (all of it began as a campaign test-mode trial), the event engine's timing and frames, each disaster's physics and drawing, and the replay. About **14 KB (30%) is Sandbox-only**: the Destroy it strip (5.8 KB), the monster (4.0 KB), most of the styles and the endless traffic loop. Estimate from the file table above.

## 3. Why the game is one file, and what depends on it

- REQUIREMENTS §14.3: the single HTML file is the **first** way to play. You double-click it; it works offline with nothing installed. §14.2: nothing is fetched at run time, because browsers block `fetch` on pages opened from `file://`.
- The user plays it **inside the Claude app on the iPad** (`docs/ideas/ipad-checks.md`; `docs/sandbox/decisions.md`, 2026-12-24: the viewer even limits `history.back()`). The viewer opens one file. It cannot load a second file beside it.
- The 470,000 limit is a house rule for discipline, not a limit of any platform. It began as "+40 KB for M14" (design brief §5.3) and has been raised four times (370,143, 410,000, 430,000, 470,000). No document names a hard ceiling in the Claude app; I didn't find one and didn't test one.
- Saves live in `localStorage` for the page's origin (§14.3, "Known limitation"). A second file may get its own origin, so it may not see the campaign's progress (S1's read-only campaign view needs it). Not tested.

## 4. Options for paying for it

| | (a) Raise the limit once | (b1) A second, Sandbox-only file | (b2) Disasters inline, compressed, decoded when the Sandbox opens | (c) Trim scope, phase by phase | (d) Savings elsewhere |
|---|---|---|---|---|---|
| What changes | `SIZE_LIMIT` in `tests/support/size.ts`; AC-M14-27 revised | Second build mode with the disasters; the campaign file leaves them out via a build flag | Build step gzips and base64-encodes the event chunk; a small loader uses `DecompressionStream` and a Blob URL or `new Function` | Phase 1: engine, earthquake, Destroy it, replay and results; later phases add events | Main-lane trimming (styles, start-up code, data) |
| Bytes | none saved | Campaign file stays ≤ 470,000; the Sandbox file is ≈ 515,000 to 575,000 | Saves about 30 KB (56.5 KB → about 25 KB: the measured gzip delta of 18.8 KB plus a third for base64; estimate) | Defers 15 to 40 KB, doesn't remove it | Unknown; guess 5 to 15 KB |
| Claude app on iPad | Same as today: one file | You must open a different file to use the Sandbox; saves may not be shared; two files to send | One file, but relies on `DecompressionStream` (iPadOS 16.4+) and on the viewer allowing Blob or `eval`: not known | Same as today | Same as today |
| Testing | Size test only | Two builds, two smoke tests, two size tests in CI; e2e for both | The test build differs from the single file; coverage and source maps miss the chunk; a new loader to test on WebKit | Each phase its own size target, as today | Touches many done milestones; full regression each time |
| Campaign reuse later | Easy: the code is already in the core | Hard: the code must move back into the core, and the limit problem returns | Hard: the chunk must be decoded before any campaign level with events | Easy | — |
| Risk | The number creeps; open time grows (measured: small) | Split saves; confusion over which file | Hollows out the size rule: the same trick on the whole file gives about 207 KB | None, but doesn't solve it alone | Slow, and pulls the main lane off its work |

Option (b) as an add-on loaded by the main file is not possible inside the Claude app: it can't fetch a second file. Shipping two complete files works but duplicates the whole game.

**Recommendation: (c) then (a).** Build in phases (earthquake first, then the next events in the agreed order), each phase with its own growth limit as slices have today. Raise the overall limit **once**, in the pull request that merges phase 1, because even the earthquake alone doesn't fit after M18c. Set it from phase 1's measured size plus the estimates for the rest; **560,000 is a planning figure only** (it covers the main lane, five disasters and Survive it at the middle of the estimates, but Survive it has no design yet, so it may not be the last raise). Agree the principle now; pick the number when phase 1 is measured. *Revised 2026-12-25 after the coordinator's review.* Each later slice still has its own lower target, so the room isn't spent by accident. Not (b): it breaks the one-file rule for the Claude app and works against campaign reuse.

### On the coordinator's points

1. Agreed: M18c keeps today's headroom; the disasters are costed above on their own.
2. Agreed, and stronger: a loaded add-on can't work in the Claude app at all.
3. Agreed on scope first and one raise on measured numbers. One difference: the raise must come with phase 1, not after the disasters are trimmed, because phase 1 alone is 26 to 38 KB over.
4. Done: about 70% shareable (§2.4); open time about 2 to 3 ms per 10 KB measured here (§2.3).
5. "Help me fix it": agreed that Survive it should reuse its shape (what happened, where, try this, one hint at a time). Its cause words are campaign-specific (weight and vehicles); add an event cause kind in a new file rather than branching inside `src/learning/fix.ts`, so M23's tests aren't disturbed until we choose to.

## 5. Architecture: where the event engine lives

### 5.1 The coupling today (checked in the code)

- `src/physics/dynamic/simulation.ts` already takes `modifiers?: LoadModifier[]` (`src/physics/loads/modifiers.ts`, REQUIREMENTS §10). But the static solver applies the same modifiers at time 0 (`src/physics/static/solver.ts`, `modifierLoads`), and that solve feeds Force Analysis. Events must not go through it: the brief says ordinary analysis excludes the earthquake.
- The trial needed more than node loads: ground acceleration on every joint's mass and on the tyres (earthquake), strength that falls over time (fire), and a step after each frame (flying vehicles, traffic going round). It added five option flags to the simulation; three were for its measuring scripts only.
- `src/sandbox/` should not import physics (`docs/architecture/2026-12-sandbox.md` §11). This is a convention today: ESLint's `no-restricted-imports` forbids only `ui` and `render` there. Step A adds `physics` to that rule so it is enforced. *Corrected 2026-12-25 after the coordinator's review.*
- Replay (`src/replay/player.ts`) shows frames the test kept; it runs no simulation. The trial drew disasters from each frame's own record. An endless Destroy it run keeps adding frames.
- 66 files in `src/` and `tests/` import `dynamic/simulation`: acceptance tests in M5, M6, M7, M8, M9, M10, M13, M15, M18, M19, M23 and S1 (grep).

### 5.2 Proposed layout

```
src/core/event-plan.ts      types + parse only: EventPlan = what, how strong, when, where, angle, path (JSON-safe, seeded)
src/physics/events/         DOM-free, deterministic: engine.ts (plan + live commands -> SimEvents), quake.ts, ice.ts, rock.ts, tornado.ts, fire.ts
src/physics/dynamic/simulation.ts   one new optional option, events?: SimEvents
src/render/events-draw.ts   draws from the frame's event record (replay shows exactly what happened)
src/learning/event-words.ts what happened / where / try this, for events (the shape of fix.ts, not inside it)
src/ui/destroy-*.ts, src/ui/survive-*.ts   Sandbox screens
src/sandbox/challenges.ts   curated challenges as data (bridge + EventPlan); survival records in the sandbox store
```

`SimEvents` is one interface the simulation calls: ground acceleration at time t, extra node loads, a strength factor per piece, and a hook after each frame. When `events` is absent, every new branch is skipped (`if (this.events)`), so an ordinary run takes exactly today's path. The static solver never sees events, so Force Analysis stays the ordinary analysis.

- **Determinism:** the engine uses `src/core/trig.ts`, a seeded generator, and applies your taps at frame boundaries. A Destroy it session is then a plan plus a list of commands by frame number: Survive it repeats it exactly, and "repeat the same event after an edit" comes free.
- **Replay:** `ReplayFrame` gains an optional event record. Destroy it keeps only the last stretch of frames (for example 20 s, 1,200 frames) for the instant replay, so long sessions don't grow memory without limit.
- **Saves:** campaign progress (`src/storage/progress.ts`) is untouched. Survival records go in the sandbox store under their own keys; a Sandbox save that remembers its plan adds an optional field, so older saves still load.
- **Campaign later:** a level gets an optional `events` field (a level-schema version bump with a migration), and the test session passes the plan to the simulation. Nothing campaign-side is needed now.

### 5.3 What each step forces us to re-test

| Step | Re-test | Safe to skip, and why |
|---|---|---|
| A. The `events` seam in the simulation and the earthquake physics (no UI). First make "no events" exactly today's code path, with a fingerprint test proving it, before any event is written. Its own small PR, reviewed by the main lane | Unit and integration; the calibration and browser checks; `npm run test:determinism` (both browsers; physics changed, TESTING §7 rule 1); `--only M5,M13,M14` (M5 tests modifiers and breaking; M13 and M14 compare results exactly with older builds); `npm run calibrate-check` and `npm run lessons` once; a new event fingerprint in the determinism fixtures | Other milestones' acceptance runs: if the fingerprints and M13/M14 exact comparisons pass, ordinary runs are bit-for-bit the same |
| B. Replay frames gain the event record; drawing of ground movement and loose anchors in `src/render` | `--only M7,M19` (replay), M14 (AC-M14-28 replay fixtures; M14 and M19 also look at the drawing). Its own small PR, reviewed by the main lane | Determinism: replay runs no simulation |
| C. Destroy it screen (also touches `src/ui/test-session.ts`, `src/game.ts` and the result panel) | `--only S1,S2,M22,M6,M7,M13,M20,M23` (M23 because Help me fix it reads the same result), e2e smoke, size test | Determinism and physics milestones: `src/ui` doesn't feed physics |
| D. Each further disaster | Its unit tests; its event fingerprint; size test | Ordinary determinism and campaign milestones, as long as it adds a file in `src/physics/events/` and doesn't edit `simulation.ts` |
| E. Survive it | Sandbox store tests (S1, S2); M23 only if `fix.ts` itself is changed | Campaign milestones: separate storage keys |
| F. (later) Events in a campaign level | Level validation, `--pack` runs for that pack, the level's lesson and calibration | The main ten levels, while no main level has events |

## 6. Guards, whichever option

- No `Math.hypot` and no `**` in event physics; `src/core/trig.ts` only. Same results in Node, Chromium and WebKit.
- Ordinary runs, results, stars and saves unchanged: proven by the determinism fingerprints and M13/M14 exact comparisons, not by reading the code.
- Older saves still load (campaign and sandbox).
- Levels 9 and 10's designs never appear in a document or a challenge file.
- One file, within whatever limit the user sets; iPad landscape and touch from M9.
- Approved criteria change only with the user's agreement.

## 7. Decisions for the user

1. **How to pay for the disasters.** (a) raise the limit; (b) a second file; (b2) inline compressed chunk; (c) trim scope; (d) savings elsewhere. **Recommended: (c) then (a)**: phases, and one raise.
2. **When and to what to raise.** Now, to a guessed number; or once, when phase 1 merges, from its measured size plus estimates (working figure 560,000). **Recommended: agree the principle now (one raise, with phase 1); pick the number from phase 1's measured size.** 560,000 is a planning figure only. Each slice keeps its own lower target. *Revised 2026-12-25 after the coordinator's review.*
3. **Phase 1's scope.** Engine + earthquake + Destroy it + replay and results (26 to 38 KB); or add the ice storm (+2 to 3 KB). **Recommended: earthquake first, then the ice storm as the next small slice**, so phase 1's numbers are measured cleanly.
4. **Where the engine lives.** In `src/physics/events/` with a types-only plan in `src/core/` (shared by Sandbox and future campaign levels); or inside `src/sandbox/`. **Recommended: `src/physics/events/`**; `src/sandbox/` may not import physics.
5. **How events reach the simulation.** A new optional `events` option the static solver never sees; or the existing `modifiers`. **Recommended: the new option**, so Force Analysis stays ordinary.
6. **The trial-only parts.** Drop the monster, "Ridiculous" and the ready-made repaired bridges from phase 1 (about 13.6 KB measured). **Recommended: drop them**; the monster stays an open question for later.
7. **A real-iPad open-time check** in the Claude app when phase 1 is built (with and without). **Recommended: yes**, as part of its play-test.

## Also noticed

- `main` plus M18c (≈470,500) already crosses 470,000 by about 500 bytes on the coordinator's figure, and M18d (about 18 KB) can't fit either way.
- The source-map split credits about 40 KB to `src/core/level-schema.ts` (25.8 KB of source); some bundled level JSON is probably credited to it. Worth checking before anyone hunts for savings.
- Trial 7 ran the endless session with a frame pushed every frame and no cap; the built version needs the cap in §5.2.

## Added after the main lane's review (25 December)

- **An event needs its own failure cause in step A.** `FailureInfo.loadCase` is only `'self-weight'` or `'vehicle'` (`src/physics/dynamic/simulation.ts:78`). A piece broken by an earthquake with no vehicle on the bridge would be blamed on "the bridge's own weight" (`src/learning/diagnosis/shared.ts:12`), and See it would open an ordinary analysis. Step A adds an event cause; the main lane labels a recorded disaster moment in Force Analysis and says its estimates leave disasters out.
- **Timing:** the one size raise now comes just before M18c (the user), with its number from a measured phase 1 prototype. So a phase 1 prototype must be measured before M18c merges.
