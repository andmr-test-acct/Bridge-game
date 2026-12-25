# Bridge Builder | Main campaign usability brief

**For the main campaign team • Companion to the Sandbox brief and design review**

## 1. Direction and request

Please take ownership of the player experience from first launch through building, testing, recovering from failure, winning, improving a design and returning another day. This brief gathers the feedback that remains with the campaign and shared game systems while the Sandbox team develops Build it, Destroy it and Survive it.

**The goal is for players to understand the problem, carry out their own ideas and decide how much assistance they want.** Preserve the satisfaction of discovering a solution. An experienced solver should still be able to build and retry quickly. A beginner should be able to learn an unfamiliar action without being shown the answer.

The strongest test of the experience comes after a failed crossing. Can the player describe what happened, make an intentional edit and decide for themselves whether to try again?

Please compare these findings with the latest build and any work already underway. Identify what to retain, what is already resolved, what to fix and what to test. Propose the design, milestones, dependencies, acceptance criteria and sequence yourselves. This is a review brief. The proposed wording, priorities and layouts remain open to better approaches.

### Evidence and starting points

- The owner’s earlier playtests produced eleven observations, mapped in section 4. Some came from older builds. Do not assume a problem persists simply because a player once encountered it.
- The [reviewed Help and repair build](https://github.com/andmr-test-acct/Bridge-game/tree/9e6c49e7bd044244262ab0449cc678cde9e7065f) was exercised in Chromium with mouse and simulated touch, using saved designs for selected later states. Its 244 M23 logic tests passed. Fresh-player and physical-device checks remain valuable.
- A targeted [main source check at 9209742](https://github.com/andmr-test-acct/Bridge-game/tree/92097425f56b7b11d89df86a1da2345b84447bed) confirmed the two-hint shortcut and relevant Help wording. Other observations below refer to the walkthrough and earlier research. Reproduce them on the current target before making changes.
- Read the [Sandbox brief](https://github.com/andmr-test-acct/Bridge-game/blob/ca2b2e09b64ada427dade335f77d118acd0a6a69/docs/ideas/Bridge-Builder-Sandbox-Brief.md) and the [coordinator’s later summary and decisions](https://github.com/andmr-test-acct/Bridge-game/blob/15726e65afcaed8a4bbf01f93eaeb8d74d3aec32/docs/sandbox/disasters-summary.md). Use the newer decisions where plans changed. Check the current planning handoff, requirements, M23 and S2 criteria before proposing changes.

## 2. Audience and priorities

A person can move between these goals during a session. Use them to decide what should be universal, contextual or optional. Avoid asking people to choose a persona or difficulty at launch.

| Priority | Player and desired experience | Preserve | Improve or validate |
|---|---|---|---|
| 1 | Independent solver — “I worked that out.” | Guide opt-out, freedom to experiment, Undo, quick retry, optional hints | No accidental spoilers. Keep challenge in the engineering decisions. |
| 2 | Curious beginner — “I can do that again.” | Guided first failure, numbered targets, Lay road, illustrations and demos | Transfer a skill to a new level. Demonstrate editing without prescribing a solution. |
| 3 | Casual player — “I made progress in a short visit.” | Untimed play, Continue, restored work, friendly feedback | Reduce competing instructions. Make recovery and returning easy. |
| 4a | Parent and primary-school child — “We both had a turn.” | Colourful scenes, vehicles, visible reactions, flag and celebration | Let a child identify the goal, point, predict and test with little reading. Keep the campaign challenging. |
| 4b | Parent with older child or teen — “We figured out why.” | Structural trade-offs, Why, detailed physics and real bridges | Encourage a prediction and one testable change. Let each participant contribute. |
| Across groups | Optimiser or completionist — “Can I improve this?” | Best cost, stars, engineer’s badge, repeatable runs and collection | Show the price of a decision while editing. Keep mastery voluntary. |

Preserve technical depth for aspiring engineers and the potential for short learning activities. Validate specialist needs when those players are available. Defer classroom administration, public rankings, galleries, accounts, daily competitions and separate children’s modes.

**Prioritise by consequence.** Resolve misleading feedback, unintended solution reveals, inability to execute a valid idea and loss of work first. Then test the sequence of instruction, visual hierarchy and analysis depth. Treat motivation, extra challenges and private comparisons as optional enhancements. A touch or accessibility issue that blocks a particular player can be urgent even if most players never encounter it.

## 3. Entry, level selection and orientation

- Keep the distinctive opening artwork, clear Play or Continue action and straightforward access to Sandbox. Coordinate the main menu with the Sandbox team so players have one consistent route to that area.
- Test opening First crossing directly on the first Play when it is the only possible campaign choice. Keep Levels accessible and compare with the existing map-first path.
- Keep the fast level grid, earned stars and visible unlock progress. Give the next locked card a landscape or vehicle preview and a short challenge description. Keep the solution hidden. Tease the real-world pack so the eight-level unlock has a visible payoff.
- Make the objective legible before introducing tools. Try a small vehicle at the starting bank, travel direction, destination, load and the one constraint that changed. Reuse existing artwork. Explain unfamiliar loads, including trucks and trains, when relevant.
- Keep side notes brief, dismissible and recoverable. Avoid displaying several instructions that compete for the same action.

## 4. The eleven earlier playtest observations

| # | Player observation | Assessment and campaign response |
|---|---|---|
| 1 | The first tutorial was easy. | **Retain.** Keep Show me how, I’ll work it out, Skip and a way back to the guide. Preserve the safe first failure, numbered targets and win. Check what players can repeat unaided. |
| 2 | Wider gap arrived before casual players knew how to begin. | **Test timing.** The new reminder exists but follows the demo. Try the changed goal and Lay road first. Invite the player to recall the previous idea, then adapt it. |
| 3 | Players missed Mirror but enjoyed it once shown. | **Validate the improvement.** Keep the visual demonstration and real-control highlight. Test showing Mirror just before the first repeated placement, including a mirrored preview. Keep Undo and Redo available on demand. Watch for later voluntary use. |
| 4 | Force Analysis felt overwhelming. | **High priority.** Start with a readable answer about capacity. Reveal direction, vectors and calculations progressively. See section 7. |
| 5 | Players were unsure whether to use wood or steel. | **Partly addressed.** Keep the strength, weight, three-times-price and mixing explanation. Show how to replace one piece. Check whether Try it leaving Steel active after Lay road accidentally suggests building everything in steel. |
| 6 | Hint and its different depths went unnoticed. | **Protect discovery.** Keep the visible count, timed or repeated-loss offer and scoring reassurance. Ensure every route reveals only the requested amount. |
| 7 | Players knew about the lower supports but could not use them. | **High priority.** Keep the rings and illustration. After Lay road, the obvious wooden diagonal to the nearest interior joint exceeded the 2 m limit in the walkthrough. A joint halfway allowed two shorter pieces. Offer recovery at the rejected placement. This only establishes a connection. |
| 8 | River crossing’s pier purchase and connection were confusing. | **Retain and refine.** Price tags, rings, purchase feedback and Lay road now form a useful sequence. Keep piers optional and show how to sell one. Repeat the gesture in Help. Verify what happens if the player lays road first. |
| 9 | Erasing in Force Analysis was tricky in an older build. | **Regression check.** Erase and Undo worked in the later desktop check. Test a crowded joint on a physical iPad before investing in a redesign. |
| 10 | Few players used Replay. | **Keep optional.** A short view of the decisive moment serves a different purpose from full Replay. Test whether Rewatch helps a repair. Low viewing alone is not a failure. |
| 11 | Explain went unnoticed and casual players wanted practical help. | **Keep the new Help me fix it direction.** Make a concrete tip available on request after the first failure. Retain optional Why and The physics. |

Use these cases to improve reusable controls, explanations and recovery across levels, including future bridges. Avoid solving each case with another compulsory tutorial.

## 5. Building, editing and toolbar

**Preserve the canvas.** The silhouettes, white joints, material names, road, supports, flag and changing scenery make the scene readable. Keep Test prominent. Try clearer grouping and quieter secondary actions before hiding frequently used controls. Preserve familiar positions and keyboard shortcuts.

Illustrative grouping for discussion:

```text
Levels · Level name     Undo Redo Clear   View   Help Hint   Force Analysis   Speed  Test
Build Select Erase      Road Wood Steel …        Lay road Mirror              Budget
```

- Communicate the combined state of tool and material. “Building with wood” and “Select a piece to change it” are different instructions. Distinguish an active mode, selected material, disabled control and tutorial highlight by more than colour.
- Demonstrate one transferable operation on a neutral example. “Choose Select, pick a piece, then choose a material. Undo changes it back.” Leave the choice of piece to the solver.
- Also cover moving a joint, snapping to an existing structure, splitting an overlong piece, erasing one member, cancelling placement, undoing a mistake and clearing structure while retaining the road. Make recovery costs and destructive actions clear.
- On length errors, keep the start point and indicate the reachable distance. Where valid, offer “Too far for one piece. Tap halfway to add a joint.” For longer gaps adapt the advice to a reachable point. Use click or tap appropriately. Avoid duplicate messages and remove stale errors after success.
- Make new materials and support types actionable. Reuse the River crossing pattern of a visible object, an action and immediate feedback. For piers, “If you want a pier, tap its price tag. Join the road to the top. Use Erase to sell it.” Explain deeper-water costs and how to undo.
- Test precision near dense joints, supports and banks. Try an offset preview, magnified view or visible snap target if fingers cover the intended point. Preserve zoom, Fit view, grid controls and a quick way to cancel. Keep the active target clear of panels.
- Put length, material and **incremental cost** beside the proposed endpoint. Include the actual mirrored addition without double-counting coincident pieces. Preview the resulting budget before commitment. Keep this compact and usable without hover.

## 6. Help, hints and failure recovery

Players should be able to choose among three distinct needs.

| Entry | Player question | Intended behaviour |
|---|---|---|
| Help | How do I use a tool or mechanic? | Illustrated, replayable instructions. No effect on stars or hints. |
| Hint | How much of this puzzle do I want revealed? | One deliberate step at a time, with the effect on scoring visible. |
| Help me fix it | What happened to my own bridge and what can I try? | Specific diagnosis and optional location, practical tip, explanation or rewatch. |

### Help and discovery

Retain How to build, Materials, What the buttons do and Demos. Keep the illustrated, progressively unlocked content and the replayable first-bridge and faster-building demos. Preserve What’s new here? so the player can recover a dismissed introduction. Avoid duplicating the same message across multiple cards.

Make entries task-oriented. The reviewed Help says Select can pick a piece or drag a joint, but omits changing its material. Steel needs the practical trade-off and mixing guidance. “Supports you can buy” omits the purchase gesture. Explain Mirror, cancellation, editing, costs, reach and Force Analysis in language that matches the current controls. Keep examples independent of the active level’s solution. A demo should preserve the player’s design and return them to their task.

### Hints and ownership

**Confirmed at the source check.** After repeat failure, “Show me a hint” calls `showTwoHints()` in `src/game.ts`. From zero it reveals Getting started and The core idea together. On Stronger stuff the second identifies both the material and where to put it. The player can keep their stars and still lose the discovery.

- Preserve the four levels of help. The first two text hints do not affect stars. Clearly explain partial and full guides before a player opts into assistance. Keep confirmation before the first assisted reveal and keep earned progress understandable.
- Offer one new hint per explicit request, across toolbar and repair routes. Distinguish “Review hints” from “Reveal next hint”. Reopening, collapsing or cancelling should never expose additional content.
- Preserve the unobtrusive offer after repeated difficulty. The reviewed logic uses three losses or three active building minutes under eligibility rules. Test whether the invitation arrives in time. Let the player dismiss it. Avoid treating quiet thinking as failure.
- Check zero, one, two and all hints already revealed, including return visits, guide opt-out and cancelled confirmation. Revisit approved criteria deliberately if the intended behaviour changes.

### Test, failure and recovery

1. **Tell one accurate story.** In the road-only First crossing walkthrough the header said the vehicle fell while the result said it was left hanging. The probe reported “vehicles: car hanging” and “no member or anchor failed”. Use one outcome across header, guide, result, replay and repair. Distinguish a folded structure, a broken piece, an unfinished road and a crossing that held but exceeded budget.
2. **Identify the first meaningful change.** Keep the Where outline on the actual piece, support, joint or gap. A green road can still fold at its joints. Explain that possibility without inventing a broken member or forcing the player to infer the cause from the final wreck.
3. **Offer a choice on the first attempt.** A question can be a useful prompt. Also offer a practical tip without requiring another failed test. Keep Back to build fast, preserve the design and avoid another mandatory panel.
4. **Carry the diagnosis into editing.** From Where, offer to keep the mark visible until the player edits or dismisses it. Keep useful repeat-failure notes short. Make it possible to inspect or edit the piece without opening a free body diagram. Avoid a pile-up of tips, guide cards and hint offers.
5. **Keep depth optional.** Retain Try this, Where, Why, The physics and Rewatch. Explain one cause in everyday language. Let players choose a short slow-motion view around the decisive event, full Replay or immediate retry. Preserve normal speed controls and a clear exit. For over-budget success, lead with the amount to save and optional help finding lightly used pieces.

## 7. Force Analysis — explain one question at a time

Keep the existing technical strength, faded landscape and visible load position. The jump from Where directly into a selected joint, force arrows, member IDs, kN values and a free body diagram is too large for many beginners. Test a simpler entry with optional depth. These are questions to answer, not a requirement for three new tabs.

| Question | First useful information | Optional detail |
|---|---|---|
| How close is it to the limit? | Highlight the most heavily used piece, give one plain-language sentence and show capacity used. | Compare other members at the same load or inspect the worst case. |
| Is it being pulled or squeezed? | Show tension, compression and slack with labels and direction cues. | Explore how the forces change as the vehicle moves. |
| How do the forces balance? | Open details for one selected joint on request. | Free body diagram, kN, components, reactions, load cases and underlying physics. |

**Resolve the red-colour conflict.** Test currently uses red for high utilisation. Force Analysis uses red for compression and shade for relative load. Name both scales, add shapes or symbols and explain that compression alone does not mean danger. If capacity is shown, prefer a consistent scale across screens. Keep the difference between scaled and absolute views intelligible.

Make the scope explicit. Ordinary analysis estimates loads for the selected conditions. A moving test records what happened. A forecast should never be presented as a recording. If the structure is unstable, explain the movable joints and what the player can inspect instead of implying meaningful capacity readings.

Check the entire return path. Preserve the bridge and camera context where practical. Make Select, Erase, Undo and the return to normal building predictable. Keep advanced inspection quickly available for experienced users. Test whether a beginner can point to a weak area and predict the effect of one change without reading equations.

## 8. Winning, mastery and returning

- **Give the crossing room.** Keep the finished bridge and successful vehicle visible just beyond the flag. Retain the flag, star animation and confetti with reduced-motion alternatives. Keep the player’s work visible behind the result. Celebrate the achievement before introducing another target.
- **Simplify the result.** Prioritise Passed, stars, personal best and Next level. Keep Back to build, Replay and Level select accessible. Label the dismissal of a badge message “Got it” so it cannot be confused with Next level. Check the guide, material unlock, badge, assisted result and real-bridge combinations together.
- **Make mastery optional.** Below three stars, show the saving to the next attainable star. At three stars, retire redundant thresholds. Preserve the engineer’s badge and cost gap, but avoid making a first guided win feel inadequate. Try an optional target during editing. Keep best, latest and assisted results legible and protect the best design during retries.
- **Give progression variety.** Retain real-world cards and the Bridge book. Connect a completed construction to one recognisable feature of the real bridge. Show collection progress and one next goal. Evaluate new bridges and optional bonus challenges by whether they invite a different design decision. Avoid replay requirements that add only repetitive fine adjustments.
- **Support short sessions.** Continue restored a partial road in the walkthrough. Keep that behaviour. Continue targets the first open, unpassed level, which may differ from a recently edited earlier win. Name the destination. Explore a separate route back to the last edited design when appropriate. Preserve Best and Last. Offer a dismissible reminder based on unfinished work or a relevant last failure, without restarting a tutorial or revealing a solution.
- **Support families in the campaign.** Let younger children predict the crossing, point to a weak area and press Test. Older pairs can ask “What would you change?” or “Could we remove one piece?” Try a spoken private cost challenge before building social features. Agree what counts as assisted and reveal solutions only by choice. Leave open-ended vehicle and disaster experiments to Sandbox.

## 9. Ownership across the two workstreams

| Area | Main campaign responsibility | Sandbox responsibility or dependency |
|---|---|---|
| Opening and navigation | Play, Continue, Levels, progression and a clear Sandbox route | Illustrated activity landing, bridge chooser, Carry on and Remixes |
| Editing | Common tools, placement, Mirror, cost preview, touch targets and shared Help | Reuse editing behaviour and own mode-specific controls, resets and copies |
| Assistance and analysis | Ordinary tests, hints, repair, analysis and technical views | Event wording, recorded event evidence and disaster-specific results. Ordinary analysis excludes shaking. |
| Replays and simulation | Protect ordinary physics, outcome consistency and shared playback | Event engine, bounded history, instant highlights and reduced-motion event stills. Coordinate shared changes. |
| Rewards and saves | Campaign stars, assistance, unlocks, badges, collection, Best and Last | Separate Remix saves, event experiments and survival records |
| Post-win experiment | Own eligibility, panel layout, return to result and preservation of campaign state | Open the exact winning design on a safe copy. Own the experiment, optional saving and return handoff. |
| Release quality | Coordinate shared regression checks, device testing and one-file size accounting | Measure incremental Sandbox changes and test its flows on the same devices |

**Joint proposal awaiting owner decision.** For “Experiment with this bridge”, use the quiet third row after a successful Level 2 pass, then on later successful crossings including Level 1 revisits. Keep it off the first guided win, failures and over-budget results. Keep Next level primary. Ship the entry only when its destination works. Direct Sandbox remains available from the outset.

Validate the actual Level 2 result with an unlock, the engineer’s line, a tall bridge, low supports and a world-bridge result with About the real bridge. Verify Back returns to the expected campaign context and never replaces progress, the winning design or an existing Sandbox free build. If Best differs from the bridge that just crossed, copy the one the player saw.

Keep disaster menus, event order, monster, ice, other hazards and survival challenge design in the Sandbox thread. Reusable engineering leaves future options open. No campaign disaster milestone is requested here.

## 10. Design evidence and checks

Earlier research across 24 games informs these hypotheses. Individual comments do not establish how common a preference is.

| Reference | Lesson to test here |
|---|---|
| Poly Bridge 2 placement preview and [first-break feedback](https://steamcommunity.com/profiles/76561199013798734/recommended/1062160/) | Put price beside the edit and make the decisive piece easy to locate. |
| [Poly Bridge 2 spoiler complaint](https://steamcommunity.com/profiles/76561199190391648/recommended/1062160/) and [Bridge Constructor Portal guidance feedback](https://steamcommunity.com/id/bpwnz/recommended/684410/) | Let players learn a control while retaining the discovery. |
| [Bridge Constructor discussion](https://steamcommunity.com/app/250460/discussions/0/4924132112048891821/) | Explain more than a red warning without requiring a walkthrough. |
| [Baba Is You](https://steamcommunity.com/id/jwiegley/recommended/736260/) and Human Resource Machine feedback | Preserve untimed thinking, Undo and easy return. |
| World of Goo and contrasting Opus Magnum reviews | Optional extra goals can deepen play. Some players are satisfied once a design works. |

### Test with people and devices

Begin with a small diagnostic round of two or three fresh adults, then include teenagers, both family age groups and returning players. Observe experienced solvers separately where possible. Watch before coaching. Record the player’s words and first action, when another person intervened, and whether the obstacle was the goal, a control, the engineering idea or unwanted assistance.

| Moment | What to observe |
|---|---|
| First launch and win | Can the player identify the vehicle and objective, choose guidance, notice success and choose what to do next? |
| Wider gap | Compare the existing order with goal-first guidance. Watch the first independent triangle and voluntary later Mirror use. |
| Stronger stuff | Can the player change one material and undo it? Did a request reveal more than intended? |
| Soft ground and River crossing | Can the player recover from a length rejection and buy, connect or sell a pier without an adult taking over? |
| Failure and analysis | Can they describe the outcome, locate the relevant point, return to it and make a deliberate change? Can experts still find advanced detail? |
| Result and optimisation | Can they identify the next saving and predict a mirrored cost? Do they choose to improve, advance, experiment or stop satisfied? |
| Next-day return | Can they find the intended design, recall their plan and continue without reconstructing their work? |

Check laptop mouse and keyboard, simulated touch, real iPad in the Claude app, Safari and 1024 × 768 landscape. Verify readable text, touch targets, zoom, focus order and return, screen-reader announcements, colour-independent cues, reduced motion, and absence of panel overlap. Check offline saves and interruption recovery. Compare the current build with each proposed change. Fewer retries alone can mean a puzzle became less interesting.

### What to bring back

Please propose a prioritised response that identifies existing fixes to keep, reproducible issues, design choices needing owner input, and experiments that need users. Include mock-ups of the actual campaign screens at laptop and small-tablet sizes, especially the Level 2 transition, builder, Help and hints, failed test to repair, basic and detailed Force Analysis, win and return.

Map the eleven observations and the shared responsibilities above to a planned change, a verification step or a reason to defer. Reconcile shared components, file size, prior criteria and regression coverage with the Sandbox team. Recommend milestones and sequencing. Keep acceptance changes subject to the established review process.

The outcome we want is a player who can say “I knew what I wanted to try, I could make the change, and the solution felt like mine.”
