# Replay fix (review R1, option (c)): approved criteria, and how they were decided

**Status: approved 2026-12-23 (the user), all six questions as recommended.** The wording is now in `docs/acceptance/M07-replay.md`, `M09-explanations.md` and `M19-usability.md` ("Replay fix"), which are what counts; this file is the record.

**Renumbered after approval:** the new criteria were approved as AC-M19-23 to 27. M19b2's play-test had already taken AC-M19-23 in another chat, so they are **AC-M19-24 to 28**, in the same order. Only the numbers changed.

**Size, still open:** M19b2's limit is now 362,000 (was 356,898) and M18b2's target 369,500 (was 364,400), both agreed in that chat. With the 500 bytes agreed here they would be **362,500** and **370,000**. The final numbers are set once M19b2 has merged. 370,000 is only 143 bytes under the overall limit (370,143), which has to be decided before M18b2 is built.

**What changes for you:** stepping back, jumping back and dragging back in a replay no longer freeze. Nothing else looks or scores differently.

## 1. The design, checked with a throwaway prototype

**The replay draws every frame from the frames the game already keeps, in both directions.** It no longer runs a simulation at all. That also settles what happens after going back: playing, stepping or jumping forward from there is just as quick, because there is nothing to catch up on.

**What the replay reads, and whether the kept frames have it:**

| Read by | What | In the frames? |
|---|---|---|
| The bridge, joints, anchors, ringed joints | positions | Yes |
| Stress colours, danger halo, broken pieces, `getReplay()` | stress and broken flags | Yes |
| Loose anchors | released flags | Yes |
| Vehicles, and their outlines at the failure | wheels and state | Yes, **except which vehicle it is** |
| Effects (splinters, puffs, splashes, dust, flag, confetti) | already read the kept frames | Yes |
| Halo, marks, banner, clock, scrubber | the run's marks and frame number | Not needed |
| The scene behind the result panel | the same as the replay | Yes |

**Missing:** only the names: vehicle, joint, member and anchor IDs. They never change during a run, so the replay reads them once from the stopped run. Extra memory per frame: **none**.

**How long the frames are kept:** as now. They belong to the test, stay while its result panel or replay is open, and go when you return to Build, start another test or change level.

### Measured (prototype against `main` at `26fbd13`)
Same machine type and method as `2026-12-long-span-baseline.md`; 5 fresh pages for the prototype, 3 for today. Drags: 3 each. Middle values, in milliseconds. "iPad" is the stand-in (CPU slowed 4 times), not a real one.

| How long the page is blocked | Last crossing, laptop | Last crossing, iPad | Large sandbox, laptop | Large sandbox, iPad |
|---|---|---|---|---|
| Step back from the end: today | 391 | 1,679 | 1,226 | 5,144 |
| **Step back from the end: prototype** | **0.2** | **1.0** | **0.2** | **0.8** |
| Jump back to the middle: today | 237 | 925 | 521 | 3,186 |
| **Jump back to the middle: prototype** | **0.1** | **0.6** | **0.1** | **0.8** |
| Drag back, longest gap between screen updates: today | 450 | 2,548 | 933 | 6,356 |
| **Drag back, the same: prototype** | **18** | **89** | **23** | **224** |

- The slowest single seek in any prototype run was 1.7 ms. Drawing the frame comes on top, as it does today: 1 to 3 ms on the laptop, 4 to 16 ms on the stand-in.
- The prototype's drag gaps on the stand-in are its ordinary painting speed (the baseline had 76 and 235 ms between frames), not a freeze.
- **Same picture:** 23 runs (the ten main levels' references, the large sandbox, and 12 losing attempts), 367 seeks back and forward. Every canvas pixel and every reported value matched today's game, and so did the scene behind the result panel.
- **Memory:** with the replay open, Last crossing uses 2.5 MB more than Build, and the large sandbox 3.5 MB. That is the same as today, to within 0.1 MB. Both builds give it back on returning to Build (about 0.2 MB stays after three tests, in both).
- **Size: +87 bytes**, on `main` (352,881 → 352,968) and on M19b2 as it stands (356,876 → 356,963). It's a prototype; the real build may differ a little.

## 2. Approved criteria that change

### AC-M7-01

| Now | Proposed |
|---|---|
| **The replay re-runs the test; nothing is stored per frame.** | **The replay shows the frames the test kept; it never re-runs the test.** |
| The replay covers every frame from 0 to the frame on which the run stopped (`frameCount` is `resultFrame + 61` after a win and `+ 121` after a loss, AC-M13-12). Frame k is at simulated time k/60. | *Unchanged.* |
| The replay source holds only the run's inputs, its marks and its frame count. Its size doesn't grow with the length of the run: a 60 s run and a 5 s run of the same design have sources of the same size. | The test keeps each frame once, as it runs, and the replay reads those same frames: it makes no copy and never changes them. The run log still holds only the marks and the frame count, so its size doesn't grow with the length of the run. |
| Seeking forward steps on from the frame shown (no restart). Seeking backward re-runs from frame 0 (exactly one restart). Playing and stepping forward never restart. | Seeking, stepping and playing, forward or backward, run no simulation step and build no simulation. |
| Nothing is kept once you leave the replay and its result panel. | *Unchanged.* |

### AC-M7-14

| Now | Proposed |
|---|---|
| **Starter levels:** seeking from the start to the run's last frame takes under 0.5 s (1 s for The canyon and Last crossing), as the middle of three seeks, each from a fresh start. The median of 20 seeks to random frames takes under 0.25 s. A full re-run of a starter level takes about 0.1 s. | **Starter levels:** for each starter level's reference design, seeking from the start to the run's last frame takes under **10 ms** (the middle of three, each from a fresh start), and so does the median of 20 seeks to random frames, forward or backward. |
| **The worst case:** on the 200-member bridge that stands for the whole run, seeking from the start to the end of the longest run (3,720 frames) takes under 4 s. | **The worst case:** on the same bridge and run, seeking from the start to the end, and from the end back to the start, each take under **10 ms**. |
| **Playing and stepping forward** cost one simulation step per frame, with no restart, so 1× keeps up with real time (AC-M5-18's 8 ms per frame). Keeping the run log adds at most 0.5 ms to a frame. | **Playing and stepping** cost no simulation step. Keeping the run log adds at most 0.5 ms to a frame of the test. |
| If seeking backward on big bridges ever feels slow, keeping a snapshot every few seconds is the planned fix. | *Removed: this is that fix.* |

### Smaller matching changes

| Where | Now | Proposed |
|---|---|---|
| **AC-M7-02** (bit for bit), first line | "…however it was reached (stepping forward, seeking forward, or seeking backward with a restart). Every value is exactly the same" | "…however it was reached (stepping or seeking, forward or backward). Every value is exactly the same **as in the run, and as in a separate fresh run of the same test**" |
| **AC-M7-02**, second-last point | "The replay's `SimResult` and marks match the live run's." | "The fresh run's `SimResult` and marks match the live run's." (The replay has no simulation of its own to ask.) |
| **AC-M7-15**, last point | "Nothing is stored per frame, so the replay adds no noticeable memory (AC-M7-01)." | "The replay reads the frames the test already keeps, so it adds no noticeable memory (AC-M7-01)." |
| **AC-M9-19**, third point | "The diagnosis of the replay's re-run (M7) equals the live run's…" | "The diagnosis of a fresh re-run of the test equals the live run's…" |

AC-M7-02 stays as strict: every number, `Object.is`, the same six runs, every frame. The separate fresh run is there so the test can't pass by comparing the kept frames with themselves.

**Notes to bring up to date, not criteria:** M7's decisions 1 and 7, its "Conventions" and its implementation test list; REQUIREMENTS §14.1 ("re-run player") and §16 item 7 ("no stored frames"); `docs/design/brief.md` line 355.

## 3. New criteria: AC-M19-24 to 28

They go in **M19**, as a small slice named "Replay fix". M19 is "Usability after the independent review", and R1 comes from that review. New IDs in M7 would turn `main` red, because M7 is `done` and all its tests must pass; M19 is in progress and lists what's built.

- **AC-M19-24** `[Logic]` (R1; revises AC-M7-01). **The replay runs no physics.**
  - After a run has stopped, no simulation is built and none is stepped by: opening the replay; each of its controls (play, slow-mo, step, scrub, jump to failure, previous and next mark); closing it; or the scene behind the result panel.
  - This includes playing, stepping and jumping forward after going back.
  - Checked by counting, not timing, on a win and on a loss.
- **AC-M19-25** `[Browser]` (R1; AC-M7-14, AC-M14-26). **Going back doesn't freeze.**
  - On Last crossing's reference and on the baseline's large sandbox design (110 joints, 270 members), each of these blocks the page for at most **10 ms** on the laptop and **20 ms** on the iPad stand-in (CPU slowed 4 times), as the middle of five: a step back from the end; a jump from the end to the middle; a jump from there to the start; a jump to the end; and a step forward straight after a step back.
  - Dragging the scrubber from the end to the middle: no single scrubber event blocks the page for longer than that, and the frame shown at the end is the one under the thumb.
  - Drawing the frame is not included: AC-M14-26 covers it.
  - *Measured 2026-12-23 (prototype):* at most 0.3 ms on the laptop and 1.7 ms on the stand-in. Today: 237 to 1,226 ms and 925 to 5,144 ms, going back.
- **AC-M19-26** `[Logic]` (AC-M7-02). **The replay shows exactly what it showed before.**
  - On every frame of a win, a loss with breaks, a soil anchor pulling out and a two-truck convoy, reached forward and backward, these equal what is drawn from a fresh simulation stepped to that frame, with `Object.is` on every number: the drawn structure, the drawn vehicles and the effects.
  - The halo, ringed joints and vehicle outlines are those of the moment of failure, wherever you came from.
  - The result, stars, cost, `SimResult` and physics fingerprints are unchanged. No physics file changes.
- **AC-M19-27** `[Logic]` + `[Browser]` (AC-M7-01, AC-M7-15). **The frames go when you leave.**
  - Opening the replay copies no frames, and using it changes none.
  - Back to build, starting another test, and changing level each drop the test, its frames, the replay and the result scene.
  - After three tests of the large sandbox design, each replayed and left with Back to build, the page holds at most **1 MB** more than after the first. *(Measured: 0.2 MB, today and with the prototype. One run's frames are 2.2 MB, so keeping even one would fail.)*
- **AC-M19-28** `[Browser]` (AC-M14-27). **Size.** The single file is at most **M19b2's final limit + 500 bytes**: 357,398 with today's 356,898. The 370,143 limit stays. *(Prototype: +87.)*

## 4. Size targets that move with it

- **AC-M18-57** (M18b2): 364,400 → **364,900** (+500).
- The same +500 in the tests for AC-M18-08, AC-M19-08, AC-M19-15 and AC-M19-21, which carry the current target.
- M19b2 has 22 bytes to spare, and its play-test changes will probably raise its limit. Both numbers above then rise by the same amount.

## 5. Existing tests that must change

Found by running the M7, M9, M13 and M14 replay tests and the unit and integration tests against the prototype: 28 files pass untouched and these 4 fail. The build applies the changes as a patch in `tests/m19-updates/`, so `main` stays green.

| File | Why |
|---|---|
| `tests/acceptance/m07/rerun.test.ts` (AC-M7-01, 02, 08) | It builds players without frames, counts restarts, and asks the replay's simulation for its result. It gets the run's frames, counts simulation steps (none), and compares with a separate fresh run as well |
| `tests/acceptance/m07/performance.test.ts` (AC-M7-14) | The same, and the new limits |
| `tests/acceptance/m09/determinism.test.ts` (AC-M9-19) | It asks the replay's simulation for its `SimResult`; it re-runs the test itself instead |
| `tests/unit/replay/player.test.ts` | Its stand-in simulation only counts steps; it gets stand-in frames |
| Six size tests: `m18/size`, `size-m18a2`, `size-m18b2`; `m19/size-m19a`, `size-m19b1`, `size-m19b2` | The new targets (section 4) |

Two record copies in `tests/m13-updates/acceptance/m07/` (`rerun` and `performance`) also have to go: nothing runs them, but they are type-checked. Found by the full run; the patch removes them.

**Checked 2026-12-23, before calling the tests done:**
- **On today's game** the new tests fail for the right reason: AC-M19-24 sees a simulation built and stepped, AC-M19-25 measures 366 to 4,635 ms for a step back, and AC-M19-27 gets copies of the frames. With the patch, 22 of the 61 tests in the four changed files fail (stepping, copying, or over 10 ms).
- **Guards:** AC-M19-26, the memory half of AC-M19-27 and AC-M19-28 pass today and must keep passing. The first two were shown to fail when broken on purpose (drawing one frame early; never letting go of a run's frames).
- **With the prototype** every acceptance test of M2 to M19 that is switched on passes, in the browser and out, and so do the 15 end-to-end tests. (`npm run typecheck` failed first, because of the two record copies; it passes with them gone.)
- **On top of M19b2** (`fd5ae99`) the patch applies cleanly, and the new tests, M7's logic tests, M9's determinism tests and the player's unit tests pass with the prototype. The file is 361,596 bytes (361,509 + 87).

## 6. Questions

1. **The design:** draw every replay frame from the kept frames, forward as well as back? **Recommended: yes.** Alternative: kept frames only for going back, with the simulation catching up afterwards; that would bring the freeze back when you play on.
2. **AC-M7-01:** the wording in section 2? **Recommended: yes.**
3. **AC-M7-14:** the wording in section 2, with 10 ms limits? **Recommended: yes.**
4. **The smaller changes** to AC-M7-02, AC-M7-15 and AC-M9-19, and the notes? **Recommended: yes.**
5. **The new criteria AC-M19-24 to 28,** in M19, with their limits (10 ms laptop, 20 ms iPad stand-in, 1 MB)? **Recommended: yes.** Alternative: the same criteria as AC-M7-16 to 20, with M7 reopened.
6. **Size:** 500 bytes for this slice, and M18b2's target up by the same 500 to 364,900? **Recommended: yes.** Alternative: 250 bytes, closer to the prototype's 87, with less room if the real build needs more.
