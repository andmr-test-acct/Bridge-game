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
