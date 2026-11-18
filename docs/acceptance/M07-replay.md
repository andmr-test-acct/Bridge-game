# M7: Replay, Acceptance Criteria

**Status:** Draft, awaiting approval
**Goal:** a replay of every test run that you can scrub through and slow down, with the first failure marked on it (§5).

- **AC-M7-01** `[Logic]` (§5). Test runs are recorded at least 60 times per simulated second, for up to the most recent 120 s. For a design with 200 members, the memory used stays under 50 MB.
- **AC-M7-02** `[Logic]` (§14.2). The replay and the simulation always agree. Scrubbing to any recorded time t shows the same state as running the same design and seed again up to t, to within 1e-9 m for every joint.
- **AC-M7-03** `[Browser]` (§5). After a run, the replay timeline appears. Dragging the scrubber to time t shows the frame closest to t, within 1/60 s.
- **AC-M7-04** `[Browser]` (§5). When a run fails, the timeline has a marker at the moment of the first failure. **Jump to failure** moves the replay to 0.5 s before that moment, and the member that broke first is highlighted while the replay plays.
- **AC-M7-05** `[Browser]` (§5). The replay has these controls:
  - **Play** and **Pause**;
  - a 0.25× speed;
  - **step forward** and **step back** by one frame, with the → and ← keys.
- **AC-M7-06** `[Browser]` (§5). Live stress colours appear in the replay as well, and on each frame they match the utilisation that was recorded.
- **AC-M7-07** `[Browser]` (§5). Leaving the replay returns to Build mode with the design unchanged. Starting a new test throws away the previous recording.

## Implementation tests expected
- **Unit:**
  - the recording buffer, which keeps only the most recent frames;
  - finding the frame for a given time;
  - working out the failure marker.
- **Integration:** the simulation, the recorder and the replay player compared with a fresh run of the same simulation.
- **E2E:** **WF-07** (learn from failure), covering the banner and the replay. It's extended in M9.

## Manual sign-off
- [ ] Scrubbing back and forth is smooth.
- [ ] With the replay, it's easy to see *which* member failed first and *why*.
