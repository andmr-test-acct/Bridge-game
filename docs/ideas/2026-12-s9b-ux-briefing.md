# Bridge Builder | Player experience briefing

**27 December 2026 · Product and design discussion**
Reviewed [codex/s9b-build at 3defc34](https://github.com/andmr-test-acct/Bridge-game/tree/3defc34b627cfa737efc6675357fe429ffc13235), including the solid meteor fix. Recommendations apply to that snapshot. Check subsequent work before scheduling changes.

## Decision for the team

**Spend the next usability round connecting construction, destruction and repair.** The clearest opportunity came from a simple task. I built a road, left Sandbox, returned and opened Destroy it. My work was still in Build it, but the bridge picker offered only the starter. A player who has just made something has a good reason to care whether it survives a meteor. That is exactly when the game loses the connection.

Aim for a player to build a bridge, drive a heavier vehicle across it, drop a meteor, see the first failure, reinforce that piece and repeat the same strike. Give them a way to show someone else what changed. Preserve their original work throughout.

Campaign offers accomplishment, Build it offers creative ownership and Destroy it offers surprise. Force Analysis gives curious players a fourth way in. A child who starts by breaking bridges may become interested in forces. A casual player who earns a badge may decide to optimise. Let players move between those interests without learning how the game stores designs.

### Assessment at a glance

Scores are reviewer judgements out of ten. They express relative strengths and priorities. No participant ratings were collected.

| Dimension | Score | Assessment |
|---|---:|---|
| Visual identity | 9 | Colourful, recognisable and welcoming |
| Gameplay depth | 9 | Multiple satisfying goals for the same bridge |
| First-time onboarding | 8.5 | The guided failure teaches a useful principle |
| Learning through experimentation | 8 | Visible consequences connect construction to physics |
| Recovery from failure | 7.5 | Good diagnosis, weaker handoff to editing |
| Progression and motivation | 7.5 | Stars, badges and personal bests reward mastery |
| Tool discovery | 7 | Demonstrations help, some powerful choices remain hidden |
| Sandbox | 7 | Strong experiments, confusing ownership rules |
| Accessibility and readability | 6.5 | Small labels and crowded targets merit physical device testing |
| Continuity across modes | 5.5 | The biggest obstacle to completing a self-directed experiment |

## Seven player perspectives

The first five groups come from the [observation plan](2026-12-player-observation-sheet.md). The final two reflect the expanded Sandbox. These are overlapping motivations. Predictions about how each group will behave need playtesting.

### 1. Casual adult puzzle player · 8/10

**Goal — Solve a satisfying puzzle without having to study engineering first.**

Protect the guided first crossing. Players lay a road, see it fold, add triangles, connect their tops and watch the car cross. Numbered points, a progress count and encouraging words make the first failure safe. “I'll work it out” gives independent players control.

Level 2 introduces Mirror, Undo and Redo through a demonstration players can advance themselves. That addresses earlier discovery problems. It still leaves a significant jump from following numbered points to choosing the first joint, height and spacing independently. An optional cue after Lay road could illustrate one taller triangle, then leave the rest to the player. [Research on gradually withdrawing worked steps](https://eric.ed.gov/?id=EJ732331) supports testing this approach.

In a road-only Level 2 failure, **Help me fix it → Try this** asked what shape could keep the road straight. **Where** ringed the moving joints. **Back to build** removed those rings just as the player needed to act. Keep them until the first relevant edit or dismissal. After repeated failures, offer the next available hint without automatically revealing an answer. Introduce secondary toolbar functions as they become useful.

**Watch for** an uncoached start on Level 2 and a deliberate change after failure. Following instructions successfully on Level 1 gives only part of the answer.

### 2. Child playing with a parent · 8/10

**Goal — Predict, build and enjoy the consequences together.**

The recognisable vehicles, colourful scenery, monsters and dramatic collapses give two people something concrete to discuss. A child can choose the load or point of impact while a parent helps construct a solution. [OECD research on joint attention](https://www.oecd.org/en/publications/developing-minds-in-the-digital-age_562a8659-en/full-report/component-14.html) highlights how shared observations and questions can support learning.

The opening says Play and Sandbox. The next screen promises “Shake a bridge until it breaks.” Neither reveals the monster or meteor. Within Destroy it, the initial earthquake selector hides those alternatives. Show a character or meteor on the door and name all three disasters.

Precise construction risks leaving the child with only the Test button. Offer editable examples such as a tiny wooden bridge, a wobbly tower, a strong steel bridge, a suspension bridge and an unlikely-looking design that works. Try skippable questions such as “Which piece will break first?” or “Will one more triangle help?”

In the meteor replay, the upright was described as squeezed too hard. The next explanation began with M24, compression, 101% and two kN readings. Lead with the visible cause, then let the player expand the measurements.

**Watch for** who holds the device, who suggests changes and whether the child makes a prediction or edit independently.

### 3. Older or less digitally confident player · 6.5/10

**Goal — Enjoy an untimed mental challenge with a partner or alone.**

The familiar goal, offline access, reversible edits and absence of time pressure are strengths. Two people can discuss a change before making it. Reading and selecting controls may require more effort than the puzzle itself.

At 1024 × 768, the budget detail measured 11.5 CSS pixels. Level name, materials, Undo, Redo, Erase and Force Analysis measured 12 pixels. Test measured 14. A comfortable tap area can still contain a difficult-to-read label. [W3C guidance](https://www.w3.org/WAI/older-users/) identifies near-focus, contrast sensitivity and fine motor control as considerations.

Help, Hint and Help me fix it serve different purposes. Select and Erase, Clear and Undo, Replay and Rewatch, and Back and Back to Destroy it also require interpretation. Try larger labels, stronger contrast, a clearer active tool, persistent instructions and fewer secondary actions under View. Make these options available to everyone.

**Watch for** selecting a diagonal in a crowded structure, erasing one piece in Force Analysis and undoing it on a real tablet. Ask the pair to take turns making one change each.

### 4. Cost optimiser and achievement seeker · 8/10

**Goal — Cross for less and understand what the saving cost in strength.**

Budgets, three-star targets, independent and assisted progress, personal bests and the engineer's badge support replay. The optional challenge respects player choice, consistent with [research on competence and autonomy in games](https://selfdeterminationtheory.org/player-experience-of-needs-satisfaction-pens/).

Following the first guide exactly earned the badge at $1,666. Keep the celebration and make clear that later badges will require independent optimisation. Test whether players understand what to do after earning three stars.

A player improving a winning bridge needs to compare their own alternatives. Preserve a previous success, show material spend and lightly loaded pieces, and let the player inspect trade-offs before replacing a favourite design.

| Illustrative comparison | Previous best | Current | Change |
|---|---:|---:|---:|
| Cost | $3,450 | $3,220 | −$230 |
| Pieces | 28 | 25 | −3 |
| Steel pieces | 6 | 4 | −2 |
| Peak utilisation under the same load | 78% | 92% | +14 percentage points |
| Crossing | Passed | Passed | Both held |

**Watch for** whether the player can identify a saving, assess its effect and recover the earlier design. These example figures are hypothetical.

### 5. Engineer or technically curious player · 8.5/10

**Goal — Explain a failure and establish confidence in the model.**

Tension, compression, buckling, instability, moving loads, material behaviour and recorded failures give considerable depth. The progression from **How hard?** to **Stretched or squeezed?** to **All the forces** gives each question a natural home.

One important discontinuity appeared after the meteor. **Why did it break? → See it** located the upright at the disaster moment. **All the forces** then showed a crossing estimate excluding disasters. The interface disclosed the change. The user could still interpret the figures as more detail about the same impact.

In this run, the failure explanation reported M24 at 101% with the car 32% across. The ordinary estimate reported M5 at 73% with the front wheels 67% across. Both can be correct because the questions differ. Keep the recorded event where possible. Otherwise explain the switch before it happens and offer a direct return to the impact.

Later options include a persistent member inspector, five most heavily loaded pieces, force history, pre-failure values, ordinary versus disaster comparisons and a short guide to model assumptions and limitations.

**Watch for** whether a player can explain which figures were recorded, which were estimated and why they differ.

### 6. Creative builder · 6.5/10

**Goal — Own a design, try different vehicles and see what it can withstand.**

Four materials, Mirror, a choice of vehicles, editable designs, analysis, protected campaign remixes and previews give builders considerable freedom. Two reproducible issues undermine it.

1. **Unlimited spending looks capped.** Open Sandbox → Build it. The door promises unlimited spending. The editor shows $0 / $10,000 and a budget bar. Lay road leaves $8,800. [Scoring](../../src/game.ts) skips campaign evaluation in Sandbox, while the [toolbar](../../src/ui/toolbar.ts) still displays the limit for free build. Show running cost, piece count and Unlimited.
2. **A free build cannot be picked for destruction.** Lay road, return through Menu, reopen Sandbox and choose Destroy it. The starter was the only choice on a fresh profile. Reopening Build it restored the road. The [earlier design decision](../acceptance/S6-landing.md) deliberately separates these routes. Reconsider it now that destruction is central to Sandbox.

Offer **Try a disaster** directly from the editor and include the current free build in the picker. Use a temporary copy, identify the original clearly and let players keep improvements without requiring a name before the first experiment. Later, support multiple personal designs regardless of origin.

**Watch for** whether a player can build, destroy, improve and reopen the original without asking where the bridge went.

### 7. Destruction and spectacle seeker · 8.5/10

**Goal — Cause a memorable failure, then try a variation immediately.**

A ready-made bridge, three disasters, severity, traffic, aim, randomisation, automatic replay and first-break highlighting make a strong starting point. In the extreme meteor replay the solid rock remained visible over the flash. The result counted 16 of 24 pieces broken and one loose support. The replay made the first failure easier to follow than the final wreckage alone.

Give Earthquake, Monster and Rock fall illustrated choices before the first run. Try “Build anything. Test cars, trucks and trains.” and “Earthquakes, monsters and falling rocks!” as landing descriptions. After a run, distinguish watching the recording from rerunning the same event. Make it easy to escalate, move the target, change disaster or reinforce and retry.

Before adding more disasters, test optional challenges. Survive a severe earthquake, protect the car from a meteor, reinforce for less than $1,000, survive all three disasters or use wood only.

**Watch for** unaided discovery of a monster or meteor and voluntary repetition with one deliberate change.

## What changed since earlier research?

The [original player feedback](2026-12-player-feedback.md) combined observations of two laptop players, one new and one returning, with some coaching and owner observations. The [M23 playtest](2026-12-m23-playtest.md) provided further owner feedback. The [earlier usability audit](../design/usability-audit.md) documents a much older build. The table assesses design responses. Fresh participants still need to validate them.

| Earlier finding | Response in the reviewed design | Next check |
|---|---|---|
| Level 1 felt easy | Guided construction remains strong | Complete without coaching |
| Level 2 came quickly | Tool demo and taller-bridge prompt | Choose a first joint independently |
| Mirror was missed | Demonstrated explicitly | Use it later without prompting |
| Force Analysis felt overwhelming | Simpler views lead into detail | Locate a problem and return to edit |
| Steel's purpose was unclear | Material introduction | Change one piece and explain the cost |
| Hints went unnoticed | Remaining count and failure assistance | Find the next hint and stop voluntarily |
| Lower supports confused players | Level-specific guidance | Connect below the road after a length warning |
| Pier purchase was unclear | Introduction and highlighted choices | Buy, connect and sell a pier |
| Erasing was tricky | Editing improved in analysis | Remove one intended piece by touch |
| Replay saw little use | Rewatch integrated into help | Does viewing change the next edit? Immediate retry is fine |
| Explain went unnoticed | Help me fix it leads with action | Retain the location during repair |
| Undo and Redo were missed | Included in the demonstration | Recover from a later mistake unaided |

## Recommended sequence

Effort estimates are relative planning judgements. These proposals have no acceptance or scheduling status.

| Order | Work | Impact | Effort |
|---|---|---|---|
| 1 | Make the current free build available in Destroy it | Very high | Medium |
| 1 | Remove the apparent spending limit | High | Low |
| 1 | Show all disaster types at entry | Very high | Low to medium |
| 1 | Return to the same editable design after destruction | Very high | Medium |
| 1 | Keep failure highlights through the first edit | High | Medium |
| 2 | Offer a partially guided Level 2 start | High | Medium |
| 2 | Improve toolbar hierarchy, readability and touch selection | High | Medium |
| 2 | Lead disaster explanations with plain language | High | Low |
| 2 | Clarify navigation, resume and analysis transitions | Medium | Medium |
| 3 | Test multiple designs, personal comparisons, survival challenges, examples, force history and optional predictions | Varies by audience | Scope after observation |

One return journey deserves separate attention. [Continue](../../src/ui/start-state.ts) selects the first open level without a star. Someone improving a previous win may expect yesterday's unfinished edits. Show the destination and offer a way back to the last edited bridge when these differ.

Defer a wholesale visual redesign, age-specific modes, large material and disaster expansions, collectible currencies and extensive technical dashboards until the team has seen how people use the current capabilities.

## Next research round

**Core question — Can players discover something enjoyable, recover from difficulty and voluntarily choose another experiment?**

Give participants the standalone game. Begin with a goal, let them think aloud and avoid naming the relevant controls. Record the first independent action, hesitation, exact words, help given, first change after a failure and voluntary next action. Separate control problems from puzzle difficulty. After two minutes stuck, ask what they are trying to do. Use anonymous notes.

| Recruit | Task | Observe |
|---|---|---|
| Three fresh adults | Get the car across, then choose what to do | Coaching needed, especially on Levels 2–5 |
| Parent and child | Play together for 15 minutes | Who controls, predicts and suggests repairs |
| Older pair | Take turns improving a bridge | Readability, selection and recovery |
| Optimisation enthusiast | Earn three stars and improve the design | Ability to compare iterations |
| Engineer | Diagnose a disaster failure | Interpretation and trust |
| Creative player | Build an original bridge and destroy it | Saving, navigation and ownership |
| Casual spectacle seeker | Find an entertaining way to break a bridge | Discovery and repetition |

Include a physical iPad and Safari. Repeat one session the following day, offline, with an unfinished design and an earlier win. Check whether both can be recovered.

### Candidate targets for later validation

| Measure | Proposed target |
|---|---:|
| First meaningful action | Under 30 seconds |
| Level 1 completed without coaching | At least 90% |
| Independent construction started on Level 2 | At least 80% |
| Purposeful edit after failure | At least 80% |
| Find a monster or meteor unaided | Under 60 seconds |
| Take an original free build into destruction | 100% task completion |
| Recover a previous design on return | At least 90% |
| Voluntarily start another puzzle or experiment | At least 75% |

Use the first round to identify friction. Report individual outcomes and counts. The sample is too small to estimate population percentages. The targets above are proposals for a larger study.

## Review boundaries

The reviewer built the standalone production HTML and exercised it in Chromium at 1280 × 800 and 1024 × 768. Direct walkthroughs covered the guided first win, Level 2 demonstration and failure assistance, free-build persistence and navigation, the extreme meteor, replay and analysis. Source inspection and prior project reports informed the remaining observations. No new human study, full campaign playthrough, physical iPad or Safari validation was conducted. External studies inform design hypotheses and do not establish results for Bridge Builder.
