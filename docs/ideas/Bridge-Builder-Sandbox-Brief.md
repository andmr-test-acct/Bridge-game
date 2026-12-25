# Bridge Builder | Sandbox product and UX brief

**For the Sandbox team · Build it, Destroy it and Survive it**

## 1. Change in direction

I would like **both Destroy it and Survive it to live in Sandbox**. This supersedes the earlier plan to make Survive it a campaign extra. Keep the campaign focused on puzzle progression, onboarding, usability, learning, optimisation and the feedback from earlier playtests.

Give Sandbox its own intentional experience. Players should be able to create something, discover how it behaves, enjoy destroying it, then decide whether they want to make it stronger. They should be free to enter at any point and stop after any activity.

| Dimension | Main campaign | Sandbox |
|---|---|---|
| Motivation | Solve and progress | Create, experiment and discover |
| Main activity | Build a successful bridge | Explore what a bridge can do |
| Difficulty | Designed progression | Player choice and optional curated challenges |
| Feedback | Guidance, learning and improvement | Observation, comparison and experimentation |
| Additional goals | Cost, stars and engineer’s badge | Destruction, survival and resilience |
| Particular appeal | Independent solvers and beginners | Casual players, families, inventors and experienced solvers |

Please own the proposal for the experience, architecture, milestones, sequencing, dependencies and acceptance criteria. The product direction and existing decisions below are the starting point. The suggested navigation, names, copy and sketches are open to better approaches. Show me the intended experience before going deeply into implementation.

## 2. Where to start

Repository [andmr-test-acct/Bridge-game](https://github.com/andmr-test-acct/Bridge-game). Check the named branches and any subsequent merged work. The reviewed snapshots are linked below.

**Start with [the disaster menu](https://github.com/andmr-test-acct/Bridge-game/blob/37d95c663ec8c6d1b57f06c2a62ec52a6d59a95c/docs/ideas/2026-12-disaster-menu.md)** on `claude/weather-research`. It records the decisions, feedback on successive trials and open questions.

| Read next on the same branch | Purpose |
|---|---|
| [docs/design/weather-design-round.md](https://github.com/andmr-test-acct/Bridge-game/blob/37d95c663ec8c6d1b57f06c2a62ec52a6d59a95c/docs/design/weather-design-round.md) | Earthquake strengths, movement, replay, outcomes and Force Analysis |
| [docs/ideas/2026-12-weather-research.md](https://github.com/andmr-test-acct/Bridge-game/blob/37d95c663ec8c6d1b57f06c2a62ec52a6d59a95c/docs/ideas/2026-12-weather-research.md) | Earthquake and wind experiments, fairness and limitations |
| [docs/architecture/2026-12-weather.md](https://github.com/andmr-test-acct/Bridge-game/blob/37d95c663ec8c6d1b57f06c2a62ec52a6d59a95c/docs/architecture/2026-12-weather.md) | Proposed technical approach |
| [docs/ideas/weather-trial/README.md](https://github.com/andmr-test-acct/Bridge-game/blob/37d95c663ec8c6d1b57f06c2a62ec52a6d59a95c/docs/ideas/weather-trial/README.md) and [trial-7.patch](https://github.com/andmr-test-acct/Bridge-game/blob/37d95c663ec8c6d1b57f06c2a62ec52a6d59a95c/docs/ideas/weather-trial/trial-7.patch) | Approved playable trial, original base `70a29df` and associated measurement scripts |

On `claude/modest-pasteur-46ep1k`, review [docs/PLANNING-SESSION.md](https://github.com/andmr-test-acct/Bridge-game/blob/e59f61607aaea54c4e3e15711c2314e39fd81d80/docs/PLANNING-SESSION.md) and [docs/REQUIREMENTS.md](https://github.com/andmr-test-acct/Bridge-game/blob/e59f61607aaea54c4e3e15711c2314e39fd81d80/docs/REQUIREMENTS.md) for the build order, backlog and size discussion.

Review existing Sandbox, Remixes, vehicle selection and saves. See [claude/bridge-help-me-fix at 9e6c49e](https://github.com/andmr-test-acct/Bridge-game/tree/9e6c49e7bd044244262ab0449cc678cde9e7065f) for Help and Help me fix it, particularly `src/learning/{intros,demo,fix,fix-words}.ts` and `src/ui/{help-panel,fix-panel}.ts`.

Trial 7 established the feel and behaviour of the disasters. Its code is disposable, the interface temporary and the numbers experimental. The trial rounds are complete. Survive it still needs design work. Preserve earlier decisions where compatible with this brief and call out any proposed changes.

## 3. Product objectives

### Build it

Give players freedom to build without campaign constraints, experiment with materials and structures, change vehicles and loads, modify bridges, explore Force Analysis and save interesting versions. Preserve familiar construction interactions.

### Destroy it

Make this immediately entertaining. Choose a bridge, trigger a disaster, turn it up, mix events, aim where appropriate and watch the consequences. Offer a quick replay, an easy reset and another experiment. The player succeeds in doing what they came to do when the bridge comes down. Keep the agreed no-score ending.

### Survive it

Give players an optional engineering challenge. Start with a bridge, see the conditions, predict what will happen, run the event, understand the outcome, change the design and compare attempts. Explore both curated challenges and player-configured tests. Keep survival progress independent of the campaign.

Make moving between all three activities safe and easy. Someone who started out trying to smash a bridge should be able to ask “Could I make it survive that?” and act on that idea.

## 4. Who we are designing for

The first four rows reflect the overall audience order, with two distinct family groups. Optimisation and creative experimentation cut across these groups. Aspiring engineers and more technical learners are a later research audience.

| Player | What matters | Evidence of success |
|---|---|---|
| 1. Independent puzzle solver | Fair, repeatable tests and control over hints | Develops a solution and feels ownership of it |
| 2. Curious beginner | Visible cause and effect and small experiments | Predicts an outcome, changes a piece and tests the idea |
| 3. Casual player | Immediate entertainment and minimal setup | Starts, resets and tries something else without assistance |
| 4a. Parent and primary-school child | Fun visuals, shared decisions and little reading | The child chooses a vehicle, aims a meteor or requests another turn |
| 4b. Parent and older child or teenager | Discussion, comparison and learning | Both predict, observe and discuss a possible improvement |
| Optimiser | Measurable gains under identical conditions | Voluntarily reduces the cost of a surviving design |
| Creative player | Freedom, unusual combinations and safe saves | Builds and revisits several versions without losing the original |

Keep the simulation visually dominant. Make actions discoverable, consequences legible and deeper explanations optional. A child should be able to enjoy a first event before learning precise construction. An experienced solver should have reason to spend an hour improving the same bridge.

## 5. Menu, navigation and starting bridges

Explore a simple home screen with a dedicated Sandbox landing experience.

```text
Bridge Builder
├── Play / Continue
├── Choose a level
└── Sandbox
    ├── Build it
    ├── Destroy it
    ├── Survive it
    └── My bridges / Remixes
```

Consider integrating Remixes into Sandbox navigation. Keep quick access to recent bridges and the last activity. Preserve a fast route to ordinary free building.

Use the visual character of the existing opening screen. Explore three large illustrated choices that children can recognise without reading much.

| Choice | Picture | Possible invitation |
|---|---|---|
| Build it | Bridge under construction | Create something |
| Destroy it | Dramatic collapse | See what happens |
| Survive it | Reinforced bridge standing through a storm | Can you make it hold? |

Offer sensible starting points for each activity. These could include an empty span, a road already laid, a ready-made Sandbox example, a saved design, a Remix or a copy of a successful campaign bridge.

**Avoid spoilers.** Trial 7 opens on a ready-made River crossing. Give a new Sandbox visitor something equally immediate through a dedicated example that does not disclose a solution to an unplayed campaign puzzle. Destroy it should work before the first campaign win.

**Protect ownership.** After a campaign victory, consider a secondary “Experiment with this bridge” action alongside the existing progression path. Open a safe copy for trying another vehicle, running a disaster or improving resilience. Preserve the original bridge, campaign progress, stars, cost records and achievements. Keep setup light. Let players name and save an experiment when they want to keep it. Explain how temporary copies, autosaved Remixes and the original relate.

## 6. Contextual toolbars

Keep building, experimenting, testing, replay and results visually distinct. Show controls relevant to the current action. Avoid permanently adding a row of disaster tools to the normal builder. Design for both laptop and iPad, including touch targets, short screens and unobstructed views of supports, vehicles and impact points.

### Build it

Retain familiar construction and editing tools, materials, Undo, Redo, Mirror, Lay road, vehicle choice, Force Analysis and Test. Provide an obvious route into destruction or survival testing without losing the bridge.

### Destroy it

Collapse building tools during active experiments. Give each event a large illustration and a short label. Keep event selection, strength and reset within easy reach. Reveal secondary configuration such as detailed traffic choices only when needed.

```text
┌────────────────────────────────────────────────────────────┐
│ ‹ Sandbox     My bridge      Traffic ✓     Edit    Reset   │
├────────────────────────────────────────────────────────────┤
│                                                            │
│                   BRIDGE AND SIMULATION                    │
│                                                            │
├────────────────────────────────────────────────────────────┤
│            Strong        Severe        Extreme             │
│  Earthquake    Ice storm    Rockfall    Tornado    Fire    │
└────────────────────────────────────────────────────────────┘
```

Show the active event, power, ongoing effects, location and what another press will do. Distinguish a selected tool from an event already running. Keep multiple active events understandable. The strengths shown are illustrative for shaking. Adapt choices to the event.

### Survive it

Keep conditions visible while editing. Separate the test action from free experimentation. Let players identify the objective, cost and previous result at a glance.

```text
┌────────────────────────────────────────────────────────────┐
│ ‹ Sandbox     Survive it    Earthquake · Severe    Test ▶  │
├────────────────────────────────────────────────────────────┤
│ Build   Select   Erase   Materials   Undo   Mirror         │
├────────────────────────────────────────────────────────────┤
│                                                            │
│                   BRIDGE AND SIMULATION                    │
│                                                            │
│          Get everyone across with every part intact        │
├────────────────────────────────────────────────────────────┤
│    Cost       Previous result       Help       Analysis    │
└────────────────────────────────────────────────────────────┘
```

These sketches communicate priorities. Please propose alternative layouts and illustrate the transitions between states.

## 7. Events and interaction design

Keep Destroy it first, followed by Survive it within Sandbox. Preserve the agreed event order while proposing your own implementation slices.

| Order | Event | Experience to preserve or develop |
|---|---|---|
| 1 | Earthquake | Medium bridge movement, visible vehicle reaction, Strong, Severe and Extreme. Identify the first break or loose anchor, show instant replay, compare ordinary and shaking loads and explain the tested cause. |
| 2 | Ice storm | Show ice building up on the structure. Every extra piece can collect ice. Make starting, stopping and resetting obvious. Define a fair exposure and end point for survival tests. |
| 3 | Rockfall, with meteor as its top setting | Begin automatically at a marked spot. Allow repositioning and repeat strikes. Vary approach angles in free play. Show and fix the approach and target in challenges. Preserve the meteor’s dramatic impact. |
| 4 | Tornado | Keep the approved approach against traffic, darkened sky, visible funnel, lift arrows, debris and vehicle flight. Allow the replay to capture the flight. Distinguish theatrical effects from structural evidence. |
| 5 | Fire | Keep lightning ignition, movable target, visible spread and approved pacing. Show how materials behave differently. Describe trial rates as game behaviour. |

Hurricane and ship wait for M18d. Flood comes last. Fire replaces corrosion. The giant monster remains undecided, with particular potential for younger families in free play. Trial 7 included separate Rock and Meteor buttons and a fourth power called Ridiculous. Those trial choices do not supersede the agreed direction.

Give continuous, single-use and aimed events a consistent interaction language. A button or nearby prompt might change to “Stop ice storm”, “Move target”, “Throw another rock” or “Tornado approaching”. Preserve automatic targeting for players who never discover aiming. Use visual cues, short demonstrations and contextual prompts where helpful.

## 8. Destroy it results and replay

Let the bridge stand with traffic crossing repeatedly while the player experiments. Preserve the approved ending when the road is cut, with a short, labelled, skippable instant replay and a memorable summary. For example, the following is illustrative copy.

> **Down it came!**
>
> One severe earthquake and two rocks.
>
> 12 pieces broke and two supports pulled loose.

Offer clear choices to restore the bridge, keep smashing, watch again or edit the design. Distinguish resetting the simulation from returning to construction. Avoid unnecessary dialogs or repeated navigation.

Ordinary Replay saw limited use in earlier playtests. Here, watching a dramatic event again or showing another person may be part of the reward. Retain that possibility without slowing repeated attempts.

Two Trial 7 observations to address in design:

- Prompts still invited disaster actions during replay even when taps were ignored. Hide or disable unavailable actions and make Skip easy to find.
- With Reduce Motion enabled, Watch again left the result card unchanged. Consider a still sequence highlighting the decisive moments or another meaningful accessible alternative.

## 9. Survive it and fairness

Make repeatability the basis of a fair comparison. In curated challenges, define and reveal the strength, timing, duration, traffic, position, angle and path where applicable. Keep conditions identical across retries. Consider a way to repeat the same event after an edit in free experimentation too.

Validate that each curated challenge has a meaningful engineering solution at a sensible cost. Test common player designs alongside optimised references. Avoid challenges dominated by luck, hidden conditions or extremely precise placement. A repair that works at one impact point may fail elsewhere. The player needs to see the target.

Choose challenges that introduce a new decision. For example, on some trusses shaking resembles a heavier vehicle. Soil supports or cables can make the engineering question more distinctive. Explore how players compare their original and improved designs, track costs, preserve successful versions and pursue optional harder goals.

Retain the agreed shaking outcomes:

- **Intact crossing.** Everyone crossed and every part held.
- **Damaged crossing.** Everyone crossed, but the bridge needs repairs. Acknowledge partial success without the full achievement or survival star.
- **Unsuccessful crossing.** The vehicle could not get across.

Ordinary campaign results stay unchanged. Propose how Sandbox recognises survival independently of campaign stars. Rewards and the exact status of Extreme remain open. My preference is to keep Extreme optional unless evidence supports another approach.

## 10. Learning and feedback

Encourage prediction without compulsory lessons. A family might ask which piece will break, whether fewer pieces could help under ice, whether steel would change the outcome, why supports failed while the pieces held, or what changes when the road is lifted.

Use the principles of Help me fix it. Identify what happened, show where, suggest a practical next action and let the player request deeper explanations. Preserve the solver’s ownership by revealing one hint at a time. Teach how to perform an edit without giving away which design to build.

For example, the reduced-motion earthquake walkthrough on Soft ground reported zero broken pieces and three loose anchors. A clearer lead would be “Three supports pulled loose. The bridge pieces held together, but the ground couldn’t hold the bridge.” Then offer the counts and details.

**Force Analysis** should preserve trust in the ordinary simulation.

- Before shaking, state clearly that ordinary analysis excludes the earthquake. Do not predict earthquake survival.
- After a failure, show recorded evidence up to the first break. Explain where the recording stops and that fixing the first weakness may reveal another.
- Retain the approved first-break label, comparison bars and tested cause. Offer vectors, free body diagrams and deeper physics by choice.
- Apply this approach to later events where appropriate. Distinguish simulation evidence, simplified game assumptions and dramatic animation.

## 11. Technical considerations and coordination

Review the relationship between Sandbox, the ordinary simulation and disaster events. Identify shared work with the main team, particularly physics, replay, analysis, explanations, storage and navigation. Reuse existing capabilities where appropriate. Protect ordinary simulation results, saves and campaign behaviour.

Plan for responsive laptop and iPad layouts, touch targeting, keyboard and screen-reader access, reduced motion, real-device Safari checks, repeated mixed disasters and long sessions. Consider replay fidelity, memory and response times. Earlier browser walkthroughs used simulated touch and do not establish real-device performance.

The single-file budget is open for discussion. The planning snapshot projected roughly 454,940 bytes with Help, plus 15,600 for M18c, against a 470,000-byte cap. The earthquake trial measurement of 13.1 KB and roughly 28 KB of additional untrimmed disaster code overlap. Re-measure the current build, estimate integrated costs and identify scope, reuse and size options.

The previous checkpoint for sequencing and file size was after the three M18c bridges. Reassess dependencies and coordination in light of this new Sandbox direction. No release date, file-size increase or change to the main campaign schedule has been agreed here.

## 12. Player validation

Use the approved trial and representative players to inform the design. Observe what people do before explaining the controls. Include first-time and returning players. Check whether a child can participate without an adult taking over and whether experienced solvers retain control of their discoveries.

After two or three collapses, watch what the player chooses next. Do they replay, aim elsewhere, change strength, choose another bridge, edit the design, invite someone to watch or stop? Record enjoyment, deliberate experimentation and later return separately. A happy short session is a valid outcome.

The earlier campaign playtests found that players missed tools, struggled with unfamiliar mechanics and sometimes found analysis overwhelming. Carry these lessons into Sandbox. Keep ordinary usability fixes with the main team and coordinate shared improvements.

## 13. What I would like back from the team

Please bring back a recommended approach covering:

1. The end-to-end player experience and how Build it, Destroy it and Survive it connect.
2. The role of existing Sandbox, Remixes, saved designs and safe campaign copies.
3. Navigation and visual mock-ups for entry, bridge selection, disaster controls, editing, active simulation, replay and results on laptop and iPad.
4. Survival challenge selection, fairness, comparisons, rewards and open decisions.
5. Which previous decisions carry forward and where you recommend changes.
6. Architecture, ownership, dependencies, technical risks and measured size options.
7. Your proposed milestones, sequencing, acceptance criteria approach and coordination with the main team.
8. A validation plan for the different audiences and devices.

Please explain the trade-offs and make a recommendation where alternatives exist. Start with the experience you want players to have. A useful design test is whether a six-year-old and a thirty-five-year-old can open the same Sandbox screen, each recognise something they want to do and both enjoy the result.
