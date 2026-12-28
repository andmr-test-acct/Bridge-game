# Backlog: a copy from 2026-12-28

**A copy, not the live list.** The live backlog is the board (link in `CLAUDE.md`, "The backlog"). Don't edit this page: change the board, then run `npm run backlog:copy`. Within a stage, the top row comes first.

## Now (6)

| Card | What | Category | Type | Owner | Size | Notes |
|---|---|---|---|---|---|---|
| B-018 | "Ringed joints" message appears when no joint is ringed | UI/UX | fault | Campaign | Small | When a bridge's cables never settle, Force Analysis talks about "the ringed joints", but nothing on screen is ringed. That case needs its own wording. [Link](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-pasteur-46ep1k/docs/acceptance/M24-small-fixes.md) |
| B-017 | Win panel slightly covers River crossing's pier on the iPad | UI/UX | fault | Campaign | Small | After you pass River crossing on the iPad, the result panel covers the foot of the pier by 19 pixels when it says how far you are from the engineer's cost, with or without hints. It's a small layout fix. [Link](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-pasteur-46ep1k/docs/acceptance/M24-small-fixes.md) |
| B-021 | A "Moving around" line in Help | UI/UX | feature | Campaign | Small | Help doesn't say how to move or zoom the view. This adds a line that does. Started with the other small fixes (M24): criteria await your yes. [Link](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-pasteur-46ep1k/docs/acceptance/M24-small-fixes.md) |
| B-076 | Continue should offer the bridge you last worked on | UI/UX | feature | Campaign | Small | Make the Continue button on the opening screen take you back to what you were last building. From the UX review. It opens the first level without a star today. [Link](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-pasteur-46ep1k/docs/acceptance/M24-small-fixes.md) |
| B-072 | Plain words first when a disaster breaks a bridge | Enjoy | feature | Sandbox | Small | When a disaster breaks a bridge, say what happened in everyday words before giving the engineering detail. From the UX review. The card opens with piece numbers and kN today. |
| B-073 | Name all three disasters on the Destroy it door | Enjoy | feature | Sandbox | Small | Change the words on the Destroy it button so players know they can also drop rocks and meteors. From the UX review. Today: "Earthquakes, monsters and more!" |

## Waiting on you (10)

| Card | What | Category | Type | Owner | Size | Notes |
|---|---|---|---|---|---|---|
| B-004 | Go through friends' feedback, then sign off M21, M22 and M23 | UI/UX | check | Campaign |  | Read what your friends said after playing, and decide what to change. Then give the final yes on three finished pieces: safer saves (M21), levels opening in the Sandbox (M22) and learning as you play (M23). |
| B-012 | Play-test saving a free build (S12) | Experiment | check | Sandbox |  | Build something in free build, save a named copy, then find it in Destroy it. Check that it's clear which bridge changes if you carry on building. Best tried with a new player. AC-S12-09. Laptop and real iPad. |
| B-011 | Play-test Save a copy (S7a) | Enjoy | check | Sandbox |  | Check that you can keep your own named copy of a bridge from Destroy it, and that later changes save to that copy. AC-S7-08. Laptop and real iPad. |
| B-007 | Play-test Destroy it (S4) | Enjoy | check | Sandbox |  | Set earthquakes of different strengths on a bridge, and check that it's fun and clear what happened. This was the first version of Destroy it. AC-S4-11. Laptop and real iPad. |
| B-010 | Play-test Destroy it's new buttons (S11) | Enjoy | check | Sandbox |  | Check the row of buttons for picking a disaster and its strength: can you tell what's chosen at a glance, and does the row read well? AC-S11-07. Laptop and real iPad. |
| B-008 | Play-test the monsters, redrawn ones included (S5) | Enjoy | check | Sandbox |  | Send the two monsters, Rumble and Rift, to hit a bridge. Check that they look right and that the result makes sense. AC-S5-14. Laptop and real iPad. |
| B-009 | Play-test rock fall and the meteor (S9) | Enjoy | check | Sandbox |  | Drop rocks and a meteor on a bridge. Check that aiming is easy and that the damage looks believable. AC-S9-14. Laptop and real iPad. |
| B-006 | Real iPad checks for twelve campaign milestones | UI/UX | check | Campaign | Large | Play the levels on a real iPad. So far, touch has mostly been tested on a simulated one. M6, M7, M8, M9, M12, M13, M14, M18b3, M20a, M20b, M20c and M21. The list is in docs/BUILD-SESSION.md. One session on today's game may cover most of it. |
| B-015 | iPad with Reduce Motion: scenery may stay stale after zooming in Destroy it | Enjoy | check | Sandbox |  | With the iPad's Reduce Motion setting on, the background may not redraw after you zoom in Destroy it. This is a check on a real iPad to see whether it happens. |
| B-005 | Play levels 9 and 10 yourself | Exploration | check | Campaign |  | Play The canyon and Last crossing, the two hardest of the first ten levels, to check they're fair and fun. The checks still open from M11 and M14. |

## Next (9)

| Card | What | Category | Type | Owner | Size | Notes |
|---|---|---|---|---|---|---|
| B-016 | "Back to Destroy it" partly under "Hide" on Heavy river | Enjoy | fault | Sandbox | Small | On the Heavy river level, two buttons overlap, so one is partly hidden and harder to press. Seen at 1024 px on 26 December; not checked since. |
| B-026 | Building rules aren't checked the same way everywhere | Architecture & engineering | fault | Campaign |  | Rules such as the longest piece and the allowed materials are checked while you build, but not everywhere a bridge is loaded, such as from a save. A bridge that breaks the rules could slip through. Investigate first; no fix agreed. Matters more once bridges move between sections. |
| B-019 | "Try it in the sandbox" from the campaign's win screen (S7b) | Experiment | feature | Sandbox | Medium | A button on the win screen that takes the bridge you've just passed with into the Sandbox, to play with freely. It's the first direct link between two of your sections. Planned after the play-test; no criteria yet. |
| B-064 | Try one Discover bridge, such as Sydney Harbour | Understand | feature | Campaign |  | Build one famous bridge as a trial of your new section: see why it's shaped that way, then change it and watch what happens. From your vision; starting with Sydney is Claude's suggestion. Its level, facts and design exist, but the level's arch sits below the road, unlike the real bridge. |
| B-071 | A set of ready-made bridges to destroy | Enjoy | feature | Sandbox |  | Several different bridges ready to use in Destroy it, so players can start the fun without building first. From your vision. There is one starter bridge today. |
| B-023 | Make the game file smaller, Destroy it first | Architecture & engineering | task | Campaign | Large | The whole game is one file with a size limit we set. Trimming it makes room for more bridges and disasters. Players shouldn't notice any change. Agreed for after S9 or S10. About 21,900 bytes are left under the 580,000 limit. |
| B-020 | Lay road on the real-bridge levels, with a note about road joins | UI/UX | feature | Campaign |  | Lay road puts the whole road down in one go, but it's switched off on the real-bridge levels. This turns it on there, and warns that the structure may not line up with the road's joins. Held for the broader UX review. |
| B-031 | Snowstorm (S10) | Enjoy | feature | Sandbox | Medium | A new disaster for Destroy it: a snowstorm for your bridge to stand up to. No design yet. Estimated at 4,000 to 7,000 bytes. Also named in your vision. |
| B-078 | Redesign the opening screen: four sections and Continue | UI/UX | feature | Campaign |  | Replace today's big Play button and smaller Sandbox button with the four sections (Build, Discover, Create, Destroy) plus Continue, so a new player starts simply and has more to look forward to. Decided by you, 28 December 2026: (1) Create and Destroy open after 2 campaign levels are passed. (2) Locked sections are shown, with what opens them. (3) Discover opens with a star on 8 of the first 10 levels, the same rule as Bridges of the world. (4) No special handling for people already playing. (5) Discover shows as "Coming soon" until its first bridge is ready (B-064), so this doesn't wait for it. No criteria yet; they should cover renaming today's "Build it" door (free build) to Create, so it isn't confused with the Build section. Today the Sandbox is open from the start. |

## Later (47)

| Card | What | Category | Type | Owner | Size | Notes |
|---|---|---|---|---|---|---|
| B-063 | Take any level and its bridge into Create or Destroy | Exploration | feature |  |  | Open any campaign level, with its bridge, in free build or Destroy it. From your vision. Remix a level already does part of this: it needs a star first. Waits for B-019. |
| B-029 | M18d1: given towers, the ship channel and Cable-stayed | Exploration | feature | Campaign | Large | A new real-bridge level: a cable-stayed bridge, hung from towers that are already there, over a channel kept clear for ships. Criteria approved; tests not written; on hold. M18d1 and M18d2 together are estimated at 18,000 bytes. [Link](https://github.com/andmr-test-acct/Bridge-game/blob/main/docs/acceptance/M18-real-bridges.md) |
| B-030 | M18d2: Cantilever and Suspension | Exploration | feature | Campaign | Large | Two more real-bridge levels: a cantilever bridge and a suspension bridge, with the Golden Gate on the suspension level's fact card. Criteria approved; tests not written; on hold. Waits for B-029. [Link](https://github.com/andmr-test-acct/Bridge-game/blob/main/docs/acceptance/M18-real-bridges.md) |
| B-065 | A collection of famous bridges, such as Tower Bridge and Brooklyn Bridge | Understand | feature |  | Large | Fill the Discover section with more ready-made famous bridges, once the first one works well. From your vision. Tower Bridge's lifting road needs new physics. Waits for B-064. |
| B-022 | Revisit how the view frames the chosen vehicle | UI/UX | feature | Campaign |  | How far the view zooms out to fit the vehicle you've picked. Fitting a long one, such as the train, can make the bridge look tiny. Perhaps an exception for the train. Includes two trucks zooming the view out in Destroy it. Now due. |
| B-028 | Bring the acceptance status page up to date | Architecture & engineering | task | Campaign | Small | The page that lists what's built and signed off has fallen behind. This corrects it, so chats don't work from old facts. docs/acceptance/README.md is behind on M18c and the new toolbar. |
| B-027 | Update the player observation sheet for the new toolbar | UI/UX | task | Campaign | Small | The sheet you'd use to take notes while watching someone play still describes the old toolbar. This brings it up to date. |
| B-079 | Decide: must the game stay one offline file? | Architecture & engineering | decision |  |  | Today the whole game is one file that works without the internet. Keeping that limits how much we can add; dropping it would allow far more bridges. A full Discover collection may not fit under the size limit. |
| B-032 | M17b: the bonus challenges | Exploration | feature | Campaign |  | One extra challenge on each of the first ten levels, mostly carrying a heavier load within its own budget. It opens with your best passing bridge already in place. Scope agreed; no criteria yet. [Link](https://github.com/andmr-test-acct/Bridge-game/blob/main/docs/ideas/2026-12-m17-slim.md) |
| B-033 | Survive it | Enjoy | feature | Sandbox | Large | The opposite of Destroy it: set disaster challenges where the goal is a bridge that stays standing. Direction agreed 25 December; not designed. |
| B-034 | Tune each disaster's strengths across all levels' bridges | Enjoy | task | Sandbox |  | Check that Strong, Severe and Extreme feel right on many different bridges, not only the starter one, and adjust them where they don't. Start with the monster's Extreme. |
| B-035 | Marsh's soil lesson narrowly fails the lesson check | Exploration | fault | Campaign |  | Marsh is meant to teach that soft soil makes a bridge cost more. Our own check says the difference is now just too small (9.5%, where we want 10%), so the level may need a small adjustment. Logged 16 December. |
| B-036 | Monster Rift: one leg overlaps the bank at the outer aims | Enjoy | fault | Sandbox | Small | When you aim Rift, one of the monsters, at either end of the bridge, one leg is drawn slightly over the river bank. It only affects how it looks. |
| B-037 | Publish by hand instead of on every merge | Architecture & engineering | task | Campaign | Small | Today every merge updates the live game straight away. This would let you choose when your friends get a new version. |
| B-038 | Visit counting on GitHub Pages | Architecture & engineering | task | Campaign | Small | Count how many people open the live game. It would need a small outside service; GoatCounter was suggested. |
| B-039 | M18e: a tenth bridge, "Stone towers" | Exploration | idea | Campaign |  | One more real-bridge level, with a bridge hung from stone towers. Inspired by the Brooklyn Bridge. Would bring Build to 20 levels. Waits for B-030. |
| B-040 | "Extreme Engineer" badge for surviving an Extreme earthquake | Enjoy | idea | Sandbox |  | A special badge for building a bridge that stays up in the strongest earthquake. Needs the main campaign's agreement. Waits for B-033. |
| B-069 | Add stone to free build | Experiment | feature |  |  | Let players use stone in free build, so they can make arches there too. From your vision: "all materials". Free build has road, wood, steel and cable today. |
| B-067 | Design the site: distance, anchors and more | Experiment | feature |  | Large | In free build, let players choose the width of the gap, where the anchors go and more, instead of using one fixed site. From your vision. An earlier backlog note says "No terrain editor", so this needs your decision. |
| B-068 | Pick a background | Experiment | feature |  |  | Let players choose the scenery behind their free build. From your vision. |
| B-070 | "Try a disaster" button in the free build editor | Experiment | feature |  |  | A shortcut from free build straight to Destroy it with the bridge you're working on. Today you save a named copy first. From the UX review. S12 chose named copies only, so watch players use Save a copy first. |
| B-074 | Typhoon | Enjoy | feature |  |  | A new disaster for Destroy it: a violent storm for your bridge to stand up to. From your vision. |
| B-077 | Explain when Force Analysis switches from the disaster to an estimate | UI/UX | feature |  | Small | After a disaster, Force Analysis can show the forces from the disaster itself, or a simpler estimate. It swaps between them without saying why; this adds a short explanation. From the UX review. |
| B-075 | Aircraft landing | Enjoy | feature |  | Large | A plane comes down on your bridge, to see whether it holds. From your vision. Needs new physics. |
| B-066 | Recreate a real bridge from its Wikipedia page | Understand | idea |  | Large | A player picks a real bridge, and the game reads about it and builds its own version to experiment with. From your vision, for eventually. Waits for B-065. |
| B-081 | Repeat the long-span speed check, on a real tablet too | Architecture & engineering | task | Campaign | Small | Check that the game still runs smoothly with very long bridges, once the next big level is in. Due after M18d1. The first check: docs/ideas/2026-12-long-span-baseline.md. Waits for B-029. |
| B-041 | Improve a famous bridge | Understand | idea |  |  | You're given a finished bridge based on a real one and asked to improve it: carry more, cost less or survive an earthquake. |
| B-043 | Design gallery | Experiment | idea |  |  | A place to see several of your saved designs side by side, compared by cost and stress. |
| B-044 | More vehicles and loads | Experiment | idea |  |  | More things to drive across, each with its own weight and wheel positions, so each tests a bridge differently. The monster truck was the first; aircraft are on their own card (B-075). |
| B-045 | Sharing designs | Experiment | idea |  |  | Let a player send a bridge to a friend, who can open it in their own game. |
| B-046 | Accessibility pass | UI/UX | idea |  |  | Make the game work for more people, including those who can't tell the force colours apart or don't use a mouse. Colour-blind safety, text size and contrast, keyboard and screen reader. Text size could be checked in the iPad session. |
| B-047 | Mirror tool rework | UI/UX | idea |  |  | You don't like how Mirror works, and it's awkward on the iPad. First agree what it should do, such as mirroring the whole bridge when you ask, then rebuild it. |
| B-048 | Pre-built roads or a Learn to play level | Exploration | idea |  |  | A gentler start for new players: either the road is already laid, or there's a separate practice level. Only needed if watching new players shows that today's guided first level isn't enough. |
| B-049 | A "joints only" hint | Exploration | idea |  |  | A new hint that shows where a good bridge's joints go, as dots with no pieces, so you still work out how to connect them. |
| B-051 | Breathing-room levels between the harder ones | Exploration | idea |  |  | Add a few easier levels among the hard ones, to give players a rest. |
| B-052 | A wide-gap level where cables are essential | Exploration | idea |  |  | The Cable stays level can be passed with wood alone. This would be a later level with a gap too wide for that, so you have to use cables. |
| B-053 | Wind and other loads in the campaign | Exploration | idea |  |  | Levels where the bridge has to stand up to wind or other forces, as well as traffic. |
| B-054 | Richer piers | Exploration | idea |  |  | More freedom with piers. Today you buy them at set places in the river; this could let you build them anywhere on the riverbed. |
| B-055 | Procedural levels and a daily challenge | Exploration | idea |  |  | Levels made by the game itself, with a fresh one to try each day. |
| B-056 | Save export and import | Architecture & engineering | idea |  |  | Save your progress to a file and load it again, so you can move it to another device or browser. |
| B-080 | Player profiles | Architecture & engineering | idea |  |  | Probably separate progress for each person sharing a device; the original note only gives the name. From the "Later" row of the planning handoff. |
| B-057 | Watch the last test from Build | UI/UX | idea |  |  | Today you can only replay a test from its result panel. This adds a button to watch it again after you've gone back to building. |
| B-058 | Scrub back during a live test | UI/UX | idea |  |  | Drag back in time while a test is still running, like rewinding live TV. Today you can only do that once it has finished. |
| B-059 | More designs for each vehicle type | UI/UX | idea |  |  | Several looks and colours for each car and truck, just for variety. They'd weigh and drive the same. |
| B-060 | Camera follows wreckage into deep gaps | UI/UX | idea |  |  | When a bridge falls into a deep canyon, the view would follow the pieces down and then come back. Today they drop out of sight. |
| B-061 | Extra visual effects | UI/UX | idea |  |  | Small touches of polish, such as dust behind the wheels, birds, and a slight shake when a bridge collapses. |
| B-062 | Labels toggle for pieces and joints | UI/UX | idea |  |  | A switch that shows the name of every piece and joint on the bridge, so you can match them to what the panels say. |

## Inbox (not agreed yet) (1)

| Card | What | Category | Type | Owner | Size | Notes |
|---|---|---|---|---|---|---|
| B-082 | Check how long the game takes to open on a real iPad | Architecture & engineering | check | Sandbox | Small | Time how long the game takes to open on a real iPad, inside the Claude app. You agreed this check on 25 December, for the first Sandbox play-test. |

## Done (9)

| Card | What | Category | Type | Owner | Size | Notes |
|---|---|---|---|---|---|---|
| B-001 | Finish flag on passed First bridges cards | Exploration | feature | Campaign | Small | Shows a small finish flag on a level's card once you've passed it, so you can see at a glance what you've done. Merged 28 December 2026. [Link](https://github.com/andmr-test-acct/Bridge-game/pull/164) |
| B-025 | Camera-panning test sometimes fails in CI for no real reason | Architecture & engineering | fault | Campaign |  | One automatic check, which drags the view while holding Space, sometimes fails even though nothing is broken. Each time, it holds up a merge. The job is to find out why, and whether players could hit it too. AC-M2-07. [Link](https://github.com/andmr-test-acct/Bridge-game/pull/166) |
| B-042 | Level editor | Experiment | idea |  |  | A tool for making your own levels: the gap, the supports, the budget and the vehicle. Close to designing the site in your vision (B-067). Closed 28 December 2026: B-067 covers it. |
| B-024 | Split M23's tests into about three CI jobs that run side by side | Architecture & engineering | task | Campaign | Medium | The slowest group of automatic checks holds up every merge. Running its tests side by side would shorten the wait. Agreed for after S9 or S10. Also relieves the test group (M5, M11, M13, M23) that runs close to its 30-minute limit. [Link](https://github.com/andmr-test-acct/Bridge-game/pull/166) |
| B-050 | Show the most stressed piece | UI/UX | idea |  |  | A button in Force Analysis that points to the piece working hardest. On 25 December you left a "Hardest piece" button out of Force Analysis. Closed 28 December 2026. |
| B-002 | M18c: play-test sign-off | Exploration | check | Campaign |  | Your final yes on the newest real-bridge levels, after playing them. Your notes are in; the finish flag comes from them. |
| B-003 | M17a: play-test the engineer's badge | Exploration | check | Campaign |  | Try the badge you earn for matching the engineer's cost, and the line showing how far off you are. Check that both make sense and feel worth chasing. AC-M17-08. |
| B-013 | Play-test the monster truck and wider vehicle picker (S8) | Experiment | check | Sandbox |  | Try the monster truck and the bigger choice of vehicles in the Sandbox. Check that they're easy to pick and fun to drive across. AC-S8-07. Laptop and real iPad. |
| B-014 | Play-test the Sandbox landing (S6) | UI/UX | check | Sandbox |  | Check the first Sandbox screen, with its two doors (Build it and Destroy it) and your saved bridges below. Is it clear where to go? AC-S6-08. Laptop and real iPad. |
