# S3: the disaster engine (phase 1, slice A+B)

**Approved by the user · 2026-12-25** (revised after the main lane's review the same day; all four questions answered as recommended) · one set of criteria, two PRs.** Plan: [phase1-plan.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/sandbox/phase1-plan.md). Architecture: [2026-12-sandbox-phase1-steps.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/architecture/2026-12-sandbox-phase1-steps.md) part 2, including the main lane's review. Evidence: [destroy-evidence.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/round-2/destroy-evidence.md).

This slice adds earthquakes to the simulation, and replay and drawing of them. **Nothing a player can reach changes**: no screen, button or wording you can see without a disaster run. Destroy it (S4) uses it next.

- **PR A (the simulation seam):** AC-S3-01 to 07. The main lane reviews it. It can be built now, but **it merges only after the size raise**, like everything of ours: `main` with Force Analysis has no room for it.
- **PR B (replay and drawing):** AC-S3-08 and 09. It starts from `main` after Force Analysis (`codex/force-analysis-build`) merges, because both change `src/replay/frame.ts`. The main lane reviews it.
- AC-S3-10 (size) applies to both.

## The user's decisions this rests on (2026-12-25)

- The quake does its damage through traffic: with no vehicle it does little, and that's accepted (round 2, decision 4).
- Disaster damage has its own cause: an optional `FailureInfo.event`, keeping `loadCase` truthful (architect's decision 2). The failure messages change in this slice; See it's label and Help me fix it wait for S4 (decision 3).
- The starter bridge is round 2's pictured one (`starter-bridge.json`), and the car waits at the left until the first press (decisions 1 and 2).
- Phase 1's whole share is 30,000 bytes, approved with these criteria. The overall limit rises to 531,000 after Force Analysis merges.

## Criteria

- **AC-S3-01** `[Logic]` **No disaster, no change.** A run with no events is exactly today's run.
  - `tests/fixtures/determinism/hashes.json` and `hashes-world.json` are unchanged and not regenerated, and pass in Node, Chromium and WebKit.
  - For every determinism case, `createSimulation(level, design)` and the same call with `{ events: undefined }` give identical checkpoints.
  - An ordinary `SimResult` and `FailureInfo` have no `event` key at all (not `event: undefined`), so older results stay strictly equal.
  - M13's and M14's exact comparisons pass unchanged.

- **AC-S3-02** `[Logic]` **An earthquake plan.** `src/core/event-plan.ts` defines a JSON-safe plan: version 1, kind `quake`, strength `strong`, `severe` or `extreme`, a whole-number start frame and a whole-number seed.
  - `parseEventPlan` accepts every valid plan and survives a JSON round trip unchanged.
  - It returns a clear refusal, without throwing, for an unknown version, kind or strength, and for a missing, negative, fractional or non-numeric start frame or seed.
  - The types live in `core`, so a later campaign level or Survive it challenge can use the same plan.
  - *Revised 2026-12-27 (rock fall, [S9-rock-fall.md](S9-rock-fall.md), approved by the user; from the S9 PR A build):* `kind` may be `'rock'`, with a required `aim`. Every quake and monster plan and refusal is unchanged, and `'meteor'` is still refused.
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: `kind` may be `'snow'`, with no `aim`.
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, `kind` may be `'tornado'`, with no `aim`. Every other plan and refusal is unchanged.

- **AC-S3-03** `[Logic]` **The same shake every time.** The same plan, seed and list of commands always give the same run.
  - Checkpoints match exactly in Node, Chromium and WebKit, from a new fixture, `tests/fixtures/determinism/hashes-events.json`. It holds the starter and First crossing's reference design at each strength, with fixed seeds.
  - A different seed gives a different shake. A command (for example, a press of Shake it) takes effect at the start of the next 1/60 s frame and is recorded with that frame number.
  - The engine uses no `Math.random`, `Date`, `Math.hypot` or `**`; shapes use `src/core/trig.ts`.

- **AC-S3-04** `[Logic]` **The starter falls; survivors hold.** On the Sandbox's 12 m site, with the car, traffic on and the car waiting at the left until the shake starts at frame 0:
  - The starter bridge stands through ordinary traffic (at least 20 crossings, nothing broken).
  - At **Strong** the starter stands, with nothing broken. At **Severe** its road is cut by the earthquake alone (no other event).
  - With traffic off, the starter stands even at **Extreme**.
  - First crossing's reference design holds at Extreme.
  - Because the margin is thin, a sweep of press frames 0 to 479 at Severe keeps a record. It fails if fewer than 470 of the 480 cut the road (the trial gave 479).

- **AC-S3-05** `[Logic]` **Disaster damage has its own cause.** In a run with events:
  - Every `FailureInfo` carries `event: { kind, strength, acting }`. `acting` says whether the ground was shaking at that moment; `false` means the damaged bridge gave way after the shake stopped, or that no shake had started yet; then the cause also has `before: true` (no such key otherwise). *Revised 2026-12-26 (A and B: wording true in every case; found in the PR A build; the user agreed).*
  - `loadCase` still says truthfully where the vehicle was (`self-weight` or `vehicle`), with its position.
  - `SimResult` carries the same cause even when no piece broke, for example when the vehicle left the road or the run timed out. Then `acting` is judged at the outcome's own time.
  - Static analysis (Force Analysis's solver) is never given events.
  - *Revised 2026-12-27 (rock fall, [S9-rock-fall.md](S9-rock-fall.md), approved by the user; from the S9 PR A build):* `acting` covers rock fall's 5.5 s, and `cause.kind` may be `'rock'`.
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: `cause.kind` may be `'snow'`, and `acting` covers the storm's 8 s.
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, `cause.kind` may be `'tornado'`, and `acting` covers the tornado's 8 s.

- **AC-S3-06** `[Logic]` **Messages say what happened, and never blame the bridge's own weight.** For a run with events, the "What happened" sentence adds when it happened, after today's figures:
  - shaking, with the vehicle on the bridge: "…during the earthquake, when the car's front wheels were 40% across."
  - shaking, with no vehicle on the bridge (it hasn't arrived, it's between crossings, or traffic is off): "…during the earthquake, with no vehicle on the bridge."
  - after the shaking stopped: "…after the earthquake stopped, when the car's front wheels were 40% across." or "…after the earthquake stopped, with no vehicle on the bridge."
  - before any shake has started: "…before the earthquake began, when the car's front wheels were 40% across." or "…before the earthquake began, with no vehicle on the bridge."
  - the vehicle left the road, or didn't get across: today's sentence, with "during the earthquake", "after the earthquake stopped" or "before the earthquake began".
  - *Revised 2026-12-26 (A and B: wording true in every case; found in the PR A build; the user agreed).*

  And for a run with events:
  - No sentence says "the bridge's own weight".
  - The static-estimate sentence ("Force Analysis … shows …%") is left out.
  - No sentence names a piece to change or an amount.
  - **The longer explanations (why and physics) are replaced by one event version.** Today's text assumes ordinary loads (for example, anchor-pullout's "the bridge's weight and the vehicle's push", and bottom-chord-tension's and anchor-pullout's advice that a taller or lighter bridge would do better). The event version reads: "The earthquake shook the ground under the supports while the bridge was carrying the car. A bridge that is fine for ordinary traffic can still break when the ground moves." When the vehicle was not on the bridge (it hadn't reached it, it was between crossings, or traffic was off), the clause "while the bridge was carrying the car" is left out. *Revised 2026-12-25 (the clause was untrue without a vehicle on the bridge; found while writing the tests; the user agreed).* It gives no advice on what to build. Before any shake has started, the card keeps the ordinary rule's why and physics text, since only ordinary loads acted. *Revised 2026-12-26 (C: before any shake, the ordinary explanation; found in the PR A build; the user agreed).*
  - A test lists which diagnosis rules may speak for an event run, covering the "What happened" line, the why and physics text, and any advice. The cable-slack rule (which reads the ordinary static analysis) does not match.
  - See it's target carries `disaster: true` (shown in S4).
  - Ordinary runs keep exactly today's words.
  - *Revised 2026-12-27 (rock fall, [S9-rock-fall.md](S9-rock-fall.md), approved by the user; from the S9 PR A build):* rock fall and the meteor have their own words and explanation (AC-S9-05). Every quake, monster and ordinary sentence is unchanged.
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: the snowstorm has its own words and explanation ([AC-S10-05](S10-snowstorm.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, the tornado has its own words and explanation ([AC-S17-04](S17-tornado.md)). Every other sentence is unchanged.
  - *Revised 2026-12-30 (S19; the user agreed; applies from the S19 build):* Destroy it's Why did it break? no longer shows this sentence. It's still built, and used elsewhere ([S19](S19-stacked-disasters.md)).

- **AC-S3-07** `[Logic]` **Kept in its place.**
  - `src/physics/events/` and `src/core/event-plan.ts` are DOM-free.
  - ESLint stops `src/sandbox` importing `ui`, `render` or `physics`, and the existing bans still apply.
  - PR A changes nothing in `src/ui`, `src/render`, `src/replay`, `src/game.ts` or `src/storage`.
  - The new code sits behind `if (this.events)` guards, adding no term to any shared expression on the ordinary path.

- **AC-S3-08** `[Logic]` **A disaster can be replayed.** Replay runs no simulation, so for a run with events:
  - Each recorded frame has an optional `event` field: the ground offset, its acceleration and `acting`.
  - The break frame is recorded with its cause, so replay and Force Analysis can mark the disaster moment.
  - A long session keeps only its last 20 s (1,200 frames), and the oldest frames go first. **The first break's frame, with its forces, is always kept, whatever its age,** so "From your test" and the disaster moment still work.
  - An ordinary run's replay frames have no `event` key and are identical to today's.
  - *Revised 2026-12-27 (rock fall, [S9-rock-fall.md](S9-rock-fall.md), approved by the user; from the S9 PR A build):* `ReplayFrame.event` gains the optional `rocks` fields. Quake, monster and ordinary frames are unchanged, byte for byte.
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: `ReplayFrame.event` gains the optional `snow` field ([AC-S10-06](S10-snowstorm.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, `ReplayFrame.event` gains the optional `tornado` field ([AC-S17-06](S17-tornado.md)). Frames of runs with no tornado are unchanged.

- **AC-S3-09** `[Browser]` **A disaster is drawn.** In a replay of an earthquake run, the ground, supports and road ends are drawn moved by the recorded offset at each frame, and stepping or scrubbing shows the same picture for the same frame. Ordinary test and replay drawing is unchanged: same canvas pixels at the same frames as before this slice. With Reduce Motion, the offset is still drawn, but no extra shake is added to the camera. Each support is drawn where the simulation has it on that frame, plus the offset. *Revised 2026-12-26 (supports drawn where the simulation has them, after a break drags a roller; found in the PR B build; the user agreed).*

- **AC-S3-10** `[Build]` **Small.** PR A and PR B together add at most 6,500 bytes to the single file over their merge base, measured as in AC-S2-08 (same Node, `npm ci`, `npm run build:single`, both SHAs recorded). The file stays within the overall limit (AC-M14-27). Phase 1's total across S3 to S7, excluding the monster, stays within 30,000 bytes over 459,356.

## Re-tests

- **PR A:** lint, typecheck, `npm test`, `npm run test:determinism`, `--only M5,M9,M13,M14,M18,M23`, plus `calibrate-check`, `lessons` and the size test once each. Once Force Analysis is in, add `--only M4`, as its views read the failure.
- **PR B:** `--only M7,M14,M19,M23`.

## Questions for the user

1. **Milestone name:** "S3" for this slice, then S4 Destroy it, S5 the monster, S6 the landing and S7 from the campaign? *Recommend yes.*
2. **The wording in AC-S3-06,** above? *Recommend approving it as drafted.* Each line is today's sentence plus "during the earthquake" or "after the earthquake stopped". The longer explanation is replaced by the one event version, with no advice on what to build.
3. **The thin-margin guard in AC-S3-04:** fail below 470 of 480 press frames at Severe? *Recommend yes.* It catches a small physics change that would quietly stop the starter falling. The first press is always frame 0 anyway, because the car waits.
4. **Phase 1's share of 30,000** (AC-S3-10)? *Recommend yes,* from the measured 26,074.
