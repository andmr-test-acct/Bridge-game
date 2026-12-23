# Long-span speed baseline (review R2), 2026-12-23

Taken before M18d1. Measurements only: nothing in `src/`, `tests/` or any criterion changed.

- **Game code:** `main` at `68616db` (includes the cable solver guard, PR #79).
- **Machine:** cloud container, 4 cores of an Intel Xeon at 2.10 GHz, 15 GiB, Linux 6.18.44, no GPU. Nothing else of ours ran.
- **Browser:** headless Chromium 159.0.8154.112 (Node 22.24.0).
- **"Laptop":** 1280 × 800, DPR 1, not slowed. **"iPad stand-in":** 1024 × 768, DPR 2, touch, CPU slowed 4×. No real iPad was used.
- Every figure is **median (lowest–highest)**, in milliseconds unless it says otherwise.

## The four cases

| Case | Joints / members / anchors | Vehicle | Result | Run length | Frames kept |
|---|---|---|---|---|---|
| First crossing (reference) | 7 / 15 / 4 | the level's | win | 4.2 s | 311 |
| Stone viaduct (reference, with its piers) | 29 / 72 / 4 | the level's | win | 9.5 s | 632 |
| Last crossing (reference) | 34 / 69 / 4 | the level's | win | 13.7 s | 882 |
| Large sandbox | 110 / 270 / 4 | heavy truck | win | 6.5 s | 452 |

The large sandbox design is the size asked for (the sandbox allows more). "Method" says how to make it.

## Measured

### 1. Simulation: a whole test run

"Total" is every frame stepped, logged and kept, as a test does it, without drawing. It is the second and later runs; a first run took up to 3 times as long.

| Case | Laptop: total | Laptop: per frame, mean / p95 | iPad stand-in: total | iPad stand-in: per frame, mean / p95 |
|---|---|---|---|---|
| First crossing | 19 (18–26) | 0.06 / 0.09 | 89 (77–116) | 0.28 / 0.97 |
| Stone viaduct | 143 (132–149) | 0.23 / 0.30 | 622 (605–647) | 0.98 / 1.75 |
| Last crossing | 356 (332–365) | 0.40 / 0.55 | 1,602 (1,585–1,668) | 1.81 / 2.77 |
| Large sandbox | 931 (772–960) | 2.06 / 2.34 | 4,097 (3,703–4,230) | 9.07 / 10.75 |

Keeping the log and the frames adds little: the bare physics took at most 16% less than the total (2% less on the large design).

### 2. Drawing during a test

**Paused** is AC-M14-26's method (pause at 4.5 s, or half way for First crossing; 120 or more frames; no rebuilds in any run). **Running** is the same run resumed for 3 s. Both are the script time of `draw()`, not the simulation and not the painting.

| Case | Laptop paused: mean / p95 | iPad paused: mean / p95 | iPad running: mean / p95 | iPad running: time between frames |
|---|---|---|---|---|
| First crossing | 0.6 / 0.8 | 2.5 (2.4–2.6) / 3.3 (3.1–3.4) | 3.1 / 5.3 | 59 |
| Stone viaduct | 1.2 / 1.6 | 4.8 (4.6–5.1) / 6.2 (5.8–7.0) | 5.9 / 7.5 | 73 |
| Last crossing | 1.0 / 1.4 | 4.0 (3.9–4.2) / 5.0 (4.9–5.5) | 5.3 / 7.0 | 76 |
| Large sandbox | 2.2 (1.8–2.5) / 3.0 (2.5–3.5) | 7.6 (7.2–8.1) / 9.4 (9.0–10.4) | 9.6 / 12.9 | 235 (214–259) |

- AC-M14-26's bounds are 8 and 16 ms locally (12 and 24 in CI) for the iPad stand-in, and a mean of 4 (6) for the laptop. All cases pass. The large design's mean is at the local limit.
- Time between frames on the laptop was 17 ms (60 a second) except the large design: mean 19, p95 27.
- On the stand-in, headless painting sets the frame rate (M14d's probes found the same), so the last column is **not** the iPad's frame rate. The large design is about four times worse than the others, at about 4 frames a second.

### 3. Replay

In the game, through the replay bar. The time is how long the page is blocked, before drawing.

| Case | Step forward | Step back (from the end) | Jump to the start |
|---|---|---|---|
| **Laptop** | | | |
| First crossing | 0.2 | 24 (20–38) | 0.5 |
| Stone viaduct | 0.3 | 143 (133–152) | 1.1 |
| Last crossing | 0.5 | 479 (353–565) | 1.0 |
| Large sandbox | 2.0 | 925 (868–1,289) | 1.3 |
| **iPad stand-in** | | | |
| First crossing | 1.1 | 124 (109–181) | 2.5 |
| Stone viaduct | 1.6 | 625 (604–1,030) | 4.1 |
| Last crossing | 1.9 | 1,592 (1,517–2,300) | 5.2 |
| Large sandbox | 8.1 | 4,631 (3,367–7,005) | 6.4 |

The same seeks on `ReplayPlayer` alone were about as long or shorter: on the laptop, one step back from the end took 16, 132, 337 and 916 ms, and from half way about half as long.

**Dragging the scrubber** from the end to the middle: 30 mouse moves over about 0.5 s.

| Case | Seeks that ran | Longest the screen didn't update | From the first move to the final frame shown |
|---|---|---|---|
| **Laptop** | | | |
| First crossing | 22 (20–23) | 68 (64–88) | 493 |
| Stone viaduct | 5 (4–6) | 285 (237–306) | 619 |
| Last crossing | 3 | 435 (420–444) | 796 |
| Large sandbox | 2 | 971 (804–1,417) | 1,458 (1,270–2,045) |
| **iPad stand-in** | | | |
| First crossing | 6 (5–8) | 568 (555–635) | 565 |
| Stone viaduct | 2 | 992 (951–1,996) | 980 (948–1,990) |
| Last crossing | 2 | 2,435 (2,260–3,619) | 2,421 (2,255–3,618) |
| Large sandbox | 2 | 6,209 (5,782–7,374) | 6,215 (5,788–7,389) |

The browser already groups mouse moves: it sends the scrubber about one new value per frame it can paint, not all 30.

### 4. Memory: the frames kept for one run

| Case | Raw numbers in the frames | Growth of the browser's memory |
|---|---|---|
| First crossing | 96 KB | 341 KB |
| Stone viaduct | 749 KB | 1,218 KB |
| Last crossing | 1,062 KB | 1,812 KB |
| Large sandbox | 1,880 KB | 2,230 KB |

After the frames were dropped, 28 to 47 KB stayed. That was in a bare page, not after moving round the game's screens.

## What it means for M18d1's 32 m spans (estimates)

1. No 32 m level exists yet, so everything here is worked out from the table above.
2. Cable-stayed's reference (30 joints, 63 members, 13.2 s; AC-M18-35) is about Last crossing's size. Expect its running speed, and a step back of about 0.5 s on the laptop and 1.6 s on the stand-in.
3. A dense 32 m design (AC-M18-43: 110 / 270) costs about what the large sandbox does per frame: simulation 2 ms on the laptop, 9 ms on the stand-in.
4. On the stand-in, that plus 10 ms of drawing is more than one 60 Hz frame (16.7 ms), before painting. Expect it to stutter. On the laptop it fits.
5. A longer crossing makes replay worse in proportion. At 13 s, a step back on the dense design would be about 2 s on the laptop and 9 s on the stand-in.
6. The worst case is the 60 s time limit (3,720 frames): eight times the large sandbox's frames, so about 18 MB kept.
7. Before relying on the stand-in, try the dense design on a real iPad.

Not measured: analysis time, touch snapping, a real tablet, Safari, a touch drag, a held step-back key.

## The backward replay decision (R1)

**Chosen 2026-12-23 (the user): (c)**, as its own small slice after M18c and before M18d1. Not built yet. AC-M7-01 and AC-M7-14 are to be revised (agreed in principle; the exact wording comes to you when the slice is planned). The slice needs a size estimate, and the file size limit has to be settled first.

Going back re-runs the test from the start, on the main thread.

1. **(a) Leave it.** No work. A step back stays at 0.1 to 1.6 s on the three levels (stand-in), and more on big sandbox or 32 m designs.
2. **(b) One seek per animation frame.** No criterion change. **It would barely help a drag:** Chromium already does about this (2 or 3 seeks in the slow cases). It does nothing for a step back. It could help a held step-back key (not measured).
3. **(c) Draw backward seeks from the kept frames. ← Chosen.** A seek would then cost only a draw: about 3 to 10 ms on the stand-in (an estimate from the paused figures). The memory is already used. The frames hold every value AC-M7-02 compares, so that test stays as strict. It needs:
   - AC-M7-01 revised ("nothing stored per frame", "exactly one restart") and AC-M7-14 reworded;
   - the replay's drawing, highlight and vehicles to read a frame instead of the player's simulation;
   - new expectations in the M7 tests that count restarts;
   - some bytes in the single file (not measured), with little room under the size limit.

**Recommendation: (c)**, as its own small slice before M18d1. It is the only option that removes the delay. (b) is not worth building on its own.

(Another way, not in the list: run the backward seek in short slices, as the result panel does. The screen would stay live, but the wait would be no shorter.)

## Method, to repeat after M18d1

Run one measurement at a time, with no builds or test suites alongside. Use `npm ci` and `npm run build:test`, then a Node script using the repository's `playwright` and `esbuild`. Serve `dist-test/` with the headers `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` (finer timers). Throttle with CDP `Emulation.setCPUThrottlingRate` rate 4.

- **Loading a case:** `__bridgeTest.loadLevel(<level file>)`, then `loadDesign(JSON of its reference)`. Sandbox: the Sandbox menu button, vehicle picker "heavy-truck", then `loadDesign`. Set `setSceneryClock(0)`.
- **Simulation** (7 runs after 1 warm-up, fresh page per case): a bundle of the game's modules. `new TestSession(level, design)`, then `advance(1/60)` until `ended`, timing each call. Bare physics: `createSimulation` and `step()` to the same frame.
- **Seeks on the player** (same bundle): `new ReplayPlayer(session.replaySource)`; time `seek` to the last frame, last − 1, last, 0, and half way − 1.
- **Memory** (7 fresh pages): after a warm-up run, collect garbage twice and read `Runtime.getHeapUsage` (heap plus backing stores); run and keep only `session.frames`; read again.
- **Drawing** (5 fresh pages per case and screen): press Test, pause with P, wait for a valid cache, throttle, `resetFrameStats()`, wait for 120 frames, read `getFrameStats()`. Press P, wait 3 s, read again.
- **Replay** (5 fresh pages): run to the result, open Replay, pause, throttle. Time the Step buttons' `click()` and the scrubber's `input` event. For the drag, send `Input.dispatchMouseEvent` 30 times, 16 ms apart, without waiting for replies; count the `input` events and the longest gap between animation frames.

The large sandbox design: columns every 0.5 m from x = 0 to 12; rows at y = 0, −0.5, −1, −1.5; 12 more joints at y = −2 for x = 3 to 8.5. Road along y = 0, all else steel:

- chords along each row (the y = −2 row too);
- uprights between the four main rows at every column;
- one diagonal per panel between those rows, falling towards mid-span;
- uprights from y = −1.5 to the 12 lower joints;
- four more diagonals from y = −1.5 to y = −2: x = 2.5→3, 9→8.5, 3→3.5, 8.5→8.

That gives 110 joints and 270 members (A1 and A2 are the ends of the road row).
