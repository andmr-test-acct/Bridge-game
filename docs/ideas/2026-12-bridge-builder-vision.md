# Bridge Builder | Four ways to play

**Product vision · 27 December 2026**

## Part I — The owner's vision

Players can learn to build a bridge, understand why a real one looks the way it does, design their own and discover how much punishment it can take. The same bridge can travel between sections.

### 1. Exploration

Grow the current campaign from 13 levels at the time of this proposal to 20. Players learn the game by trying different materials, structural forms and ways of crossing a gap. The Bridges of the World levels give them a feel for how real bridges work. More levels can follow when new materials warrant further exploration.

Players can bring any bridge together with its level into Experiment or Enjoy. The setting is part of the puzzle and part of what makes a design worth revisiting.

### 2. Understand

Create a new collection of pre-built models of famous and unusual bridges. Tower Bridge in London and the Brooklyn Bridge in New York are examples. Players discover why a bridge was designed as it was, change parts of it and observe how the model responds. Every model can go directly into Experiment or Enjoy.

**Longer-term ambition.** A player finds a real bridge, perhaps through its Wikipedia page. The game interprets the available design information and recreates a playable model for experimentation.

### 3. Experiment

Expand free build into a place to design the site as well as the structure. Choose the distance to span, position the anchors, select a background, build with the full material set and test with any available load. Players can start from their own site or bring in a design from Exploration or Understand. Any resulting bridge can go to Enjoy.

### 4. Enjoy

Expand Destroy it. Start with a ready-made bridge or bring one from any of the other three sections. Remix it if desired, then see how it stands up to punishment. Potential additions include a typhoon, a snowstorm and an aircraft landing.

### What players can carry across

| Starting point | What travels | Destinations |
|---|---|---|
| Exploration | Any bridge and its level together | Experiment or Enjoy |
| Understand | Any model of a real bridge | Experiment or Enjoy |
| Experiment | Any player design and its site | Enjoy |
| Enjoy | Remix the selected bridge within the section | Further destinations remain open |

## Part II — UX recommendations for discussion

These proposals interpret the vision. They are separate from the owner's decisions and are open for playtesting.

### Make the first choice concrete

Keep the four names as product concepts. Test illustrated home-screen choices with verbs that tell a first-time player what happens next.

| Section | Suggested choice | What the picture should show |
|---|---|---|
| Exploration | Solve bridge puzzles | A partially built crossing with a clear destination |
| Understand | Explore famous bridges | A recognisable landmark with one part highlighted |
| Experiment | Build your own | A player placing supports over a chosen gap |
| Enjoy | Test a disaster | A meteor approaching an intact bridge |

Recommend the first puzzle to newcomers. Keep all four choices available. For a returning player, add a specific resume action such as “Continue Brooklyn Bridge — your cable experiment”. Make recent bridges accessible from every section.

### Give real bridges two distinct roles

In Exploration, present a crossing problem and let players invent a solution. In Understand, start with the completed model and ask a question about a design choice. When the same landmark appears in both, cross-link the experiences and warn before revealing a puzzle solution. Allow direct access to the model.

A first Understand session could ask “What happens if we remove one hanger?” Show the intact Brooklyn Bridge model under a chosen load, highlight one hanger, let the player predict and remove it, then repeat the load. Show what changed on the bridge and let the player restore the original instantly. Keep historical reasons, model observations and assumptions clearly labelled.

### Treat each bridge as a player's project

Keep the bridge, site, anchors, background and selected load together. Preserve the original puzzle, progress and reference model. Offer “Try a different load” and “Try a disaster” where the player is already looking at the bridge. Open an editable copy automatically and ask for a name only when useful. Let players choose between the current design and a previous success when they differ.

Add a return path from Enjoy to Experiment. Keep the first broken piece highlighted during repair. Offer “Watch replay” for the old run and “Retest same event” for the edited design. Hold aim, severity, traffic and random choices constant for a fair comparison.

This directly addresses the [S9 UX review](2026-12-s9b-ux-briefing.md), where free build retained a player's bridge but the disaster picker omitted it.

### Keep the depth optional

- **Exploration** — Fade guidance as the player gains confidence. Introduce each new material through a problem it helps solve.
- **Understand** — Start with a visible design choice and one meaningful change. Offer technical measurements on demand.
- **Experiment** — Give players a buildable default site immediately. Let them customise it later, previewing any edits that would displace existing supports.
- **Enjoy** — Put a ready-made bridge and a dramatic action one tap away. Give each event a different question, such as whether the bridge can carry a gradually increasing snow load or withstand a sudden landing. Identify which effects the model actually simulates.

### Build trust before automating real-world imports

Begin with curated models. Show what was sourced, simplified or assumed. A public article may describe a bridge without supplying the dimensions, connections and material properties needed to reproduce its behaviour. Let players review missing details and an approximate preview before creating a model. Explain that results describe the game model. Keep curated examples playable offline and treat online lookup as an optional extension.

### First prototype and decision test

Use one landmark that the current simulation can represent convincingly. Pair a crossing puzzle with a completed model. Let a player change one part, run a load, try a disaster, repair the first failure and repeat the event. Confirm that the original and the player's version are both easy to find afterwards.

Observe whether players can choose the right entry point, explain a design choice in their own words, predict a change, distinguish replay from retesting and recover their work without coaching. Use those observations before expanding the catalogue or automating imports.

---

## Part III — Appended UX commentary by Dottie

> **Added 27 December 2026 by the AI reviewer.** The owner's original vision is in Part I. Part II contains the earlier UX notes. Everything from this heading onward is additional design advice for discussion. It carries no approval or implementation commitment.

### The opportunity

**Make the bridge the thing players return to.** A player who drops a meteor on a starter bridge may laugh and try again. A player who drops it on a bridge they spent twenty minutes building has a reason to investigate which piece broke. That moment can take them from entertainment to engineering without interrupting play.

Understand could become the game's most distinctive section. Someone interested in architecture, landmarks or travel could enter through a favourite bridge, discover why it has a particular shape and find themselves redesigning it. That is a new audience beyond the [seven groups in the UX briefing](2026-12-s9b-ux-briefing.md).

### What the opening screen should promise

Try the existing landscape and logo with four illustrated cards in a two-by-two grid. These are candidate labels for testing. The owner's four section names remain unchanged.

| Section | Label to test | Player's question | Picture and invitation |
|---|---|---|---|
| Exploration | Explore | Can I solve this? | A half-built crossing. Solve bridge puzzles and earn badges. |
| Understand | Discover | Why does this work? | A recognisable landmark. Uncover the secrets of famous bridges. |
| Experiment | Create | What if I tried something different? | A construction grid. Design a site, build a bridge and choose a load. |
| Enjoy | Destroy | How much can it take? | A meteor about to strike. Unleash monsters, earthquakes and falling rocks. |

Give Explore a gentle **Start here** cue. Allow direct entry everywhere. Test whether people can distinguish Explore from Discover without explanation. If they hesitate, try the descriptive labels in Part II. “Destroy” makes the spectacle clear but may obscure the goal of survival. Test “Can it survive?” if players increasingly try to protect their designs.

Below the cards, offer **Continue** with the exact activity and bridge name, plus **My Bridges**. Someone who was reinforcing a previous win should be able to return to that work even if another puzzle is next in the campaign.

### How each section could develop

#### Exploration — Teach a principle with each new challenge

Group the proposed 20 levels by what players discover. The chapters can differ in length.

| Chapter idea | What changes | What the player learns |
|---|---|---|
| First crossings | Roads, joints and triangles | What keeps a structure stable |
| Stronger structures | Wood, steel and heavier loads | Where added strength is worth its cost |
| Challenging terrain | Soil, piers and valleys | How foundations affect a design |
| Longer spans | Cables, towers and arches | How different structures carry loads |
| Bridges of the World | Sites inspired by real crossings | How several constraints interact |

Keep budgets, stars, badges, progressive hints and optional analysis. After a win, keep **Next level** prominent. A secondary **Explore this bridge** action can offer improvement, experimentation, disasters and a related real-world exhibit. Check whether players can find these options without crowding the result screen.

#### Understand — Make every exhibit playable

Start with a recognisable bridge and one intriguing question. Let players select a part, see its role, predict what a change will do and try it. Keep **Original / My version** available at the same camera position and load. A player should be able to restore the reference design in one action.

Potential exhibits for research, subject to historical review and simulation support:

| Candidate | Question to investigate |
|---|---|
| Tower Bridge, London | How can a crossing open for ships? |
| Brooklyn Bridge, New York | What roles do hangers and diagonal stays play? |
| Golden Gate Bridge | How do cables, towers and anchorages work together? |
| Sydney Harbour Bridge | How does an arch carry a load to its ends? |
| Forth Bridge and Howrah Bridge | How can cantilevers cross a wide channel? |
| Millau Viaduct | How do tall piers and cable stays support the deck? |
| Pamban Bridge | How can a railway crossing accommodate vessels? |
| Charles Bridge, Prague | How do masonry arches carry loads? |
| A living root bridge in Meghalaya | How does an unconventional material shape a crossing? |

Develop the collection in three steps. First, curate and check a few models. Next, let players vary dimensions within structural templates. Finally, trial online lookup and model generation. Show the source for each known dimension, flag inferred geometry and identify assumed properties. Where the information is too thin, offer a clearly labelled generic example. Keep curated models available offline.

#### Experiment — Open quickly, then offer depth

Offer three starting points. **Quick build** opens a working site immediately. **Design a site** starts with terrain and supports. **Start from a bridge** opens the shared collection.

| Layer | Options worth exploring |
|---|---|
| Site | Span, unequal bank heights, terrain, soil, anchor positions, piers, navigation channels, background and time of day |
| Structure | All materials, editable supports, Mirror, templates, copying groups of pieces, optional personal budgets |
| Test | Vehicle combinations, weights, speeds, static and moving loads, failure thresholds and comparisons |

Show cost without implying a spending limit. Preview which pieces would be affected before moving a support. Save versions so a player can risk a cheaper design and recover a successful one.

| Illustrative version | Cost | Heaviest tested load passed | Peak utilisation at that load |
|---|---:|---:|---:|
| Original | $8,200 | 7.2 t | 86% |
| Reinforced | $9,450 | 8.2 t | 79% |
| Lightweight | $7,100 | 3.6 t | 94% |

These figures are fictional. Offer **Retest all with the same load** before drawing conclusions about relative strength.

#### Enjoy — Let players choose destruction or survival

A player aiming for spectacle wants to find the weakest point and maximise damage. A player pursuing resilience wants to reinforce that point and minimise damage. Both can use the same events with different goals and result summaries.

Choose additions by the decisions they create. The following mechanics are ideas to investigate, including some that require new physics.

| Event | Possible design challenge |
|---|---|
| Earthquake | Withstand moving supports |
| Meteor or monster | Protect against a concentrated strike or a moving load |
| Typhoon | Withstand sustained wind and gusts |
| Snowstorm | Carry a gradually increasing distributed load |
| Aircraft landing | Absorb an initial impact followed by a moving load |
| Flood or ship collision | Protect foundations or individual piers |
| Landslide | Cope with debris and lost support |
| Extreme heat | Accommodate expansion and material changes |

A later **Ultimate bridge challenge** could take one design through a heavy truck, earthquake, snowstorm, aircraft landing and monster attack. First test each event from an intact bridge. Then try carrying damage forward with a limited repair budget and see whether players can explain the eventual failure.

### One collection across four sections

**My Bridges** should answer “Where is the bridge I was just working on?” Provide thumbnail views for recent work, creations, campaign bridges, famous models, experiments and favourites. Let a player open, test, duplicate, rename, compare or inspect a design's history. Later, consider sharing a single design with a friend who can open it offline and try to improve or destroy it.

| Carry into the next activity | Preserve separately |
|---|---|
| Structure, materials, span, terrain, anchors, placed piers and background | Original design, campaign progress, stars and historical reference |
| Selected vehicle where supported | Original puzzle restrictions and budget, available as reference |
| A named or automatic working copy | Last successful version and the original event settings for repeat tests |

Use action labels such as **Try a disaster** and **Experiment with this bridge**. Avoid asking for a filename or destination folder before play. The most valuable additional route is **Enjoy → Repair in Experiment → Retest same event**. A replay shows what happened earlier. A retest answers whether the repair worked.

### Who benefits most?

These are hypotheses for observation. Each group can use any section.

| Player | Likely starting points | What would show the design is working? |
|---|---|---|
| Casual puzzle player | Exploration | Starts the second puzzle independently |
| Child and parent | Understand, Enjoy | Both predict, change and test something |
| Older casual player | Exploration, Understand | Finds help and recovers a design without coaching |
| Cost optimiser | Exploration, Experiment | Compares two successful versions under equal loads |
| Engineer | Understand, Experiment, Enjoy | Distinguishes recorded failure from an estimate |
| Creative builder | Experiment | Takes a personal design into a disaster and back |
| Spectacle seeker | Enjoy | Finds a dramatic event and chooses a variation |
| History or architecture enthusiast | Understand | Explains a design choice and tries changing it |

### What to prototype first

Use a single landmark to test the journey before building a large catalogue. Brooklyn Bridge is an illustrative candidate if the simulation can represent the relevant structural behaviour.

1. Solve an East River crossing challenge with an original design.
2. Open the historical model and investigate one hanger.
3. Save a variant, change the suspension arrangement and test a heavier vehicle.
4. Run a disaster. Use an existing event first and try a typhoon when supported.
5. Identify the first failure and reinforce that location.
6. Repeat the same event with the same settings.
7. Compare the original, altered and repaired designs in My Bridges.

Observe whether players can complete the transitions unaided, explain the effect of the change and find their original work the next day.

**Suggested delivery order.** Establish shared design ownership and navigation. Connect Experiment and Enjoy in both directions. Prototype one Understand exhibit. Test the four-card opening. Expand levels, landmarks and events once those journeys work. Pursue generation and sharing after the model format is stable.

Review the standalone file-size strategy early. Measure a representative exhibit, its illustrations and a new event before estimating the cost of a full collection. Preserve the simplicity of opening and sharing an offline game.

---

*End of appended AI commentary.*
