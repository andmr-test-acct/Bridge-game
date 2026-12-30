# M23: "Help me fix it", Acceptance Criteria

**Status: approved by the user, 2026-12-25** (in this chat), with the changes to approved criteria and tests listed below. Written on `claude/help-me-fix-criteria`, against `main` at 459eccc, with the play-test fixes (AC-M23-20 to 32) in it. No tests, nothing built.
**The user's answers, 2026-12-25:** the look and words yes; hints instead of exact advice; the button over budget too, in general words; it leads and the hint offer moves to three falls; build without Explain's side panel, and change it if they don't like it; the size and the changed criteria yes. Then, on draft 2: yes to the second-fall words and Show me a hint. **Later the same day** (in the coordinator chat, which passed it on): outline only the piece that broke, and none in Build. All four outlined on level 3, with "Try a stronger material", was still the exact answer, and it earns the badge.
**Next:** the tests, then the build, in other chats. It's built before new players try the game.
**Brief:** `docs/ideas/help-me-fix-it-planning-prompt.md`; this file replaces its "exact after the second fall". **Pictures** (the real game, rough version): `docs/design/help-me-fix/`. Where a picture and a criterion differ, the criterion wins. **The outlines in the pictures are out of date:** only the piece that broke is outlined, and nothing is in Build.

**Goal:** after a fall, one button tells you what to try next, in plain words, and what it tells you is true.

**Out:** Force Analysis's own redesign. The toolbar and Help. Physics, costs, stars, budgets, hints and what unlocks a level. "Why this works" and the compare view (hint 4), which never used Explain.

## In short
- **Help me fix it** leads on the result and replaces Explain. Replay keeps its button.
- It opens a strip along the bottom, with the bridge in view: **Try this, Where, Why, Rewatch.**
- **After the first fall, Try this asks a question. After the second, it gives a general tip and points to the hints,** which already say what this level needs.
- **It never gives an exact answer:** no "swap these four", no numbers.
- **Where** outlines only the piece that broke. You find the others that work hard yourself, in Force Analysis.
- **Back to build** takes the tip with you, on a small card. No outlines come along.

## What we measured (2026-12-25)
First done for exact advice, which the user turned down. It still shows that each general tip is a true one.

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
| Level 6, swapping a slack cable for wood or steel | **Still falls,** for the marked cable and for all of them. So the tip doesn't say "swap it" |
| It held but cost too much: cheaper materials? | Held within the budget in all 7 cases tried (level 3: $6,170 becomes $3,790) |
| The same: fewer pieces? | Level 2 with triangles above and below holds at $4,363, over the $4,150. Without the lower ones it holds at $2,782 |
| Do the hints answer the usual fall? | Hint 2 does, on each of levels 1 to 8 (read against the falls above). Hint 1 mostly says how to start: on level 3, "start with the road and a row of triangles, then test it" |

## The words
"Click" by mouse and "tap" by touch, if either is needed. {line} is the result's own sentence (AC-M23-30).

| Where | Text |
|---|---|
| Button, on the result and in the replay | **Help me fix it** |
| Strip | **Help me fix it** · **Try this** · **Where** · **Why** · **Rewatch** · **Back to build** · **Close** |
| The step's own button | Try this: **Show me where** (first fall), **Show me a hint** (from the second) · Where: **Open Force Analysis** · Why: **The physics** · Rewatch: **Play again** |
| The card in Build | The second fall's title and text, and **Got it** |
| Level 1's guide, step `close` | Close! Press **Help me fix it** to see what to try. |

### Try this
| What happened | First fall: title | First fall: question | From the second fall: title | From the second fall: text |
|---|---|---|---|---|
| A piece was squeezed or pulled too hard | {line} | What could make it stronger there? | Make the weak spot stronger *(revised, below)* | Try {list}. |
| The road, or the bottom, was pulled too hard | {line} | What could take some of the load off it? | Take some of the load off it | Try {list}. |
| A soft support pulled out | {line} | What else could help hold your bridge up? | Share the load | Look for more supports to build from. *(None left: Try a lighter bridge.)* |
| A stone was pulled | {line} | What shape would squeeze every stone? | Try an arch | Its curve squeezes every stone. |
| A stone was crushed | {line} | What could share the load? | Share the load | Try a deeper arch, or more stones. |
| A cable went slack | A cable went slack | What was it being asked to do? | Use cables only where they pull | Wood and steel can push. A cable can't. |
| Only a road | Nothing is holding the road up | What shape could keep it straight? | Hold the road up with triangles | Triangles can't fold, so they keep the road straight. |
| Triangles not joined | Your triangles tipped over | What could hold their tops together? | Stop the triangles tipping | Their tops are loose. Hold them together. |
| Part of it folded | Part of your bridge folded | Which shape can't fold? | Add triangles | A shape with four sides can fold. A triangle can't. |
| A gap in the road | There's a hole in the road | Can you see where it is? | Fill the gap with road | You may need several pieces, joined end to end. |
| The road stops short | The road stops too soon | Does it reach both banks? | Take the road all the way to the bank | Wheels need road the whole way. |
| Wood, steel or cable where road should be | Wheels only roll on road | Is it road all the way across? | Make the whole way across road | Then hold it up with your other materials. |
| The road tipped | The road tipped too far | What could hold it level? | Hold the road up with triangles | They stop it sagging and tipping. |
| Too steep | The road is too steep | What could make the climb gentler? | Make the road flatter | Nothing can climb more than 1 m in every 4 m. |
| A step | There's a step in the road | Does the road meet the bank? | Line the road up with the bank | Both sides should be level. |
| Stopped, no cause found | The traffic stopped | Is any of the road steep or uneven? | Make the road level | Look for a steep piece or a step. |
| Out of time | Time ran out | What slowed the traffic down? | Make the road level | Look for a steep piece or a step. |
| Anything else | {line} | What could make it stronger there? | Watch it again | Rewatch shows where it went wrong. |
| **It held, but cost too much** (every time) | It holds! Now make it cheaper | Try cheaper materials, or fewer pieces. *(Nothing cheaper on the level, or in use already: Try fewer pieces.)* | *the same* | *the same* |

*Revised 2026-12-26 (from the review of the built toolbar; the user agreed):* the tip's title is **Make the weak spot stronger**, not "Make it stronger there": on the card in Build nothing is marked, so "there" pointed at nothing.

**{list}** names only what's possible here, in this order, joined as "a stronger material, a taller bridge or more support":
- **a stronger material:** a wood piece gave way, and the level has steel;
- **a taller bridge:** there's at least 0.5 m of building room above its highest joint;
- **more support:** the level has a support nothing is joined to (below the road, or high up where there's cable), or a pier not bought.
- None of these: "Try a different shape."

### Where
| | Title | Text |
|---|---|---|
| A piece gave way *(revised 2026-12-25, as AC-M23-45)* | This piece gave way | It's marked on your bridge. Force Analysis shows how hard the others work. |
| Soft support | This support carried too much | It's marked on your bridge. |
| Folded | These joints can move | They're marked on your bridge. |
| Anything else with a place | Here's where it went wrong | It's marked on your bridge. |
| No place to show | Look for the reddest pieces | Force Analysis shows how hard each one works. |
| Cost too much | Look for the palest pieces | Force Analysis shows which ones hardly work. |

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
| Cost too much | Stronger pieces cost more. *Text: Use them only where a piece works hard. Something cheaper is enough for the rest.* |

### Rewatch
**Watch the moment it broke** (or, when nothing broke, **Watch what happened**). In slow motion, from just before.

## Conventions
- **Sizes:** 1366 × 768 and 1280 × 720 with a mouse, 1024 × 768 with touch, in the wide test font.
- **A fall** here is a test that didn't pass. **The second fall** is the second in a row on this level since you opened it, whatever failed: the same count as the hint offer's (AC-M23-16). A pass or leaving the level starts it again. Nothing is saved.
- **The words** are in one data file. The tips are worked out in a module with no DOM.
- **Test IDs:** `result-fix`, `replay-fix`, `fix-panel`, `fix-try`, `fix-where`, `fix-why`, `fix-rewatch`, `fix-title`, `fix-text`, `fix-more`, `fix-physics`, `fix-back`, `fix-close`, `fix-note`, `fix-note-ok`. Gone: `result-explain`, `replay-explain`, `explain-panel` and every `card-…` of Explain's.

## Criteria

- **AC-M23-40** `[Browser]`. **One button leads.**
  - After a fall, the result's buttons are Back to build, **Help me fix it**, Replay, Level select. Help me fix it is the main button (purple) and the only one.
  - It's on every level, custom levels and the sandbox included. It's there too when the bridge held but cost too much. After a pass it isn't.
  - The replay's bar has it in the place of Explain. It closes the replay and opens the strip.
  - "Explain" is nowhere in the game as a button or a name.

- **AC-M23-41** `[Browser]`. **The strip.**
  - It opens on Try this, along the bottom, in place of the result panel. The four steps can be pressed in any order; the current one shows as on.
  - **Back to build** is its main button, and the only one on the screen. **Close** and Esc go back to the result, as it was. A press outside the strip is Back to build, as beside the result.
  - The bridge stays in view: the strip covers no marked piece, joint, support or price tag, no "32 kN" label of a marked support, and no vehicle. The view moves up if it has to.
  - It keeps its height from step to step, except that Why may grow. With The physics open it's at most half the screen, and scrolls inside.
  - It fits at all three sizes with the longest text. By touch, buttons are at least 44 × 44 px.

- **AC-M23-42** `[Logic]` + `[Browser]`. **Try this: a question, then a general tip.**
  - *Revised 2026-12-26 (M23, the toolbar; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* when the bridge cost too much, the tip is "**Try cheaper materials, fewer pieces or a different shape.**", or, with nothing cheaper on the level or in use already, "**Try a different shape, or fewer pieces.**" *(The user: sometimes the answer isn't fewer pieces but another design.)* It never says which shape.
  - The words are exactly those in the table, for every kind of failure, stone and the world levels included.
  - It adds no mark of its own, on any fall. On the first, **Show me where** goes to Where.
  - After a piece or a support gave way, no text on any step says how many metres to add, which pieces to change, or what to change them to, nor how many other pieces work too hard. A test checks every such text. *(Slips in the road, such as "Fill the gap with road", keep the approved words.)* *Revised 2026-12-25 (the user: the outlines gave the answer).*

- **AC-M23-43** `[Logic]`. **A tip is always possible here.** For every main and world level's wrong attempt, and the bridges in "What we measured", {list} names only what the level and the bridge leave open. All-wood level 3 at full height: "Try a stronger material." Level 2 at 0.5 m: "Try a taller bridge or more support." Level 5's wrong attempt: "Try a stronger material, a taller bridge or more support." It never reads the level's solution.

- **AC-M23-44** `[Browser]`. **It points to the hints.**
  - *Revised 2026-12-25 (M23, Clear and honest; the user agreed), [M23-clear-and-honest.md](M23-clear-and-honest.md):* one hint at a time, not both at once, and the button says which: Show me a hint, Show me the next hint, See my hints again (AC-M23-54). The rest stays.
  - From the second fall on, Try this has **Show me a hint**. It goes back to Build and shows hints 1 and 2, both at once, scrolled to hint 2. They count as used, as from the Hint button, and never affect your stars.
  - If you've seen both, it shows them again. **It never shows or offers hints 3 and 4,** and never asks to confirm.
  - Without hints (the sandbox, custom levels) and when the bridge only cost too much, the button isn't there.

- **AC-M23-45** `[Logic]` + `[Browser]`. *Revised 2026-12-25 (the user: the outlines gave the answer).* **Where.**
  - *Revised 2026-12-30 (M32; the user agreed), [M32-result-lines.md](M32-result-lines.md), from its build:* after a failure, the result also has a way into Force Analysis, on the Estimate (AC-M32-02).
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* Open Force Analysis opens the view you used last, How hard? the first time, with the piece picked and the test's own moment (AC-M23-65, 67). After a bridge that cost too much, Where's words are those in AC-M23-71.
  - *Revised 2026-12-25 (M23, Clear and honest; the user agreed), [M23-clear-and-honest.md](M23-clear-and-honest.md):* with a slack cable, or when nothing broke, Where says so in the words of AC-M23-53. The outline rule stays.
  - It marks only the piece that broke first. It never marks or counts the others that work hard: you find those in Force Analysis. For the other failures it marks what See it marks today: a gap, a joint, a support, a step. Over budget it marks nothing.
  - A mark is an **outline** round the piece (dark orange with a white edge), so it reads without colour. It's drawn above the pieces, follows them, and doesn't move with Reduce Motion or without.
  - **Open Force Analysis** does what See it does today: Build, with Force Analysis at the moment of failure and the piece picked. It isn't there where See it goes to plain Build (a gap, a slope).

- **AC-M23-46** `[Logic]` + `[Browser]`. **Why.** The new titles, and today's plain text. **The physics** opens underneath, with today's "What happened" (the piece, its percentage and the place) and today's physics text, both unchanged. It's closed each time you come to Why.
  - *Revised 2026-12-30 (M32; the user agreed), [M32-result-lines.md](M32-result-lines.md), from its build:* Why adds the estimate's count of pieces over their limit (AC-M32-03).
  - *Revised 2026-12-26 (M23, the toolbar; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* when it cost too much and nothing cheaper would help, Why is "**A better shape costs less**", "One that shares the load well needs less material." With something cheaper it stays as it is.
  - *Revised 2026-12-26 (M23, "stretched", not "pulled"; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of the toolbar slice:* the titles are "A bridge is **stretched** hardest along the bottom" and "Stone is weak when it's **stretched**", and the texts say stretched for a piece in tension (AC-M23-93).

- **AC-M23-47** `[Browser]`. **Rewatch.** It plays at once, at quarter speed, from 1.5 seconds before the moment it broke (or the vehicle left the road), and stops there. The strip stays and the replay's bar doesn't show. **Play again** repeats it. With Reduce Motion it shows the moment itself, still, until you press Play again. When the bridge only cost too much, there's no Rewatch. **Replay** on the result is as today.

- **AC-M23-48** `[Browser]`. *Revised 2026-12-25 (the user: the outlines gave the answer).* **The tip comes with you.** *(To judge in the play-test: the user isn't sure about losing Explain's side panel, and agreed to build this first.)*
  - *Revised 2026-12-30 (M32, the user's play-test; the user agreed), [M32-result-lines.md](M32-result-lines.md), from its build:* the card also comes after Open Force Analysis from Where and after See which in Force Analysis, on the first fail too, when you close Force Analysis (AC-M32-11).
  - *Revised 2026-12-25 (M23, the toolbar H+ Light; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* the card is at the bottom centre, and may have Select a piece (AC-M23-84, 85). When it shows, its words and what hides it stay.
  - After Back to build from the strip on a second fall, or when the bridge cost too much, a card at the top centre keeps Try this's title and text. It stays until **Got it** or Test. **Nothing on the bridge is marked.**
  - After Show me a hint, the hints take the card's place, and nothing is marked either.
  - After a first fall there's no card. From the result's own Back to build, none either.
  - It joins the "one thing at a time" list (AC-M23-17), after the guide and the demo and before a level's card. On level 1, while the guide is on, the guide's card shows instead.
  - It hides nothing a level's card may not hide (AC-M23-04), and is hidden in Force Analysis.

- **AC-M23-49** `[Logic]` + `[Browser]`. **What it never does.** Opening it and its four steps never count as a hint, mark a pass as assisted, or change your bridge, its undo history, a cost, a star or anything saved. Only Show me a hint counts, as the two free hints it shows. With the network off it works the same.
  - *Revised 2026-12-25 (M23, Clear and honest; the user agreed), [M23-clear-and-honest.md](M23-clear-and-honest.md):* only a hint shown for the first time counts, not "the two free hints it shows" (AC-M23-54).

- **AC-M23-50** `[Browser]`. **Keyboard, screen reader, Reduce Motion.** The strip is a named region. Opened with the keyboard, the focus goes to Try this, and on Close it goes back to Help me fix it. Each step's title and text are read out once. The card in Build is read out once and takes no focus.

- **AC-M23-51** `[Logic]`. **Size.** It adds at most **4,500 bytes** to the game with the play-test fixes in it. *(The user agreed to 6,000 for the version with exact advice; without it, less is needed.)*
  - *Measured on a rough version with every step, the tips, the hint button and the card: +2,702 (443,343 against 440,641, before the play-test fixes).* That's after Explain's panel, card titles and fixes go.
  - Not in the rough version: both hints at once, and the keyboard focus. It still had the outlines in Build, which are gone.
  - Measured from `main` at 459eccc, 445,624 bytes: at most 450,124, of 470,000.
  - *Revised 2026-12-25 (Help; the user agreed):* measured from the new Help, which it's built on (447,501 bytes, 4960924): at most 452,001.
  - *Revised 2026-12-25 (S2 merged, #129):* measured from `main` 6946b42 with the new Help (4960924), the same way (450,468 bytes): at most 454,968.

- **AC-M23-52** `[Manual]`. **You play it,** laptop and iPad: fall twice on levels 1 to 6. Is the question any use? Did the tip and the hints get you there? **Do you miss Explain's side panel?** If you do, it changes: for example the strip could stay open while you build. Then new players try it.

## Approved criteria this changes
| Criterion | Change |
|---|---|
| AC-M9-13 | Explain, its panel on the right and its staying open in Build: replaced by AC-M23-40, 41 and 48. Still true: it changes nothing else |
| AC-M9-14, AC-M13-17 | See it becomes Open Force Analysis, from Where, and only for a failure it can show. Nothing is marked in plain Build any more (AC-M23-48) |
| AC-M9-10, AC-M13-19, AC-M13-20, AC-M18-56, AC-M19-12 | Cards keep "What happened", Why, the physics and what See it shows. Their titles and fixes go; the words above take over |
| AC-M9-11, AC-M9-23 | No change to the numbers or the time for `diagnose`.  |
| AC-M7-09, AC-M7-11, AC-M7-13 | The replay bar's Explain slot holds Help me fix it (wider). The replay's own controls don't change |
| AC-M6-13, AC-M13-14 | The order and the main button after a loss; the result's one-row form beside Explain goes |
| AC-M13-01 | The right rail has nothing in it any more; the strip is in the bottom band |
| AC-M13-13 | On Where, the scene also shows the outline |
| AC-M14's chrome (buttons, icons, panels, text weight, fit) | Explain's button and panel leave the lists; the strip's join them |
| AC-M18's stone cards; AC-M18-17 | Stone's titles and fixes as above; the bridge card no longer has to make room for Explain |
| AC-M19-17, 18, 19, 20 | The guide's `close` words and what it outlines; the beginner's path reads the strip, not the card |
| AC-M20-25, AC-M20-34 | Texts may name Help me fix it. No change to the win panel |
| AC-M23-16 | The offer after falls moves from two to three in a row |
| AC-M8 (the Hint button) | Hints 1 and 2 can also be shown from the strip, both at once. What counts as assisted doesn't change |
| AC-M23-17 | The card in Build joins the list |
| AC-M23-30 | None: "Explain still gives the piece and the percentage" becomes "The physics gives" |
| REQUIREMENTS §5, §9.1 | Explain's name, and "how to think about fixing it" |

**Not changed:** AC-M8's rules on assisted passes, AC-M9-15 to 17 (Why this works, compare), AC-M11-13 (each wrong attempt still gets its rule), AC-M4 (Force Analysis), Help's words (it never named Explain), and the sandbox's own criteria (AC-S1, AC-M22).

## Tests that change
Found by searching; the tests chat checks it before writing. No test is dropped without its replacement.

| Tests | Why |
|---|---|
| `m09/explain.spec.ts` (rewritten), `m09/see-it.spec.ts`, `m09/touch.spec.ts`, `m09/saved.spec.ts`, `m09/why.spec.ts` | Explain's button and panel, See it |
| `m09/cards.test.ts`, `m09/rules.test.ts`, `m13/cards.test.ts`, `m13/cards.spec.ts`, `m18/stone-diagnosis.test.ts`, `m18/steel-road-cards.test.ts`, `m18/railway-truss-level.test.ts`, `m18/stone-viaduct-level.test.ts`, `m18/train.test.ts`, `m19/road-cards.test.ts`; unit `diagnosis-fixtures`, `diagnosis-rules`; fixture `m13/m9-cards.json` | Titles and fixes go |
| `m07/frames.spec.ts`, `m13/layout.spec.ts`, `m13/results.spec.ts`, `m13/analysis.spec.ts`, `m13/touch.spec.ts` | The buttons, the right rail, the one-row result |
| `m14/chrome-buttons`, `chrome-fit`, `chrome-icons` (both), `chrome-panels`, `text-weight`; fixtures `m14e/titles.json`, `m14e/baseline-boxes.json` | Lists that name Explain |
| `m18/card.spec.ts`, `bridge-book.spec.ts`, `b3-card-drawing.spec.ts`, `cable-loop-guard.spec.ts` | Open Explain on the way |
| `m19/guide-step.test.ts`, `guide-panel.spec.ts`, `guide-path.spec.ts` and their texts | The guide's words and its path |
| `m23/s2-finding.test.ts`, `m23/s2-offer.spec.ts` | Two falls become three |
| `m23/size-fixes.spec.ts` | Keeps only the overall limit, now that the fixes have merged (AC-M23-31) |
| e2e `wf02-analyse`, `wf07-learn-from-failure`; integration `explain-flow`, `guided-level`; unit `test-hook` | The workflow itself |
| Shared helpers: `explain.ts`, `cards-m13.ts`, `hook-m09.ts`, `hook-m13.ts`, `hook-m14e.ts`, `m13-browser.ts`, `m13-baseline.ts`, `m14e-states.ts`, `m18-cards.ts`, `ui-only.ts` | One change here covers many of the tests above |

Only looked for by name, so they may not need a change: `m20/win-panel.spec.ts`, `m17/win-panel.spec.ts`, `m14/stars-pop.spec.ts`, `m20/support/toolbar-labels.ts`. `tools/probe.ts` prints a card's title and will print the new Why title.

## Still open
**Help** (not part of this): the user hasn't said yet what isn't right about it. It stays as it is until they do.
