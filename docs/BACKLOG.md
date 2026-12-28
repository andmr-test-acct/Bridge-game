# Backlog: a copy from 2026-12-28

**A copy, not the live list.** The live backlog is the board (link in `CLAUDE.md`, "The backlog"). Don't edit this page: change the board, then run `npm run backlog:copy`. Within a stage, the top row comes first.

## Now (0)

Nothing here.

## Waiting on you (14)

| Card | What | Category | Type | Owner | Size | Notes |
|---|---|---|---|---|---|---|
| B-002 | M18c: play-test sign-off | Exploration | check | Campaign |  | Your notes are in; the finish flag comes from them. |
| B-003 | M17a: play-test the engineer's badge | Exploration | check | Campaign |  | AC-M17-08. |
| B-004 | Go through friends' feedback, then sign off M21, M22 and M23 | UI/UX | check | Campaign |  |  |
| B-005 | Play levels 9 and 10 yourself | Exploration | check | Campaign |  | The checks still open from M11 and M14. |
| B-006 | Real iPad checks for twelve campaign milestones | UI/UX | check | Campaign | Large | M6, M7, M8, M9, M12, M13, M14, M18b3, M20a, M20b, M20c and M21. The list is in docs/BUILD-SESSION.md. One session on today's game may cover most of it. |
| B-007 | Play-test Destroy it (S4) | Enjoy | check | Sandbox |  | AC-S4-11. Laptop and real iPad. |
| B-008 | Play-test the monsters, redrawn ones included (S5) | Enjoy | check | Sandbox |  | AC-S5-14. Laptop and real iPad. |
| B-009 | Play-test rock fall and the meteor (S9) | Enjoy | check | Sandbox |  | AC-S9-14. Laptop and real iPad. |
| B-010 | Play-test Destroy it's new buttons (S11) | Enjoy | check | Sandbox |  | AC-S11-07. Laptop and real iPad. |
| B-011 | Play-test Save a copy (S7a) | Enjoy | check | Sandbox |  | AC-S7-08. Laptop and real iPad. |
| B-012 | Play-test saving a free build (S12) | Experiment | check | Sandbox |  | AC-S12-09. Laptop and real iPad. |
| B-013 | Play-test the monster truck and wider vehicle picker (S8) | Experiment | check | Sandbox |  | AC-S8-07. Laptop and real iPad. |
| B-014 | Play-test the Sandbox landing (S6) | UI/UX | check | Sandbox |  | AC-S6-08. Laptop and real iPad. |
| B-015 | iPad with Reduce Motion: scenery may stay stale after zooming in Destroy it | Enjoy | check | Sandbox |  |  |

## Next (13)

| Card | What | Category | Type | Owner | Size | Notes |
|---|---|---|---|---|---|---|
| B-016 | "Back to Destroy it" partly under "Hide" on Heavy river | Enjoy | fault | Sandbox | Small | Seen at 1024 px on 26 December; not checked since. |
| B-017 | Win panel slightly covers River crossing's pier on the iPad | UI/UX | fault | Campaign | Small | Only when hints were used. |
| B-018 | "Ringed joints" message appears when no joint is ringed | UI/UX | fault | Campaign | Small |  |
| B-019 | "Try it in the sandbox" from the campaign's win screen (S7b) | Experiment | feature | Sandbox | Medium | Planned after the play-test; no criteria yet. |
| B-020 | Lay road on the real-bridge levels, with a note about road joins | UI/UX | feature | Campaign |  | Held for the broader UX review. |
| B-021 | A "Moving around" line in Help | UI/UX | feature | Campaign | Small | Held for the broader UX review. |
| B-022 | Revisit how the view frames the chosen vehicle | UI/UX | feature | Campaign |  | Perhaps an exception for the train. Includes two trucks zooming the view out in Destroy it. Now due. |
| B-023 | Make the game file smaller, Destroy it first | Architecture & engineering | task | Campaign | Large | Agreed for after S9 or S10. About 21,900 bytes are left under the 580,000 limit. |
| B-024 | Split M23's tests into about three CI jobs that run side by side | Architecture & engineering | task | Campaign | Medium | Agreed for after S9 or S10. Also relieves the test group (M5, M11, M13, M23) that runs close to its 30-minute limit. |
| B-025 | Camera-panning test sometimes fails in CI for no real reason | Architecture & engineering | fault | Campaign |  | AC-M2-07. |
| B-026 | Building rules aren't checked the same way everywhere | Architecture & engineering | fault | Campaign |  | Investigate first; no fix agreed. Matters more once bridges move between sections. |
| B-027 | Update the player observation sheet for the new toolbar | UI/UX | task | Campaign | Small |  |
| B-028 | Bring the acceptance status page up to date | Architecture & engineering | task | Campaign | Small | docs/acceptance/README.md is behind on M18c and the new toolbar. |

## Later (34)

| Card | What | Category | Type | Owner | Size | Notes |
|---|---|---|---|---|---|---|
| B-029 | M18d1: given towers, the ship channel and Cable-stayed | Exploration | feature | Campaign | Large | Criteria approved; tests not written; on hold. M18d1 and M18d2 together are estimated at 18,000 bytes. [Link](https://github.com/andmr-test-acct/Bridge-game/blob/main/docs/acceptance/M18-real-bridges.md) |
| B-030 | M18d2: Cantilever and Suspension | Exploration | feature | Campaign | Large | Criteria approved; tests not written; on hold. Waits for B-029. [Link](https://github.com/andmr-test-acct/Bridge-game/blob/main/docs/acceptance/M18-real-bridges.md) |
| B-031 | Snowstorm (S10) | Enjoy | feature | Sandbox | Medium | No design yet. Estimated at 4,000 to 7,000 bytes. Also named in your vision. |
| B-032 | M17b: the bonus challenges | Exploration | feature | Campaign |  | Scope agreed; no criteria yet. [Link](https://github.com/andmr-test-acct/Bridge-game/blob/main/docs/ideas/2026-12-m17-slim.md) |
| B-033 | Survive it | Enjoy | feature | Sandbox | Large | Direction agreed 25 December; not designed. |
| B-034 | Tune each disaster's strengths across all levels' bridges | Enjoy | task | Sandbox |  | Start with the monster's Extreme. |
| B-035 | Marsh's soil lesson narrowly fails the lesson check | Exploration | fault | Campaign |  | Logged 16 December. |
| B-036 | Monster Rift: one leg overlaps the bank at the outer aims | Enjoy | fault | Sandbox | Small |  |
| B-037 | Publish by hand instead of on every merge | Architecture & engineering | task | Campaign | Small |  |
| B-038 | Visit counting on GitHub Pages | Architecture & engineering | task | Campaign | Small |  |
| B-039 | M18e: a tenth bridge, "Stone towers" | Exploration | idea | Campaign |  | Inspired by the Brooklyn Bridge. Would bring Exploration to 20 levels. Waits for B-030. |
| B-040 | "Extreme Engineer" badge for surviving an Extreme earthquake | Enjoy | idea | Sandbox |  | Needs the main campaign's agreement. Waits for B-033. |
| B-041 | Improve a famous bridge | Understand | idea |  |  | You're given a finished bridge based on a real one and asked to improve it. |
| B-042 | Level editor | Experiment | idea |  |  | Close to designing the site in your vision (B-067). |
| B-043 | Design gallery | Experiment | idea |  |  | Several saved designs, compared by cost and stress. |
| B-044 | More vehicles and loads | Experiment | idea |  |  |  |
| B-045 | Sharing designs | Experiment | idea |  |  |  |
| B-046 | Accessibility pass | UI/UX | idea |  |  | Colour-blind safety, text size and contrast, keyboard and screen reader. Text size could be checked in the iPad session. |
| B-047 | Mirror tool rework | UI/UX | idea |  |  |  |
| B-048 | Pre-built roads or a Learn to play level | Exploration | idea |  |  |  |
| B-049 | A "joints only" hint | Exploration | idea |  |  |  |
| B-050 | Show the most stressed piece | UI/UX | idea |  |  | On 25 December you left a "Hardest piece" button out of Force Analysis, so this may be ready to close. |
| B-051 | Breathing-room levels between the harder ones | Exploration | idea |  |  |  |
| B-052 | A wide-gap level where cables are essential | Exploration | idea |  |  |  |
| B-053 | Wind and other loads in the campaign | Exploration | idea |  |  |  |
| B-054 | Richer piers | Exploration | idea |  |  |  |
| B-055 | Procedural levels and a daily challenge | Exploration | idea |  |  |  |
| B-056 | Save export and import | Architecture & engineering | idea |  |  |  |
| B-057 | Watch the last test from Build | UI/UX | idea |  |  |  |
| B-058 | Scrub back during a live test | UI/UX | idea |  |  |  |
| B-059 | More designs for each vehicle type | UI/UX | idea |  |  |  |
| B-060 | Camera follows wreckage into deep gaps | UI/UX | idea |  |  |  |
| B-061 | Extra visual effects | UI/UX | idea |  |  |  |
| B-062 | Labels toggle for pieces and joints | UI/UX | idea |  |  |  |

## Inbox (not agreed yet) (19)

| Card | What | Category | Type | Owner | Size | Notes |
|---|---|---|---|---|---|---|
| B-063 | Take any level and its bridge into Experiment or Enjoy | Exploration | feature |  |  | From your vision. Remix a level already does part of this: it needs a star first. Waits for B-019. |
| B-064 | Try one Understand bridge, such as Sydney Harbour | Understand | feature |  |  | From your vision; starting with Sydney is Claude's suggestion. Its level, facts and design exist, but the level's arch sits below the road, unlike the real bridge. |
| B-065 | A collection of famous bridges, such as Tower Bridge and Brooklyn Bridge | Understand | feature |  | Large | From your vision. Tower Bridge's lifting road needs new physics. Waits for B-064. |
| B-066 | Recreate a real bridge from its Wikipedia page | Understand | idea |  | Large | From your vision, for eventually. Waits for B-065. |
| B-067 | Design the site: distance, anchors and more | Experiment | feature |  | Large | From your vision. An earlier backlog note says "No terrain editor", so this needs your decision. |
| B-068 | Pick a background | Experiment | feature |  |  | From your vision. |
| B-069 | Add stone to free build | Experiment | feature |  |  | From your vision: "all materials". Free build has road, wood, steel and cable today. |
| B-070 | "Try a disaster" button in the free build editor | Experiment | feature |  |  | From the UX review. S12 chose named copies only, so watch players use Save a copy first. |
| B-071 | A set of ready-made bridges to destroy | Enjoy | feature |  |  | From your vision. There is one starter bridge today. |
| B-072 | Plain words first when a disaster breaks a bridge | Enjoy | feature |  | Small | From the UX review. The card opens with piece numbers and kN today. |
| B-073 | Name all three disasters on the Destroy it door | Enjoy | feature |  | Small | From the UX review. Today: "Earthquakes, monsters and more!" |
| B-074 | Typhoon | Enjoy | feature |  |  | From your vision. |
| B-075 | Aircraft landing | Enjoy | feature |  | Large | From your vision. Needs new physics. |
| B-076 | Continue should offer the bridge you last worked on | UI/UX | feature |  | Small | From the UX review. It opens the first level without a star today. |
| B-077 | Explain when Force Analysis switches from the disaster to an estimate | UI/UX | feature |  | Small | From the UX review. |
| B-078 | Show the four sections on the opening screen | UI/UX | feature |  |  | Follows from your vision. Suggested once Understand has something in it. Waits for B-064. |
| B-079 | Decide: must the game stay one offline file? | Architecture & engineering | decision |  |  | A full Understand collection may not fit under the size limit. |
| B-080 | Player profiles | Architecture & engineering | idea |  |  | From the "Later" row of the planning handoff. |
| B-081 | Repeat the long-span speed check, on a real tablet too | Architecture & engineering | task | Campaign | Small | Due after M18d1. The first check: docs/ideas/2026-12-long-span-baseline.md. Waits for B-029. |

## Done (1)

| Card | What | Category | Type | Owner | Size | Notes |
|---|---|---|---|---|---|---|
| B-001 | Finish flag on passed First bridges cards | Exploration | feature | Campaign | Small | Merged 28 December 2026. [Link](https://github.com/andmr-test-acct/Bridge-game/pull/164) |
