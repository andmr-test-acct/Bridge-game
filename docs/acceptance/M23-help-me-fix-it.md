# M23: "Help me fix it", Acceptance Criteria

**Status: draft, 2026-12-25. Not approved.** Waiting for the user's answers to the questions at the end. No tests, nothing built. Written on `claude/help-me-fix-criteria`, against `claude/bridge-m23-build` at 658552d (which has the criteria of the play-test fixes, AC-M23-20 to 32, but not yet their code).
**Next:** the user's answers go into this file, then tests, then the build. It's built after PR #127 and before new players try the game.
**Brief:** `docs/ideas/help-me-fix-it-planning-prompt.md`. **Pictures** (the real game, rough version): `docs/design/help-me-fix/`. Where a picture and a criterion differ, the criterion wins.

**Goal:** after a fall, one button tells you what to try next, in plain words, and what it tells you is true.

**Out:** Force Analysis's own redesign. The toolbar and Help. Physics, costs, stars, budgets, hints and what unlocks a level. "Why this works" and the compare view (hint 4), which never used Explain.

## In short
- **Help me fix it** leads on the result and replaces Explain. Replay keeps its button.
- It opens a strip along the bottom, with the bridge in view: **Try this, Where, Why, Rewatch.**
- **After the first fall, Try this asks a question. After the second, it says what to do.**
- **The game tests its own advice.** Before it says "swap these for steel", it runs that bridge through its own test, unseen. If it holds, it says so. If nothing it tries holds, it says what could help and doesn't promise.
- **Back to build** takes the advice with you: a small card, and the pieces stay marked.

## What we measured (2026-12-25)
Typical failing bridges on all ten main levels: the wrong attempts from M11, and plain triangle bridges 0.5, 1 and 1.5 m high in wood and in steel, with and without a pier.

| Question | Finding |
|---|---|
| Is steel for only the piece that broke ever enough? | **Never,** in any case tried |
| Steel for every piece at 90% or more? | Works where the shape is nearly right. Level 3, all wood: four pieces, $3,790. The four are the same at 90% and at 100% |
| Is 90% better than 100%? | Yes. On Heavy river one bridge held only with the 90% list. The test's own red starts at 90% too |
| The same bridge, taller? | Level 1, 0.5 m high: 0.5 m more holds ($1,666). Level 2, 1 m high: 0.5 m more holds ($2,782); 0.5 m high: it needs 1 m more |
| Taller and steel together? | Level 3, 0.5 m high: holds ($3,790), where neither does alone |
| Level 4, both lower supports joined to the road | A wood bridge 1 or 1.5 m high then holds, and without them doesn't. *(Each prop drawn as one long piece, which wood can't be: you'd need a joint in it.)* |
| Level 5, one pier under an unchanged wood bridge | Holds at 1 m ($6,831) and 1.5 m ($5,892 or $7,142), depending on the pier. At 0.5 m no single pier is enough |
| Level 6, swapping a slack cable for wood or steel | **Still falls,** for the marked cable and for all of them. So today's tip can't be given as a fix, and the words below don't promise it |
| It held but cost too much: wood for the steel that hardly works | Held within the budget in all 7 cases tried (level 3: $6,170 becomes $3,790) |
| How long does it take to work out? | 385 ms at worst, usually under 250, on this machine. An iPad hasn't been measured |

On levels 9 and 10 nothing it tried held, so there the advice only says what could help.

## The words
"Click" by mouse and "tap" by touch, if either is needed. {line} is the result's own sentence (AC-M23-30).

| Where | Text |
|---|---|
| Button, on the result and in the replay | **Help me fix it** |
| Strip | **Help me fix it** · **Try this** · **Where** · **Why** · **Rewatch** · **Back to build** · **Close** |
| The step's own button | Try this: **Show me where** · Where: **Open Force Analysis** · Why: **The physics** · Rewatch: **Play again** |
| The card in Build | The second fall's title and text, and **Got it** |
| Level 1's guide, step `close` | Close! Press **Help me fix it** to see what to try. |

### Try this
| What happened | First fall: title | First fall: question | Second fall: title | Second fall: text |
|---|---|---|---|---|
| A piece was squeezed or pulled too hard | {line} | What could make it stronger there? | *See "Exact" below* | |
| The road, or the bottom, was pulled too hard | {line} | What could take some of the load off it? | *See "Exact"* | |
| A soft support pulled out | {line} | What else could help hold your bridge up? | *See "Exact"* | |
| A stone was pulled | {line} | What shape would squeeze every stone? | Shape the stone into an arch | Curve it down to the supports and rest the road on top, so that every stone is squeezed. |
| A stone was crushed | {line} | What could share the load? | Make the arch deeper | Or add stones beside the marked ones, to share the load. |
| A cable went slack | A cable went slack | What was it being asked to do? | Use cables only where they pull | The marked one had to push, and a cable can't. Wood and steel can. |
| Only a road | Nothing is holding the road up | What shape could keep it straight? | Make a triangle on each road piece | Join both its ends to a point above it. Then join the tops. |
| Triangles not joined | Your triangles tipped over | What could hold their tops together? | Join the tops of your triangles | Put a piece from each top to the next one. |
| Part of it folded | Part of your bridge folded | Which shape can't fold? | Make triangles at the marked joints | Add a slanted piece across each shape that has four sides. |
| A gap in the road | There's a hole in the road | Can you see where it is? | Fill the gap with road | It's marked. You may need several pieces, joined end to end. |
| The road stops short | The road stops too soon | Does it reach both banks? | Take the road all the way to the bank | The missing part is marked. |
| Wood, steel or cable where road should be | Wheels only roll on road | Is it road all the way across? | Change the marked pieces to road | Then hold it up with your other materials. |
| The road tipped | The road tipped too far | What could hold it level? | Put triangles along the marked road | They stop it sagging and tipping. |
| Too steep | The road is too steep | What could make the climb gentler? | Flatten the marked piece | Nothing can climb more than 1 m in every 4 m. |
| A step | There's a step in the road | Does the road meet the bank? | Line the road up with the bank | The step is marked. Both sides should be level. |
| Stopped, no cause found | The traffic stopped | Is any of the road steep or uneven? | Make the road level | Look for a steep piece or a step. |
| Out of time | Time ran out | What slowed the traffic down? | Make the road level | Look for a steep piece or a step. |
| Anything else | {line} | What could make it stronger there? | Watch it again | Rewatch shows where it went wrong. |
| *It held, but cost too much (question 3)* | It holds! Now make it cheaper | Which pieces hardly work at all? | Swap the marked pieces for wood | It would still hold, and fit the budget. |
| *The same, when the game can't be sure* | *as above* | *as above* | Take out what hardly works | Force Analysis shows the palest pieces. Take some out, and test again. |

### Exact: how the second fall's advice is worked out
For a piece or a soft support that gave way. The first row that applies is used.

| # | Tried or checked | Title | Text | Promise? |
|---|---|---|---|---|
| 1 | Steel for the wood piece that broke: **holds** | Swap the marked piece for steel | It's the one that gave way. | Yes |
| 2 | Steel for every wood piece at 90% or more, and the one that broke: **holds** | Swap the marked pieces for steel | There are {four}. Changing only the one that broke won't be enough. | Yes |
| 3 | The same bridge with every joint above the road 0.5 m higher: **holds** | Build it 0.5 m taller | The same bridge with a higher top would hold. | Yes |
| 4 | That, with steel for its wood pieces at 90% or more: **holds** | Build it 0.5 m taller, with steel too | Raise the top, then swap the marked pieces for steel. | Yes |
| 5 | Rows 3 and 4 with 1 m | Build it 1 m taller … | As above | Yes |
| 6 | Supports nothing is joined to, below the road | Use the supports you haven't joined | They're marked. The more supports, the less each one carries. | No |
| 7 | The same, high up, on a level with cable | Hang the road from the high supports | Cables from the marked supports could take some of the load. | No |
| 8 | Pier places not bought | Put a pier under the road | It takes some of the load off every piece. | No |
| 9 | A soft support, and none of these | Make your bridge lighter | Use wood where steel hardly works, so the soft ground carries less. | No |
| 10 | None of these | Try a taller shape, with more triangles | It takes some of the load off every piece. | No |

- **"Holds"** means that every vehicle crosses and the cost is within the budget.
- A soft support starts at row 6. Rows with steel need steel on the level. A taller bridge isn't tried if a piece would be too long or a joint outside the build area.
- If steel was tried and failed, rows 8 and 10 add: "Steel alone won't be enough here."
- **It gives nothing away:** it only ever changes the bridge you built, and never looks at the level's solution.

### Where
| | Title | Text |
|---|---|---|
| Pieces at 90% or more | One piece is working too hard / {Four} pieces are working too hard | It's marked on your bridge. / They're marked on your bridge. |
| Soft support | This support carried too much | It's marked on your bridge. |
| Folded | These joints can move | They're marked on your bridge. |
| Anything else with a place | Here's where it went wrong | It's marked on your bridge. |
| No place to show | Look for the reddest pieces | Force Analysis shows how hard each one works. |
| *Cost too much* | {Sixteen} steel pieces could be wood | They're marked on your bridge. |

### Why
The text under each title is today's plain "Why" (AC-M13-19), unchanged. Only the titles are new, because "member", "chord" and "deck" are technical.

| Today's card | New title |
|---|---|
| A long member buckled | A long piece bends when it's squeezed |
| A member was pulled apart / crushed | Every piece has a limit |
| The bottom chord was pulled apart | A bridge is pulled hardest along the bottom |
| The road was overloaded | The road was doing too much |
| A soil anchor pulled out | Soft ground can only hold so much |
| A cable went slack and the bridge collapsed | A cable can pull, but not push |
| Part of the bridge can fold | Squares fold, triangles don't |
| Nothing is holding the road up | Road pieces swing where they join |
| The tops of your triangles are loose | The road's joints work like hinges |
| Stone is weak when pulled / A stone piece was crushed | Stone is weak when it's pulled / Every stone has a limit |
| There is a gap in the road / The road stops short of the bank | Wheels need road all the way |
| The deck isn't Road / The deck tilted too far | Wheels only roll on road / A road needs holding up |
| The road is too steep / There is a step in the road | Wheels slip on a steep road / Wheels can't climb a step |
| The vehicle stopped moving / Time ran out | Wheels need a smooth road / The traffic has to cross in time |
| *Cost too much* | Steel costs three times as much as wood. *Text: Use it only where a piece works hard. Wood is enough for the rest.* |

### Rewatch
**Watch the moment it broke** (or, when nothing broke, **Watch what happened**). In slow motion, from just before.

## Conventions
- **Sizes:** 1366 × 768 and 1280 × 720 with a mouse, 1024 × 768 with touch, in the wide test font.
- **A fall** here is a test that didn't pass. **The second fall** is the second in a row on this level since you opened it, whatever failed: the same count as the hint offer's (AC-M23-16). A pass or leaving the level starts it again. Nothing is saved.
- **Working too hard:** at 90% or more in Force Analysis's worst case, or the piece that broke first.
- **The words** are in one data file. The advice is worked out in a module with no DOM.
- **Test IDs:** `result-fix`, `replay-fix`, `fix-panel`, `fix-try`, `fix-where`, `fix-why`, `fix-rewatch`, `fix-title`, `fix-text`, `fix-more`, `fix-physics`, `fix-back`, `fix-close`, `fix-note`, `fix-note-ok`. Gone: `result-explain`, `replay-explain`, `explain-panel` and every `card-…` of Explain's.

## Criteria

- **AC-M23-40** `[Browser]`. **One button leads.**
  - After a fall, the result's buttons are Back to build, **Help me fix it**, Replay, Level select. Help me fix it is the main button (purple) and the only one.
  - It's on every level, custom levels and the sandbox included. After a pass it isn't there. *(Over budget: question 3.)*
  - The replay's bar has it in the place of Explain. It closes the replay and opens the strip.
  - "Explain" is nowhere in the game as a button or a name.

- **AC-M23-41** `[Browser]`. **The strip.**
  - It opens on Try this, along the bottom, in place of the result panel. The four steps can be pressed in any order; the current one shows as on.
  - **Back to build** is its main button, and the only one on the screen. **Close** and Esc go back to the result, as it was. A press outside the strip is Back to build, as beside the result.
  - The bridge stays in view: the strip covers no marked piece, joint, support or price tag, no "32 kN" label of a marked support, and no vehicle. The view moves up if it has to.
  - It keeps its height from step to step, except that Why may grow. With The physics open it's at most half the screen, and scrolls inside.
  - It fits at all three sizes with the longest text. By touch, buttons are at least 44 × 44 px.

- **AC-M23-42** `[Logic]` + `[Browser]`. **Try this: a question, then an answer.**
  - The words are exactly those in the table, for every kind of failure, stone and the world levels included.
  - On the first fall it shows no new mark and names no material to use. **Show me where** goes to Where.
  - From the second fall on, it gives the exact advice, and marks what the advice names.

- **AC-M23-43** `[Logic]`. **Exact advice is true.**
  - It's worked out as in "Exact". A test takes every main level's wrong attempt and the bridges in "What we measured": whenever the advice promises, making that change to the bridge passes the level within its budget. The test makes the change itself and runs the level.
  - All-wood level 3 gets row 2 with four pieces. Level 1 at 0.5 m gets row 3. Level 3 at 0.5 m gets row 4. Level 4's wrong attempt gets row 6 with the two lower supports. Level 5's gets row 8.
  - The same bridge always gets the same advice. It never reads the level's solution or hints.
  - In the sandbox it uses the vehicles you chose, and there's no budget to keep to.

- **AC-M23-44** `[Browser]`. **It doesn't keep you waiting.** The strip opens at once. The advice is worked out in small steps from the moment the result appears, one trial between two frames at most, so the result never freezes. If it isn't ready when you press, Try this shows the first fall's words until it is. On all ten levels it's ready within 2 seconds of the result. *(An iPad's speed goes on the play-test list.)*

- **AC-M23-45** `[Logic]` + `[Browser]`. **Where.**
  - It marks every piece that's working too hard, not only the one that broke. For the other failures it marks what See it marks today: a gap, a joint, a support, a step.
  - A mark is an **outline** round the piece (dark orange with a white edge), so it reads without colour. It's drawn above the pieces, follows them, and doesn't move with Reduce Motion or without.
  - **Open Force Analysis** does what See it does today: Build, with Force Analysis at the moment of failure and the piece picked. It isn't there where See it goes to plain Build (a gap, a slope).

- **AC-M23-46** `[Logic]` + `[Browser]`. **Why.** The new titles, and today's plain text. **The physics** opens underneath, with today's "What happened" (the piece, its percentage and the place) and today's physics text, both unchanged. It's closed each time you come to Why.

- **AC-M23-47** `[Browser]`. **Rewatch.** It plays at once, at quarter speed, from 1.5 seconds before the moment it broke (or the vehicle left the road), and stops there. The strip stays and the replay's bar doesn't show. **Play again** repeats it. With Reduce Motion it shows the moment itself, still, until you press Play again. **Replay** on the result is as today.

- **AC-M23-48** `[Browser]`. **The advice comes with you.**
  - After Back to build from the strip on a second fall, a card at the top centre keeps the advice, and its marks stay on the bridge. Each mark goes when you change, move or remove that piece, or buy that pier, or join that support. The card stays until **Got it** or Test.
  - After a first fall there's no card and no mark. From the result's own Back to build, none either.
  - It joins the "one thing at a time" list (AC-M23-17), after the guide and the demo and before a level's card. On level 1, while the guide is on, the guide's card shows instead.
  - It hides nothing a level's card may not hide (AC-M23-04), and is hidden in Force Analysis.

- **AC-M23-49** `[Logic]` + `[Browser]`. **What it never does.** Opening it, any step, and the advice never count as a hint, mark a pass as assisted, or change your bridge, its undo history, a cost, a star or anything saved. With the network off it works the same.

- **AC-M23-50** `[Browser]`. **Keyboard, screen reader, Reduce Motion.** The strip is a named region. Opened with the keyboard, the focus goes to Try this, and on Close it goes back to Help me fix it. Each step's title and text are read out once. The card in Build is read out once and takes no focus.

- **AC-M23-51** `[Logic]`. **Size.** It adds at most **6,000 bytes** to the game with the play-test fixes in it.
  - *Measured on a rough version with every step, the trials, the card and the over-budget help: +4,934 (445,575 against 440,641).* It would be 9,195, but Explain's old card titles and fixes go (−4,261), with its panel.
  - Not in the rough version: marks that go one by one, the small steps, and the focus. So 6,000 leaves about 1,000 for them. *Without the over-budget help it would be about 1,000 less.*
  - With the fixes at their limit, the game is then at most 451,641 of 470,000.

- **AC-M23-52** `[Manual]`. **You play it,** laptop and iPad: fall twice on levels 1 to 6. Is the question any use, or annoying? Did you do what the second one said, and did it work? Does the iPad stutter as the result appears? Then new players try it.

## Approved criteria this changes
| Criterion | Change |
|---|---|
| AC-M9-13 | Explain, its panel on the right and its staying open in Build: replaced by AC-M23-40, 41 and 48. Still true: it changes nothing else |
| AC-M9-14, AC-M13-17 | See it becomes Open Force Analysis, from Where, and only for a failure it can show. Marks in plain Build come from AC-M23-48 |
| AC-M9-10, AC-M13-19, AC-M13-20, AC-M18-56, AC-M19-12 | Cards keep "What happened", Why, the physics and what See it shows. Their titles and fixes go; the words above take over |
| AC-M9-11, AC-M9-23 | No change to the numbers or the time for `diagnose`. The trials have their own limit (AC-M23-44) |
| AC-M7-09, AC-M7-11, AC-M7-13 | The replay bar's Explain slot holds Help me fix it (wider). The replay's own controls don't change |
| AC-M6-13, AC-M13-14 | The order and the main button after a loss; the result's one-row form beside Explain goes |
| AC-M13-01 | The right rail has nothing in it any more; the strip is in the bottom band |
| AC-M13-13 | The scene behind it also shows the outlines |
| AC-M14's chrome (buttons, icons, panels, text weight, fit) | Explain's button and panel leave the lists; the strip's join them |
| AC-M18's stone cards; AC-M18-17 | Stone's titles and fixes as above; the bridge card no longer has to make room for Explain |
| AC-M19-17, 18, 19, 20 | The guide's `close` words and what it outlines; the beginner's path reads the strip, not the card |
| AC-M20-25, AC-M20-34 | Texts may name Help me fix it. No change to the win panel |
| AC-M23-16 | The offer after falls moves from two to three in a row (question 4) |
| AC-M23-17 | The card in Build joins the list |
| AC-M23-30 | None: "Explain still gives the piece and the percentage" becomes "The physics gives" |
| REQUIREMENTS §5, §9.1 | Explain's name, and "how to think about fixing it" |

**Not changed:** AC-M8 (hints, assisted), AC-M9-15 to 17 (Why this works, compare), AC-M11-13 (each wrong attempt still gets its rule), AC-M4 (Force Analysis), Help's words (it never named Explain), and the sandbox's own criteria (AC-S1, AC-M22).

## Tests that change
Found by searching; the tests chat checks it before writing. No test is dropped without its replacement.

| Tests | Why |
|---|---|
| `m09/explain.spec.ts` (rewritten), `m09/see-it.spec.ts`, `m09/touch.spec.ts`, `m09/saved.spec.ts`, `m09/why.spec.ts` | Explain's button and panel, See it |
| `m09/cards.test.ts`, `m09/rules.test.ts`, `m13/cards.test.ts`, `m13/cards.spec.ts`, `m18/stone-diagnosis.test.ts`, `m18/steel-road-cards.test.ts`, `m18/railway-truss-level.test.ts`, `m18/stone-viaduct-level.test.ts`, `m19/road-cards.test.ts`; unit `diagnosis-fixtures`, `diagnosis-rules`; fixture `m13/m9-cards.json` | Titles and fixes go |
| `m07/frames.spec.ts`, `m13/layout.spec.ts`, `m13/results.spec.ts`, `m13/analysis.spec.ts`, `m13/touch.spec.ts` | The buttons, the right rail, the one-row result |
| `m14/chrome-buttons`, `chrome-fit`, `chrome-icons` (both), `chrome-panels`, `text-weight`; fixtures `m14e/titles.json`, `m14e/baseline-boxes.json` | Lists that name Explain |
| `m18/card.spec.ts`, `bridge-book.spec.ts`, `b3-card-drawing.spec.ts`, `cable-loop-guard.spec.ts` | Open Explain on the way |
| `m19/guide-step.test.ts`, `guide-panel.spec.ts`, `guide-path.spec.ts` and their texts | The guide's words and its path |
| `m23/s2-finding.test.ts`, `m23/s2-offer.spec.ts` | Two falls become three |
| e2e `wf02-analyse`, `wf07-learn-from-failure`; integration `explain-flow`, `guided-level`; unit `test-hook` | The workflow itself |
| Shared helpers: `explain.ts`, `cards-m13.ts`, `hook-m09.ts`, `hook-m13.ts`, `hook-m14e.ts`, `m13-browser.ts`, `m13-baseline.ts`, `m14e-states.ts`, `m18-cards.ts`, `ui-only.ts` | One change here covers many of the tests above |

Only looked for by name, so they may not need a change: `m20/win-panel.spec.ts`, `m17/win-panel.spec.ts`, `m14/stars-pop.spec.ts`, `m20/support/toolbar-labels.ts`. `tools/probe.ts` prints a card's title and will print the new Why title.

## Questions for the user
1. **The look and the words.** Are the pictures and the tables right? *Recommended: yes; the words are easy to change after a play-test.*
2. **When does it get exact?** (a) After two failed tests in a row on this level, whatever went wrong, starting again if you leave. (b) Only if the same thing fails twice. (c) As (a), but remembered when you leave. *Recommended: (a). It's simple, it's the count the hint offer uses, and it saves nothing new.*
3. **It held but cost too much.** Should the button show there too, and say which steel could be wood? *Recommended: yes. It says "Not passed" and gives no help today. The advice held in all 7 cases tried, and costs about 1,000 bytes.*
4. **The hint offer also comes after two falls.** (a) Help me fix it leads, and Hint is offered after three in a row (still after three minutes in Build without a test). (b) Both after two. *Recommended: (a), one thing at a time.*
5. **What goes from Explain.** Its panel no longer stays open beside your bridge while you build; the small card and the marks do that. The percentages and piece numbers move under Why, The physics. *Recommended: yes to both.*
6. **Size: at most 6,000 bytes,** and the changes to approved criteria and tests listed above. *Recommended: yes.*
7. **Help** (not part of this). What isn't right about it? One idea from this work: Help could start with "What do you need?": **I'm stuck** (the hints), **What does this button do?**, **What have I learned?** *Recommended: tell us in a sentence what bothers you; we change nothing until then.*
