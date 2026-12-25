# M7: Replay, Acceptance Criteria

**Status:** **Done**, signed off on 2026-11-21. All 15 criteria pass. The iPad checks are deferred, with M12's and M6's. Play-testing M7 found that Force Analysis's worst case ignored soil anchors; that was fixed as AC-M5-28 and 29.
**Decisions (2026-11-21):**
1. The replay **re-runs the simulation** instead of storing frames. It's lighter in code and memory, and the simulation is deterministic, so a re-run shows exactly what you saw. *Revised 2026-12-23 (review R1: going back in a replay froze; the user agreed; built with AC-M19-24 to 28)*: **the replay now draws the frames the test keeps anyway** (since M14b, for the effects), in both directions, and runs no simulation.
2. Jump to failure lands paused on the last frame before the break.
3. Leaving the replay offers both the result panel and Back to build.
4. A **Replay** button is offered on the result panel after every result, wins included. It never starts by itself.
5. A see-through outline of the vehicle marks where it was at the moment of failure.
6. The speeds are 1× and ¼×, plus frame stepping.
7. No per-frame storage, so there's no memory cap to set. *Revised 2026-12-23:* the frames are the test's own, kept once; the replay adds none, so there's still no cap to set.
8. Scrubbing during a live run and replaying the last run from Build are in the backlog (REQUIREMENTS §16).
**Goal:** after every test run, you can watch it again. You can scrub through it, step frame by frame and slow it down, and the first failure is marked and highlighted (§5).
**Builds on:**
- M5: the deterministic simulation in fixed 1/60 s frames, the Test bar, and the run stopping 3 s after its result.
- M6: the result panel over the frozen scene, the failure banner, and the automatic return to Build.
- M12: the touch rules.

**Out of scope:**
- scrubbing back during a live run;
- keeping a replay after you leave the result panel;
- saving or sharing replays (see "Later" at the end);
- the **Explain** button, which M9 adds to the replay bar (AC-M9-13).

**Conventions used by the tests:** these details aren't fixed by the criteria themselves. The full interfaces will be in the headers of the test files in `tests/acceptance/m07/`.
- **Frames:**
  - Frame 0 is the state when Test is pressed, after the static start (M5, "Starting state").
  - Frame k is the state after k calls to `sim.step()`, at simulated time k/60 s.
  - The replay covers every frame from 0 to the frame on which the run stops (AC-M5-22). That last frame is `resultFrame + 180`, where `resultFrame = round(SimResult.duration × 60)`.
- **The kept frames (decision 1, *revised 2026-12-23*):** `TestSession` keeps every frame of the run (`session.frames`). The replay reads those, with the run's marks and frame count, and shows frame k by looking it up. (`src/replay/`, the `replay/` folder of REQUIREMENTS §14.1.)
- **Run inputs:** `TestSession` exposes `session.replaySource`: `{ make(): Simulation; sim: Simulation; frames: readonly ReplayFrame[]; frameCount; resultFrame; marks: ReplayMark[] }`. `make()` builds a fresh simulation identical to the one the test ran (the replay never calls it; tests do). `sim` is the run's own simulation, read only for its IDs and `dt`; `frames` are the run's own. *(Revised 2026-12-23.)*
- **Run log** (`src/replay/run-log.ts`): `new RunLog(sim)`, then `log.capture()` after every `sim.step()` (`TestSession` does this). It notes the frame of each break and of the result, and nothing else: `log.frameCount`, `log.resultFrame` (null until the result) and `log.marks`.
- **`ReplayMark`** is `{ kind: 'failure' | 'break' | 'result'; frame: number; member: string | null; anchor: string | null }`.
- **`ReplayFrame`** (what the player shows, read from its simulation) is `{ index, time, joints: Float64Array, utilisation: Float64Array, broken: Uint8Array, released: Uint8Array, vehicles: { wheels: Vec2[]; state: VehicleState }[] }`. `joints` holds x and y interleaved, in `sim.nodes` order. `utilisation` and `broken` are in `sim.members` order, and `released` is in `sim.supportIds` order. `frameOf(sim)` (`src/replay/frame.ts`) reads one from any simulation.
- **Simulation additions:** read-only `nodes` (node IDs in model order), `supportIds`, `frameIndex`, and `breaks`, which lists every `BreakEvent` so far, including those after the result. (`SimResult` is fixed at the result, so it leaves out breaks during the play-on.) Nothing else in the simulation changes.
- **Player** (`src/replay/player.ts`, DOM-free):
  - `new ReplayPlayer(source)` has `frame`, `playing`, `speed`, `current(): ReplayFrame` (the kept frame itself), and `sim`, the frame shown, read as a simulation is: `nodes`, `members`, `supportIds`, `frameIndex`, `vehicles` (`id`, `wheels`, `state`), `position(id)`, `member(id)` (`utilisation`, `broken`) and `released(id)`. It has no `result()`, `breaks` or `step()`, and `restarts` is gone *(revised 2026-12-23)*;
  - seeking either way only changes which kept frame is shown;
  - it has `play()`, `pause()`, `slowMotion()`, `step(±1)`, `seek(frame)`, `jumpToFailure()`, `nextMark()` and `previousMark()`;
  - `advance(realSeconds)` works like `TestSession.advance`, with the same 0.25 s cap per call.
- **Break frame and moment of failure:**
  - The **break frame** `b` of a break is the first frame that shows the member broken or the anchor loose. It's the frame whose step contained the `BreakEvent`'s time: from frame b − 1 to frame b. Tests compare frame numbers, not times, so rounding in the last bit can't move a mark.
  - The **moment of failure** is frame `b − 1` of the *first* break. It's the last frame on which that member is still whole, at its highest load.
- **UI hooks for tests** (`data-testid`):
  - on the M6 result panel: `result-replay`;
  - `replay-bar`, holding `replay-pause`, `replay-play`, `replay-slowmo`, `replay-step-back`, `replay-step-forward`, `replay-jump-failure`, `replay-prev-mark`, `replay-next-mark`, `replay-clock`, `replay-banner`, `replay-close` (back to the result panel) and `replay-build` (Back to build);
  - `replay-scrubber`: an `<input type="range">` with `min` 0, `max` frameCount − 1 and `step` 1, whose value is the frame shown;
  - `replay-mark`: one element on the scrubber for each mark, with `data-kind` and `data-frame`.
- **Test hook:**
  - `getSim()` gains:
    - `frame`, the live run's frame index. It keeps counting through the 3 s play-on, while `time` stops at the result;
    - `joints: { id, x, y }[]`, where every anchor and joint is on that frame, in metres.
  - `getReplay(): ReplayInfo | null` is null unless the replay is open. It returns `{ frame, frameCount, time, resultFrame, playing, speed, marks, members, joints, vehicles, highlight, banner }`:
    - `members` has the same shape as in `SimInfo`, and with `joints` describes the frame shown;
    - `vehicles` is `{ id, wheels, state }[]`;
    - `highlight` is `null | { member, anchor, joints: string[], ghost: { id, wheels }[] }`;
    - `banner` is the banner text, or null.
  - While the replay is open, `getSim()` still describes the stopped run, unchanged.

## Showing the run again
- **AC-M7-01** `[Logic]` (§5). *Revised 2026-11-21 (decision 1).* *Revised 2026-12-23 (review R1: going back in a replay froze; the user agreed; built with AC-M19-24 to 28)*. **The replay shows the frames the test kept; it never re-runs the test.**
  - *Revised by AC-M13-12 (2026-11-30):* `frameCount` is `resultFrame + 61` after a win and `resultFrame + 121` after a loss.
  - The replay covers every frame from 0 to the frame on which the run stopped: `frameCount === resultFrame + 181`. Frame k is at simulated time k/60 (`current().index === k`, `current().time === k/60`).
  - The test keeps each frame once, as it runs, and the replay reads those same frames: it makes no copy and never changes them. The run log still holds only the marks and the frame count, so its size doesn't grow with the length of the run.
  - Seeking, stepping and playing, forward or backward, run no simulation step and build no simulation.
  - Nothing is kept once you leave the replay and its result panel.
- **AC-M7-02** `[Logic]` (§14.2). *Revised 2026-11-21.* **The replay matches the run bit for bit.** *Revised 2026-12-23 (review R1: going back in a replay froze; the user agreed; built with AC-M19-24 to 28)*.
  - Take every frame k of the live run, and the replay's frame k, however it was reached (stepping or seeking, forward or backward). Every value is exactly the same as in the run, and as in a separate fresh run of the same test (`Object.is` on every number):
    - every joint position;
    - every member's utilisation and broken flag;
    - every anchor's released flag;
    - every wheel position and every vehicle state.
  - This is checked on full runs, to the end of the play-on, of:
    - a wood truss that breaks under the truck;
    - a steel truss that the car crosses;
    - the two-truck convoy;
    - a vehicle left hanging off the edge (AC-M5-23);
    - a soil anchor pulling out;
    - a roller that runs off its bearing.
  - The fresh run's `SimResult` and marks match the live run's.
  - This replaces the first draft's 1e-9 m tolerance.
- **AC-M7-08** `[Logic]` (§5, §9.1). **The marks.**
  - *Revised by AC-M13-12 (2026-11-30):* the play-on is 1 s or 2 s, not 3 s; breaks in it are still marked.
  - Every member that breaks and every soil anchor that pulls out gets a mark at its break frame. This includes breaks during the 3 s play-on.
  - The mark for `SimResult.failure`'s member or anchor has kind `failure`. Every other one has kind `break`, so there's never more than one `failure` mark.
  - When several things break in the same frame, each gets its own mark at that frame.
  - There's one `result` mark, at `resultFrame`, after a win or a loss.
  - A roller that runs off its bearing isn't marked, because that isn't a failure in itself (M5).
  - A run in which nothing broke has no `failure` mark. That covers a win, and also a deck that stops short so that the vehicle falls.
  - The break frame follows the rule in Conventions, including for a break at the very first substep of a frame.

## Opening and leaving the replay
- **AC-M7-09** `[Browser]` (§2, §5). **The replay opens from the result panel.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* Help me fix it takes Explain's place in the replay's bar (AC-M23-40).
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* the toolbar isn't shown in the replay: the level's title and Fit view are (AC-M20-28). The Test bar's Reset reads "Back to build".
  - The M6 result panel has a **Replay** button (`result-replay`) after every run that reached a result. That includes wins, losses and the sandbox. A run ended early with the Test bar's Reset has no result panel and so no replay.
  - **Replay** hides the panel and shows the replay bar over the same scene. This is the one button on the panel that doesn't return to Build (AC-M6-13).
  - **After a failure** (there's a `failure` mark), the replay opens paused at the moment of failure, with the first failure highlighted (AC-M7-10).
  - **Otherwise**, it opens at frame 0 and plays at the starting speed chosen with the Speed toggle (AC-M5-24).
  - The Build toolbar stays disabled, as in Test mode.
- **AC-M7-07** `[Browser]` (§2, §5). *Revised 2026-11-21.* **Leaving the replay.**
  - *Revised by AC-M13-13 (2026-11-30):* the result panel comes back over the moment of failure (or the moment a vehicle left the road), not the run's last frame.
  - **Result** (`replay-close`), Esc and the browser's Back button go back one screen, as in AC-M6-06. The result panel appears again over the run's last frame, exactly as it was before, with all its M6 buttons.
  - **Back to build** (`replay-build`) does the same as the panel's Back to build. You're back in Build with everything as it was before the test (AC-M6-13).
  - The replay is dropped whenever you return to Build, by any route (including Next and Level select; *Retry removed 2026-11-22 (M8 play-testing)*), and whenever another level is loaded. `getSim()` and `getReplay()` are then null. A new test makes a new replay.
  - The replay never changes the design: it's deep-equal to the design before the test.

## The scrubber and the controls
- **AC-M7-03** `[Browser]` (§5). *Revised 2026-11-21.* **Scrubbing.**
  - The scrubber runs from frame 0 to the last frame. Its value is always the frame shown, `getReplay().frame`, and the canvas, the clock and the stress colours all show that frame.
  - Setting the scrubber to any frame k shows frame k exactly, whether you drag it, tap the track or use the keyboard. Reaching k by any route gives the same state: scrubbing back and forth, stepping, playing or jumping.
  - Dragging the scrubber pauses playback.
  - The clock (`replay-clock`) shows the frame's simulated time to two decimal places, for example "12.35 s". Unlike the live clock, it keeps going past the result during the play-on. The `result` mark shows when the result came.
- **AC-M7-04** `[Browser]` (§5). *Revised 2026-11-21.* **Marks on the scrubber, and Jump to failure.**
  - Each mark from AC-M7-08 is drawn on the scrubber track at its frame (`replay-mark`, with `data-kind` and `data-frame`):
    - the `failure` mark in the danger red of the stress colours;
    - `break` marks in the warning yellow;
    - the `result` mark in dark grey.
  - **Jump to failure** (`replay-jump-failure`) pauses at the moment of failure (frame b − 1). One step forward then shows the member broken. The button is shown only when there's a `failure` mark.
  - **Previous mark** and **Next mark** pause at the nearest mark before or after the frame shown. Several marks on the same frame count as one. Each button is disabled when there's no mark in its direction.
  - This replaces the first draft's "0.5 s before the failure, while playing".
- **AC-M7-05** `[Browser]` (§5). *Revised 2026-11-21.* **Playing, slow motion and stepping.**
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* only the Test bar changes (AC-M20-30). The replay keeps its three buttons, and they do what AC-M5-16 said before that.
  - **Pause**, **Play** (1×) and **Slow-mo ¼×** work as in the Test bar (AC-M5-16). Over 4 s of real time, the replay moves on 4 s or 1 s of simulated time respectively, within 5%.
  - **Step back** and **Step forward** pause and move exactly one frame. Step back does nothing at frame 0, and Step forward does nothing at the last frame.
  - Playing stops, paused, on the last frame. Play from the last frame starts again from frame 0.
  - **Keys:**
    - P plays or pauses, S plays in slow motion, `,` steps back, `.` steps forward, and Esc goes back to the result panel.
    - When the scrubber has keyboard focus, ← and → step one frame, and Home and End go to the first and last frame. These are the range input's own keys.
    - Otherwise the arrow keys pan the camera, as in AC-M12-11. (The first draft used ← and → for stepping, which clashed with this.)
- **AC-M7-06** `[Browser]` (§5). *Revised 2026-11-21.* **Each frame is drawn as the live run drew it.**
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the replay and its key show the stripes too (AC-M23-66).
  - Members show the stress colours of AC-M5-15, from that frame's utilisation. `getReplay().members` on frame k is equal to what `getSim().members` was on live frame k: band, colour, utilisation and broken flag.
  - Broken members are drawn as snapped stubs and loose anchors as loose. Vehicles are drawn where their wheels were, including vehicles that are hanging or falling. All of this is as in Test mode.
  - The stress legend from the Test bar is shown in the replay bar.

## What is highlighted at the failure
- **AC-M7-10** `[Browser]` (§5, §9.1). **The first failure stands out on every frame.**
  - The member that broke first has a halo in the highlight colour (#ffd54f, the Build selection colour) under its stress colour, on every frame. The halo goes round the whole member before the break, and round the stubs after it. Its two end joints are ringed.
  - For an anchor pull-out, the anchor is ringed instead, and `highlight.member` is null.
  - **Where the vehicles were:** a see-through outline of each vehicle, as it was at the moment of failure, is drawn on every frame, like the vehicle in Force Analysis. The leading vehicle's front axle is within 1% of the span of the failure banner's position (`SimResult.failure.vehicleXRatio`).
  - Later breaks are marked on the scrubber but aren't highlighted on the bridge, so the first failure stays clear.
  - With no `failure` mark, nothing is highlighted, and `highlight` is null.
- **AC-M7-11** `[Browser]` (§5). **The failure banner stays in view.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* the slot in the bar holds Help me fix it, not Explain, and is wider.
  - After a failure, the replay bar shows the same failure banner text as the result panel (AC-M6-14), in `replay-banner`.
  - After a win, the banner is hidden.
  - The bar leaves room for M9's Explain button (AC-M9-13).

## Determinism in the browser
- **AC-M7-12** `[Browser]` (§14.2). **The replay shows exactly what you saw.**
  - Pause a live test at some frame k, and read `frame`, `joints` and `members` from `getSim()`. Then play on to the result, open the replay and set the scrubber to k. The `joints` and `members` from `getReplay()` are exactly equal (`===`) to the values read live.
  - This is checked at three frames: one before the failure, the moment of failure, and one during the play-on.

## Touch, layout and speed
- **AC-M7-13** `[Browser]` (M12). **Replay works by touch.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* Help me fix it is one of the bar's buttons, in Explain's place.
  - In both iPad orientations (1024 × 768 and 768 × 1024, DPR 2), every replay control and the result panel's Replay button meet the 44 × 44 px rule, and nothing is cut off. The bar may wrap onto two rows, with the scrubber on a row of its own.
  - The scrubber's track is at least 300 px long, and its thumb is at least 44 px tall and 44 px wide. Dragging the thumb with a finger scrubs, and tapping the track jumps to that point.
  - Two-finger pan and pinch zoom work during the replay, whether it's playing or paused, and they don't move the scrubber. Taps on the bridge don't edit the design.
  - Every replay key (P, S, `,`, `.` and Esc) has an on-screen control (AC-M12-19).
- **AC-M7-14** `[Logic]` (§5, §14.2). *Revised 2026-11-21 (decision 1).* *Revised 2026-12-23 (review R1: going back in a replay froze; the user agreed; built with AC-M19-24 to 28)*: the limits below replace the 0.5 s, 1 s, 0.25 s and 4 s ones. **Seeking is quick.**
  - *Revised by AC-M13-12 (2026-11-30):* the longest run is 3,720 frames (a 60 s timeout plus 2 s).
  - *Revised 2026-12-07 (user, test-speed decision 3: one timing on a busy 4-CPU machine measured 0.51 to 0.53 s):* the time to the last frame is the middle of three seeks, each from a fresh start. The limit is unchanged.
  - *Revised 2026-12-22 (user: Last crossing took 0.51 s on a slow CI machine and about 0.6 s on another):* the limit to the last frame is 1 s for The canyon and Last crossing, the two biggest, and stays 0.5 s for the others. The random-seek limit is unchanged.
  - **Starter levels:** for each starter level's reference design, seeking from the start to the run's last frame takes under 10 ms (the middle of three, each from a fresh start), and so does the median of 20 seeks to random frames, forward or backward.
  - **The worst case:** a 200-member bridge that **stands** for the whole run, with a car: a Warren truss with a support under every fifth deck joint (`standingWarren()` in `tests/support/trusses.ts`). Seeking from the start to the end of the longest run (3,720 frames), and from the end back to the start, each take under 10 ms. (`warren(50)` on its own, a 100 m span only 2 m deep, collapses at the start, so timing it measures a wreck. AC-M5-18's test uses the standing bridge too.)
  - **Playing and stepping** cost no simulation step. Keeping the run log (the marks and the frame count) adds at most 0.5 ms to a frame of the test.

## Saving progress
- **AC-M7-15** `[Browser]` (§2, §11). **The replay doesn't touch saved data.**
  - The run's result is saved when the result panel first appears (M6), before any replay.
  - Opening the replay, scrubbing it and leaving it leaves `localStorage` exactly as it was, with every key and value unchanged.
  - Replays are never saved. If you reload the page during a replay, the game opens as M6 does after any reload, with no replay and no error.
  - So there's no old replay data to upgrade, and the save format doesn't change.
  - The replay reads the frames the test already keeps, so it adds no noticeable memory (AC-M7-01). *Revised 2026-12-23 (review R1).*

## Implementation tests expected
- **Unit:**
  - converting between frames and time;
  - the break-frame rule, including a break at the first substep of a frame;
  - building the marks list;
  - the player: play, pause, speed, stepping, seeking forward and backward, jumping, previous and next mark, and the end of the run;
  - formatting the clock text.
- **Integration:**
  - the live run against the replay's frames, reached by stepping and by seeking both ways;
  - `TestSession`, then the replay source, then the player, then the renderer drawing the replay's frame;
  - the game flow from the result panel to the replay, back to the result panel, then to Build, with the replay dropped.
- **E2E:** **WF-07** (learn from failure), in its M7 form:
  1. A wood bridge fails under the truck, and the banner names member X.
  2. Replay opens at the moment of failure, with X highlighted.
  3. One step forward shows X broken.
  4. Back to build, strengthen the bridge (for example, steel instead of wood), test again and pass.

  M9 extends it with Explain and See it.

## Manual sign-off
Use the single-file build on your laptop, then the iPad when one is available, and look out for the following.

**Watching a failure**
- [x] After a failure, Replay takes you straight to the moment the member breaks, and you can see which member it is without hunting for it.
- [x] Stepping frame by frame around the failure shows the member at its highest stress and then snapping. Can you see *why* it went, from the stress colours building up and where the vehicle is?
- [x] The see-through vehicle at the failure position helps rather than clutters the view.
- [x] The banner in the replay bar and the highlighted member agree.

**Scrubbing and the controls**
- [x] Dragging the scrubber back and forth feels smooth. Dragging backwards re-runs from the start, so check it doesn't lag on a starter level (expected well under a second). If it does, keeping a snapshot every few seconds is a cheap fix.
- [x] The marks are easy to see, and Previous and Next mark are a quick way to get between breaks.
- [x] Slow-mo ¼× and frame stepping are enough. Or would you like a slower speed, or a fast forward past the vehicle's approach?
- [x] `,` and `.` for stepping feel natural, and the arrow keys still pan the camera.

**Getting out**
- [x] Result, Esc and the browser's Back button take you back to the result panel. Back to build takes you straight to Build with everything as it was before the test. No screen feels like a dead end.
- [x] A replay after a win is worth having.

**On the iPad (with M12's checks)**
- [ ] (Deferred: no tablet yet) Scrubbing with a finger, the step buttons, and two-finger pan and zoom during the replay all work in both orientations.

## Later (not in M7)
- **Sharing a replay.** Because the simulation is deterministic, a replay could be shared as the level ID and version, the design, the vehicle choice and a physics version, then re-simulated by whoever opens it. This belongs with Sharing in REQUIREMENTS §11. One caveat: the physics uses `Math.hypot`, `Math.sin`, `Math.cos` and `Math.atan2`, which JavaScript doesn't require to give identical results in every browser engine. So a run re-simulated in Safari might differ slightly from one in Chrome. M7's replay isn't affected, because it re-runs in the same browser that ran the test (since the 2026-12-23 revision, because it shows the run's own frames).
- **Scrubbing back during a live run**, and **replaying the last run from Build**: both in the backlog (REQUIREMENTS §16).
- **Snapshots every few seconds**, if seeking backward ever feels slow on big bridges.
