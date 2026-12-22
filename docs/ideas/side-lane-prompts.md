# Side-lane chat prompts (agreed 2026-12-22)

Two small tasks beside the main M19b build. Run them **one after the other**, each in a fresh chat: A, then B. What the side lane is, and what comes after it: "The side lane" in `docs/PLANNING-SESSION.md`.

## Prompt A: the cable solver guard (AC-M18-45)

Model: Opus at medium effort (it's the solver).

```text
You are a build chat on the side lane. Task: build AC-M18-45, "The cable solver never throws", and nothing else. The user agreed on 2026-12-22 to build it early, beside M19b. Another chat is building M19b, so keep out of its files.

Work on this session's own branch, started from the latest main. Say which branch that is first.

Read, narrowly:
- docs/BUILD-SESSION.md, "Rules for a build session".
- AC-M18-45 in docs/acceptance/M18-real-bridges.md (all its bullets).
- docs/TESTING.md §7, rule 1, "A physics change".
- src/physics/static/solver.ts, equilibrium() and what calls it.

1. Fixture first. Find a design that makes today's loop throw "Cable slack iteration did not converge", and save it as tests/fixtures/designs/cable-loop-cycle.json. The scripts for the old Suspension draft are gone: rebuild a draft from AC-M18-41's figures and catch the design at the throw in an optimiser run, or find a smaller case with a seeded search. Prove that it throws today, and quote the output. If you can't find one, stop and tell the user: don't build the guard without it.
2. Write the failing acceptance tests from the criterion's "Tests" bullet, in tests/acceptance/m18/, with IDs starting AC-M18-45. Commit them separately, before the fix. Show the user a short list of what they check, and wait for their agreement: acceptance tests are approved inputs.
3. Build the guard: when the loop doesn't settle, the result is "not stable" (stable: false, slack cables listed), as for a mechanism. No new loop, no new limit, no new card or text. Every design that settles today must give exactly today's numbers.
4. Add AC-M18-45 to M18's list under "built" in tests/milestones.json only once its tests pass: the list blocks CI.

Checks: npm test, lint, typecheck, npm run test:coverage, npm run trace; --ids AC-M18-45; --only M4,M6,M7,M9,M10,M11,M13,M14,M18 (tracked, with test:frozen); npm run test:determinism, where no fingerprint may move; and the calibration check once, where no cost may move. If a fingerprint or a cost moves, stop: the fix is wrong. Never re-record a fixture.

Limits:
- Don't touch src/ui/, src/levels/, src/learning/, src/game.ts or docs/ideas/m19b-*. The browser check should pass through the existing Force Analysis. If it needs a UI change, stop and ask.
- Size: main has only a few hundred bytes to spare under its size test, and M19b2's limit is tight too. Measure with npm run build:single before and after, and report both.

Finish: update AC-M18-45's status, and the side-lane table in docs/PLANNING-SESSION.md. Leave the "Start here" sections alone: the M19b chats are editing them. Push, then tell the user the results with the five-line test cost note. Open a PR only when the user asks. Before it merges, check whether main has moved; if it has, update from main and wait for the checks again. Next is Prompt B in docs/ideas/side-lane-prompts.md.
```

## Prompt B: the long-span speed baseline (R2)

Model: Sonnet at medium effort. Start it after A has merged, so that it measures the solver we'll keep.

```text
You are a measuring chat on the side lane. Task: take the long-span speed baseline that has to exist before M18d1 (review item R2). Measure only: change nothing in src/, tests/ or any criterion, and fix nothing.

Work on this session's own branch, started from the latest main. Say which branch that is first.

Read, narrowly:
- The "Long-span performance baseline" and "Backward replay speed" rows of the backlog in docs/REQUIREMENTS.md.
- R1 and R2 in docs/ideas/2026-12-independent-review.md.
- AC-M14-26 (docs/acceptance/M14-visual-polish.md) and AC-M18-43 (docs/acceptance/M18-real-bridges.md): the frame-time method and its bounds.
- AC-M7-14 (docs/acceptance/M07-replay.md): the replay's limits.
- src/replay/player.ts and src/ui/test-session.ts: how seeking works, and which frames are already kept.

Measure four cases: First crossing, Last crossing, Stone viaduct (each with its reference design), and a large sandbox design (about 110 joints and 270 members, as in AC-M18-43, or the largest the sandbox allows; say which). Don't show the user, or write down, Last crossing's design: they're keeping it fresh. Its timings and part counts are fine.

For each case:
1. Simulation: total time for a whole test run, and per frame.
2. Drawing: mean and p95 frame time during a test, with AC-M14-26's method (iPad canvas slowed 4 times, then laptop).
3. Replay: one step forward, one step back, a jump to the start, and dragging the scrubber back from the end.
4. Memory: the size of the frames kept for one run.
Repeat each timing at least five times on a quiet machine, with nothing else running, and give the median and the spread. Record the commit, the machine and the browser. Keep scripts in the scratchpad, but put the commands and method in the report so that someone can repeat it after M18d1.

Write docs/ideas/2026-12-long-span-baseline.md: a results table, the method, and at most 10 lines on what it means for M18d1's 32 m spans. Separate what you measured from what you're estimating. Then set out the backward-replay decision (R1) for the user, using your numbers: (a) leave it; (b) one seek per animation frame, with no criterion change; (c) draw backward seeks from the kept frames, which revises AC-M7-01 and 14. Give a recommendation. Don't build any of them.

Finish: update the side-lane table in docs/PLANNING-SESSION.md, but leave "Start here" alone. Push, and send the user a short summary. Then put the question they put off until now: does M18c go ahead of M18b2, beside the M19b2 build? The points for and against are in that table; check first whether M19b2 is still being built. Open a PR only when the user asks.
```
