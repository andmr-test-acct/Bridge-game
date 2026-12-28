# Sandbox: Build it, Destroy it, Survive it. Where we are

> **History, not a to-do list.** What's left is on the backlog board (`CLAUDE.md`, "The backlog").

*Summary for both teams, 25 December 2026. Written by the sandbox coordinator (Claude). The owner makes the decisions. Recommendations are marked as such.*

## In short

- The Sandbox gets three activities: **Build it**, **Destroy it** (disasters, no score) and **Survive it** (optional engineering challenges).
- Disasters start in the Sandbox. They may later come to campaign levels, so they're built so campaign levels can reuse them.
- Size is the main constraint: they don't fit under today's 470,000-byte limit. The owner has agreed to build in phases and to raise the limit once, with phase 1.
- The order: **phase 1** (the event engine, the earthquake, Destroy it, replay and results), then **the monster**, then **the ice storm**, then rockfall with meteor, tornado and fire, then Survive it.
- The design reviewer has made mock-ups. Ten design questions are open (below).
- Nothing has been built, and nothing has changed on `main`.

## Where to read more

| What | File |
|---|---|
| The independent expert's brief | [docs/ideas/Bridge-Builder-Sandbox-Brief.md](../ideas/Bridge-Builder-Sandbox-Brief.md) |
| Size and architecture, measured | [docs/architecture/2026-12-sandbox-disasters.md](../architecture/2026-12-sandbox-disasters.md) |
| Design options and mock-ups | [docs/design/sandbox-disasters/options.md](../design/sandbox-disasters/options.md) |
| Every sandbox decision, dated | [docs/sandbox/decisions.md](decisions.md) |
| The disaster trials (behaviour and feel) | [disaster menu](https://github.com/andmr-test-acct/Bridge-game/blob/37d95c663ec8c6d1b57f06c2a62ec52a6d59a95c/docs/ideas/2026-12-disaster-menu.md) on `claude/weather-research` |

## Decisions made (by the owner, 25 December)

**Direction**
1. Disasters (earthquake, ice storm, rockfall with meteor, tornado, fire) start in the Sandbox. Survive it is no longer a campaign extra.
2. They may come back to campaign levels later, so the design must let campaign levels reuse them.
3. **Who does what:** the sandbox team leads the proposal. The main team reviews anything touching shared physics, replay, Force Analysis or the campaign result panel.
4. **The order of work:** size options, then mock-ups, then the owner's choice, then milestones and criteria. The order also says how the two teams merge: one PR at a time, each with the owner's yes, and we tell each other before merging.

**Size and phasing**

5. Build in phases, and **raise the size limit once, with phase 1**. The number is picked from phase 1's measured size. 560,000 bytes is a planning figure only.
6. **Phase 1:** the event engine, the earthquake, Destroy it, and replay with results. Then **the monster** (now part of the plan; about 4 KB, size accepted), then **the ice storm**, then the rest in the agreed order.
7. **Later:** the "Ridiculous" strength and the trial's ready-made repaired bridges.
8. **A real-iPad check of how long the game takes to open, in the Claude app,** at phase 1's play-test.

**Architecture** (the architect's proposal, accepted by the main team; technical, so not asked of the owner)

9. The disaster engine lives in `src/physics/events/`, with its types in `src/core/`. Campaign levels can later add an optional `events` field.
10. Disasters reach the simulation through a new `events` option, not through `modifiers`, which feed the static solver and would change Force Analysis.
11. With no disaster, the simulation runs exactly today's code, proved by fingerprint tests, before any disaster is written.
12. Disaster wording goes in a new `src/learning/event-words.ts`, following the pattern of "Help me fix it" without changing it.
13. The first two steps, the simulation change and the replay and drawing change, go to the main team as separate small PRs.

## What we measured

- **Today:** `main` is 454,938 bytes. The 15,062 bytes left are taken by the M18c bridges, which on their own are about 540 bytes over.
- **The disaster trial** adds 56,547 bytes, measured again. About 9,652 bytes of that is trial-only data.

| Estimate, once built properly | Bytes |
|---|---|
| Phase 1 | 26,000 to 38,000 |
| All five disasters with Destroy it | 41,000 to 60,000 |
| With Survive it (no design yet, so low confidence) | 52,000 to 81,000 |
| The landing screen (the design reviewer's guess) | 4,000 to 6,000 |
| Both teams' plans, all included | about 540,500 to 569,500 |

- **Reuse:** about 70% of the disaster code could later serve campaign levels.
- **Opening time:** in a desktop browser, each extra 10 KB adds 2 to 3 ms, or about 0.1 to 0.2 s at worst on a slow device. A real iPad is still to check.
- **Why one file:** the single file is the main way to play. It works offline, and the Claude app on the iPad can't load a second file. So a separate add-on file was ruled out.

## The designs (recommended options)

All images are in [docs/design/sandbox-disasters/](../design/sandbox-disasters/), for a laptop and an iPad. The figures in them are made up.

**1. The Sandbox landing screen: three big illustrated doors.** Survive it stays hidden until it exists.

![Landing screen](../design/sandbox-disasters/01a-landing-three-doors-ipad.jpg)

**2. Destroy it starts straight on one ready-made bridge.** You change bridges from its name at the top.

**3. During a disaster:** the building tools fold away, and a bottom bar has the event, its strength and one button that says what it does.

![Destroy it, shaking](../design/sandbox-disasters/03b-destroy-shaking-ipad.jpg)

**4. The end:** a short replay you can skip, then a summary card with "Put it back" first. Reduce Motion shows three stills instead.

![Down it came](../design/sandbox-disasters/04b-down-it-came-ipad.jpg)

**5. Survive it (early idea only):** the conditions stay visible while you edit, with the test, the cost and the previous result.

**6. "Experiment with this bridge" after a campaign win:** a third row under Replay and Level select, on passed levels only, opening a copy. **The main team agrees with this option, in phase 1.** It should be the same size and shape as Replay and Level select, not full width, so it doesn't look more important than Next level. With a mouse the panel stays the same height. With touch it grows by about 34 px; on level 1 it didn't cover the bridge. *Updated after the main team's review.*

![Experiment with this bridge](../design/sandbox-disasters/06a-result-experiment-ipad.jpg)

The flow between screens: [07-flow-laptop.jpg](../design/sandbox-disasters/07-flow-laptop.jpg).

**One finding:** the bridges drawn as examples didn't fall to an earthquake alone in the trial. The collapse pictures use an earthquake plus a meteor. The real example bridge must be designed to fall at Severe, and checked.

## Open questions for the owner

Each has the design reviewer's recommendation.

1. Landing screen: three doors, signposts, or the bridge first? **Three doors.**
2. Survive it before it exists: hide it, or show "coming soon"? **Hide it.**
3. Destroy it's first tap: straight to a bridge, or choose one first? **Straight in.**
4. Ready-made bridges in phase 1: one or three? **One, designed to fall at Severe.**
5. Default strength: Strong or Severe? **Severe.**
6. Events: choose and then press, or one tap? **Choose and then press, then play-test it.**
7. Keep the stress colours while destroying? **Yes.**
8. "Experiment with this bridge": a third row (the main team agrees, in phase 1), and **when it first appears**: from level 1, or only once level 2 is passed, so it doesn't compete with level 1's guide ("Press Next level to carry on")? **The main team suggests from level 2.**
9. Change S2's Sandbox screen into the three doors, and reverse the S2 choice of "no pictures or cards"? **Yes, after S2's manual check is signed off.** This would revise AC-S2-01 to 05.
10. Add an optional "Why did it break?" link to the summary card? **Yes.**

## Still to check, and risks

- Not yet checked: a 1024 × 768 screen, a real iPad, Safari and a screen reader.
- M18d (about 18 KB) won't fit without a raise, so the new limit should cover both teams' plans.
- With touch on, at 1024 × 768: check "Experiment with this bridge" on a tall level, a level with low supports, a real-world level (with "About the real bridge"), and with the engineer's line and an unlock card showing. All before it goes into criteria.
- The source map credits about 40 KB to `level-schema.ts`, which is probably a measuring error. Check it before anyone looks for savings there.

## What happens next

1. The owner answers the ten design questions.
2. The main team reviews the "Experiment with this bridge" mock-up.
3. The sandbox team writes milestones and acceptance criteria for phase 1. The main team reviews the shared parts.
4. In parallel: the owner's manual check of S2, and the sandbox size clean-up, which may cover M18c's 540 bytes.

## Round 2 (25 December)

After the independent UX review: [round-2/README.md](../design/sandbox-disasters/round-2/README.md). A real earthquake-only collapse of a starter bridge at Severe, bridges that survive, the two-door landing, the copy rules, the settled shared points ("Try it in the sandbox", the colour key, the raise before M18c) and the decisions still open.
