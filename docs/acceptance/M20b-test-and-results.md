# M20b: The Test bar, the win panel and the hint panel, Acceptance Criteria

*Revised 2026-12-24 (the user agreed):* **once a slice has merged, its size test checks only the overall limit** (AC-M14-27, now **531,000 bytes**; *revised 2026-12-25*, was 470,000). So the limits written in AC-M20-36 no longer apply; the slice met them when built.

**Status:** **approved 2026-12-23 (the user),** in one slice, with every recommendation accepted and three changes ("Answers", at the end). **Failing tests written 2026-12-23,** once M20a was merged: `tests/m20-updates/README.md` (M20b) lists them and what was checked. **Built 2026-12-23** on `claude/bridge-m20b-build`; **signed off on the laptop 2026-12-24** (the user); the iPad part of AC-M20-37 is owed.

**Goal:** while a test runs you see your bridge and only the controls that work. After a pass you see how the cost compares with your best, and where you go next. Hints cover only the space they need.

**Direction:** `docs/ideas/2026-12-visual-review-response.md`, sections 1, 2, 5 and 7 (agreed 2026-12-23). **Order:** built after M20a (`M20a-toolbar.md`), on top of its toolbar. IDs carry on from AC-M20-27.

**Mock-ups:** `docs/design/mockups/m20b-*.jpg` (listed at the end). They're screenshots of a throwaway version of the game, kept out of the repository, on top of M20a's real toolbar (`claude/bridge-m20a-build` at `de32c9f`). Where a mock-up and a criterion differ, the criterion wins.

**Out:** physics, scoring, stars, unlocking, the replay's own bar and the save format. The toolbar, budget and grid (M20a). The opening and level selection (M20c). The guide's Force Analysis step. What Explain, Replay and the bridge card do.

## Already agreed (the user, 2026-12-23)
1. **Test bar:** one row in place of the greyed-out toolbar. The bridge stays exactly where it was. Reset goes. Pause and Play are one button.
2. **Win panel:** add your best cost, and the next level's name on the Next button. It stays at the bottom, within 200 px, and doesn't cover the piers. The star targets and the words "Back to build" stay. The best cost counts passes without help only.
3. **Hint panel:** same place, only as tall as its text. It grows downwards and scrolls.
4. Amber and green mean stress only. The accent is grape, `#5a2d82`. iPad targets are at least 44 × 44 px. Every `data-testid` stays.

## Where the agreement met the game as it is
All agreed; the numbers are the answers at the end.

| What was found | What's agreed | Answer |
|---|---|---|
| Without Reset, touch players would have no way to stop a test early (AC-M12-19) | Its button stays, in Test's place, and now reads **Back to build**. It keeps its test ID | 2 |
| **Fit view** works during a test today, and it's on the toolbar | It moves to the Test bar | 2 |
| With one Pause/Play button, Slow-mo had no way back to normal speed (Play did that) | Slow-mo switches on and off | 3 |
| With Back to build in Test's place, a double click on Test starts the test and ends it at once. *Checked: it does* | The second press of a double click is ignored | (AC-M20-31) |
| **If Force Analysis is open, the bridge moves up 36 px** when a test starts, today as well: its bar closes | Leave it | 4 |
| **The win panel already covers the foot of a pier** on River crossing today: 68 px of it at 1280 × 720. Another line of text would cover 20 px more | Rearrange the text and make the panel 40 px narrower. It then clears every pier you've bought, and is no taller than today | 5 |
| After a pass with help, some of the panel's text is hidden today until you scroll: up to 63 px on the iPad. "New: Bridges of the world is open" can be in the hidden part | The same rearrangement fixes it | 5 |

## Conventions (M20b)
- **Sizes tested:** laptop 1366 × 768 and 1280 × 720 (mouse); iPad 1024 × 768 (touch, DPR 2). Always in the wide test font. **Tall and compact rows** are as in M20a.
- **Kept test IDs:** all of them. `sim-bar` is the Test bar. `sim-reset` is the button that now reads "Back to build". `sim-pause` and `sim-play` are the same button: it's `sim-pause` while the test runs and `sim-play` while it's paused, so only one of them exists at a time. `sim-slowmo`, `sim-clock`, `sim-status` and `fit-view` stay.
- **New test ID:** `result-best`, the line about your best cost.
- **`bestText(cost, assisted, before, after)`** (`src/scoring/best.ts`, no DOM) returns the line, or `''`. It formats the money itself: `src/scoring` can't import from `src/ui`. `before` and `after` are the saved best cost just before and just after this pass, or `null`.
- **`Game.nextLevelName`** is the name for the Next button, or `null`. It's worked out from the same level that Next opens. Neither value goes into `ResultInfo`, so AC-M8-21 still holds.
- **`TestSession.toggleSlow()`** switches slow motion on or off, and never starts or pauses the run. `pause()`, `play()`, `slowMotion()` and `togglePause()` stay.
- **Test hook:** nothing new. `getSim()`, `getCamera()`, `getLayout()` and `getDrawnStructure().piers` are enough.

---

## The Test bar

- **AC-M20-28** `[Browser]` (agreed 1, 4; revises AC-M13-03, AC-M5-17, AC-M5-22, AC-M7-09). **What's in it.**
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the key's red swatch has stripes (AC-M23-66). Its words stay.
  - *Revised 2026-12-25 (M23, Clear and honest; the user agreed), [M23-clear-and-honest.md](M23-clear-and-honest.md):* the outcome uses the vehicle's real state, in the words of AC-M23-53. The longest, "Everyone made it across, but it cost too much", must fit.
  - While a test runs, the toolbar and the budget aren't shown. In their place is one row, from the left: the clock ("3.2 s"), the level's title, **Fit view**, the stress key (<60%, 60–90%, >90%) and the outcome when it comes; then, at the right, **Pause**, **Slow-mo ¼×** and **Back to build**.
  - The title stays exactly where it was in the toolbar. **Back to build** is grape, and stands where Test stood.
  - **Everything else is out of reach**, by mouse, touch and Tab: the tools, materials, Undo, Force Analysis, Hint, Speed, the grid and the vehicle picker. The buttons stay disabled as well, as today.
  - **When the result panel is up,** the three buttons at the right go, because the panel has its own Back to build. The clock, title, Fit view, key and outcome stay.
  - **In the replay,** only the title and Fit view show: the replay bar has the rest. Nothing in the replay bar changes.
  - The Test bar no longer floats over the scene.
  - No amber or green in it, except in the stress key.

- **AC-M20-29** `[Browser]` (agreed 1; revises AC-M13-01, AC-M14-34, AC-M20-19). **It fits, and the bridge doesn't move.** *Revised 2026-12-28 (the long name made the win panel scroll on iPad)*
  - **One row,** 46 px high with compact rows and 56 px with tall ones (±0.5), from the start of the test until you're back in Build. *(Answer 1. Measured on M20a's real toolbar.)*
  - Every control is wholly inside it, none overlaps another and no word is cut off, with the longest title ("Bridges of the world 2 · Covered truss"), "Slow-mo ¼×" on, and the longest outcome ("Success: every vehicle made it across"). The outcome may take two lines on the iPad. With touch, every button is at least 44 × 44 px. *Measured in the widest font: it all fits at the three sizes.*
  - **The camera is the same** before, during and after a test: the same centre and zoom, so every joint is drawn at the same point. *Measured: the same at 1366 × 768 and on the iPad.*
  - **With Force Analysis open,** the bridge moves up when its bar closes and comes back with it, as today. *Measured: 36 px, on the laptop and the iPad. (Answer 4)*
  - **Back in Build,** every toolbar control is in the box it had before (within 0.5 px), and everything AC-M6-13 lists is as it was.
  - **Under 1000 px wide** (not a target) the row wraps, and nothing is cut off (AC-M12-17).

- **AC-M20-30** `[Logic]` + `[Browser]` (agreed 1; revises AC-M5-16, AC-M5-24, AC-M14-33). **Pause, Play and Slow-mo.**
  - **One button** reads **Pause** with the pause icon while the test runs, and **Play** with the play icon while it's paused. Its width doesn't change. **Play carries on at the speed you had.**
  - **Slow-mo ¼×** is on or off, and shows which (`aria-pressed`), paused or not. Pressing it **only changes the speed:** a running test runs on, and a paused test stays paused until you press Play. *(Change A. Until now, pressing it started a paused test.)*
  - **Keys:** P pauses and plays. S does what Slow-mo does, paused or not. Esc goes back to Build, as Reset's did. T does nothing during a test, as today. In the replay, every key does what it did.
  - Changing the speed during a test doesn't change the Speed you chose in the toolbar (AC-M5-24).
  - Once the run has stopped, none of them does anything.

- **AC-M20-31** `[Browser]` (M12; accessibility). **Changing from one bar to the other.**
  - **A double click or double tap counts once.** On Test, it starts the test, which keeps running. On Back to build, it brings you back to Build and presses nothing in the toolbar. By mouse, a double click is what the computer counts as one. By touch, it's a second tap within 0.4 s and 24 px. Two separate presses always work, however soon: Back to build, then Test again. So does Enter. *Checked in the throwaway version: without the rule, a double click on Test ends the test at once, by mouse and by touch.*
  - *Revised 2026-12-24 (the user agreed, after the iPad checks):* some iPads don't do this. On the user's, a double tap on Test starts the test and ends it again, and that's accepted: it costs one more tap on Test. Don't add anything more to make the game ignore the second tap.
  - **Focus:** if it was on something that goes, it moves to the bar that has come, not to a button in it. So a second Enter can't start or stop a test by accident, and Tab then goes through the bar's buttons from the left. If it was anywhere else, for example after pressing T, it stays there.
  - When the result panel appears, Next level still takes the focus (AC-M13-14).
  - **Screen readers:** the Test bar is a toolbar named "Test controls", as today. The outcome is announced once. Hidden controls aren't read out.
  - It all works the same when a test is started by T or left by Esc, by a click beside the result panel, or by the browser's Back button.

## The win panel

- **AC-M20-32** `[Logic]` + `[Browser]` (agreed 2; revises AC-M6-13). **Your best cost.**
  - **`[Logic]`** `bestText`, after a pass:

    | The pass | Saved best before | The line |
    |---|---|---|
    | $2,245, on your own | none | Your best so far |
    | $2,245, on your own | $2,640 | **New best! It was $2,640** |
    | $2,410, on your own | $2,245 | Your best: $2,245 |
    | $2,245, on your own | $2,245 (or the same to the dollar) | The same as your best |
    | $2,100, with help | $2,245 | Your best on your own: $2,245 |
    | $2,100, with help | none | (no line) |
    | cheaper than the saved best, but not saved, because it has fewer stars | $2,245 | (no line) |
  - The last row can only happen if a level's star targets have changed since the save.
  - An older save can have a star and no best cost. It reads "Your best so far".
  - **`[Browser]`** The line is `result-best`, straight after the cost and the stars. "New best!" is grape and bold. No amber or green.
  - **No line** after a loss, over budget, in the sandbox, on a custom level, or in the compact form.
  - It's the same after a trip to the replay and back. After a reload, your next pass is compared with the best that was saved.
  - If the browser refuses to save, it compares with your best since the page opened.
  - Nothing about what is saved, or when, changes. *(Exact words: check in play-test.)*

- **AC-M20-33** `[Logic]` + `[Browser]` (agreed 2; revises AC-M13-14, AC-M14-33). **The next level's name.** *Revised 2026-12-28 (the long name made the win panel scroll on iPad)*
  - The button reads **"Next level: River crossing"**, with its arrow after the words. It still goes to that level, comes first, is the main button and has the focus.
  - **`[Logic]`** Whenever there's a name, that level is open, and it's the one Next opens. Checked for every level of every collection, with and without help, and for a world level that has a star while its collection is closed. *Checked 2026-12-23 on all 13 levels: always open. A starred Stone arch with the collection closed shows no Next button at all.*
  - **No Next button,** and so no name, after a loss, over budget, or at the last level of a collection. At Last crossing, Back to build is the main button. At the last world level, Bridge book is.
  - **The longest name,** "Covered truss", shows in full: on one line on the laptop, and on two lines inside the same 44 px button on the iPad. A longer name takes two lines too, and never makes the panel scroll sideways.
  - The guide's words, "Press **Next level** to carry on.", still match the button.

- **AC-M20-34** `[Browser]` (agreed 2; revises AC-M13-01, AC-M18-05). **It fits, and clears the piers.**
  - *Revised 2026-12-30 (M32; the user agreed), [M32-result-lines.md](M32-result-lines.md), from its build:* "Hints used" moves under the buttons; after a failure the panel may be up to 830 px wide, and after a pass at most 680 (AC-M32-05).
  - *Revised 2026-12-25 (M23, Clear and honest; the user agreed), [M23-clear-and-honest.md](M23-clear-and-honest.md):* one star target at most, the next one, with what's left to save (AC-M23-58). None at three stars, over budget or after a loss. The size limits stay.
  - *Revised 2026-12-24 (M17a; the user agreed), from the build of M17a ([M17a-engineers-badge.md](M17a-engineers-badge.md)):* when the line about the engineer's cost shows (three stars, on your own), it takes the place of "★★ at … or less", and only the ★★★ target is left (AC-M17-37). Without that line, both show, as here.
  - **Left:** the title; the collection's name; the stars and the cost on one line; your best; the hints used; the star targets; "New: Bridges of the world is open". **Right:** the buttons, or the banner and the buttons; under them, the line about help. The words don't change, except between the star targets.
  - **Each star target has a line of its own:** "★★ at $2,800 or less", then "★★★ at $2,350 or less", with no dot between them. *(Change B. Measured: the panel is no taller in any state, because the two together already took two lines.)*
  - **At most 680 px wide** (720 today), at the bottom left, as today.
  - **It never scrolls** at the three sizes, in any of the states below. The bottom band stays within its limits: 200 px on the laptop, 180 px on the iPad.

    | State, in the wide test font | Today, iPad: height, and hidden below | Agreed: iPad | Agreed: 1280 × 720 |
    |---|---|---|---|
    | A pass, with a best | 140 px (without the best) | 133 px | 133 px |
    | A pass that opens the collection, 4 hints used | 160 px | 152 px | 152 px |
    | The same, with help | 168 px, **63 px hidden** | 163 px | 152 px |
    | A world level, with help, 4 hints used | 168 px, **60 px hidden** | 163 px | 149 px |
    | Longest next name, world level, best, 4 hints, help | not possible today | 167 px | 167 px |
    | Over budget | 161 px | 155 px | 155 px |
    | A loss | 133 px | 115 px | 110 px |

    *Measured 2026-12-23: today's on `main`, the agreed ones in the throwaway version. At 1366 × 768 they're the same as at 1280 × 720.*
  - **It covers no part of a pier you've bought,** after a pass without help on any main or world level, at the three sizes (within 1 px). *Measured on the three levels with piers, with their reference bridges: clear on all three. Today River crossing's pier is covered at every size: 68 px of its foot at 1280 × 720, 66 px at 1366 × 768 (a 5 px strip) and 1 px on the iPad.*
  - Its supports are clear too. *Measured on all 13 levels.*
  - **Not promised:** the outline of a pier you haven't bought; a view you've moved yourself; the taller panels, with hints or help.
  - Also unchanged: the compact form while the explanation is open, the failure view (AC-M13-13), the bridge card beside it, and the guide's card beside it on level 1.

## The hint panel

- **AC-M20-35** `[Browser]` (agreed 3; revises AC-M13-05). **It's only as tall as its text.**
  - It starts where it does today, under the level's description, with the same width. Its bottom edge comes straight after its last line or button.
  - **It grows downwards** as you reveal hints, open "Why?" or open "Why this works". Its top doesn't move.
  - **When it reaches the bottom of the screen it stops, and scrolls,** with "More below", as today. A new hint, hint 4's buttons and "Why this works" still scroll into view (AC-M13-05, AC-M14-35).
  - Hidden hints ("Show hints (2)") take one button's height.
  - *Measured on River crossing, whose description is long:*

    | | Laptop 1366 × 768: today, agreed | iPad: today, agreed |
    |---|---|---|
    | One hint | 459, **165 px** | 402, **212 px** |
    | One hint, "Why?" open | 459, **218 px** | 402, **282 px** |
    | Hints hidden | 459, **37 px** | 402, **52 px** |
    | Two hints | 459, **342 px** | 402, 419, scrolls |
    | All four, and "Why this works" | 459, 476, scrolls | 402, 419, scrolls |

    *The full height is 17 px more than today, because the description above it is a line shorter (AC-M20-38).*
  - **The space below it is the scene:** you can build, pan and zoom there. Today the empty panel is in the way.
  - **The bridge doesn't move** when the panel grows, shrinks or hides: the scene is framed as if the panel had its full height, as today. *Measured: the free rectangle is the same in all of these.* Folding the whole left rail away still frames the scene again, as today.

## The rest

- **AC-M20-38** `[Logic]` (change C; revises AC-M16-08). **River crossing and Heavy river say once what piers cost.**
  - River crossing's description is "A 16 m river, shallow by the banks and deep in the middle."
  - Heavy river's is "A 20 m river and a heavy truck. The river is shallow by the banks and deep in the middle."
  - So River crossing's level note reads: "A 16 m river, shallow by the banks and deep in the middle. Piers cost more in deeper water: $1,400, plus $500 for each metre of water. To buy a pier, …", and Heavy river's goes on in the same way.
  - **On every level whose piers are priced by depth,** "cost more in deeper water" is in the level note exactly once. *Checked 2026-12-23 on all 13 levels: once on these two and the Stone viaduct, whose description never said it.*
  - Nothing else in the two levels changes: their hints, "Why this works", costs, budget, stars and calibration.
  - *Revised 2026-12-24 (M23; the user agreed): the price sentence is "Piers cost more in deeper water.", without the figures. It's still said once.*

- **AC-M20-36** `[Build]` (AC-M14-27). **Size.** The single file is at most **3,600 bytes** larger than `main` before this slice, and at most **400,000 bytes**. The overall limit stays 430,000. *Revised 2026-12-24 (M21; the user agreed): M21 may add 2,500 bytes, so the growth this size test allows over `main` before M20b goes up by that much, to 6,100.*
  - *Measured 2026-12-23:* a throwaway version of the whole slice adds **3,091 bytes** to M20a's build (395,068 to 398,159), with the three changes in it. It has everything above, except the last row of the table in AC-M20-32 and the wrap under 1000 px. That leaves just under 500 bytes for those two and for play-test changes.
  - *Measured again 2026-12-23, on `main` with M20a merged:* 395,071, and 398,164 with everything in this file, so **3,093 bytes** more. About 500 are spare for play-test changes.
  - Today that would allow 395,071 + 3,600 = 398,671. The 400,000 leaves room for M20a's own play-test changes: it may reach 396,166, and 396,166 + 3,600 = 399,766.

- **AC-M20-37** `[Manual]`. **You sign off M20b,** on a laptop and on a real iPad (the list is under "Manual sign-off").

*CI time budget:* 61 browser tests and 33 logic tests. *Measured 2026-12-23 in the planning chat's container:* the browser tests take 3.6 minutes with three workers, not the 1 minute first estimated, because nearly every one runs a whole crossing. The logic tests take under 5 seconds.

---

## Awkward cases, and where they're covered
| Case | What happens | Criterion |
|---|---|---|
| Force Analysis open when you press Test | Its bar closes and comes back. The bridge moves 36 px, as today | 29 |
| Test pressed by T from the compare view, or with the grid menu open | Both close, as today | 28 |
| The vehicle picker, in the sandbox | Out of reach during a test. The choice is kept | 28 |
| A test started in slow motion | Slow-mo shows as on. Press it for normal speed | 30 |
| Slow-mo pressed while paused | The speed changes, and the test stays paused | 30 |
| Pause in slow motion, then Play | Carries on in slow motion | 30 |
| Pausing between the outcome and the panel | Works, as today | 30 |
| Double click on Test, or on Back to build | Counts once | 31 |
| The replay | Title and Fit view only, above. Its own bar is as it was | 28 |
| A loss | No best, no name. Explain as today | 32, 33 |
| Over budget | "Not passed", no best, no name | 32, 33 |
| A pass with help | Your own best, if you have one. The name shows, because the next level opens | 32, 33 |
| First pass, or a star with no saved best | "Your best so far" | 32 |
| "Bridges of the world is open" | Always in view | 34 |
| Last level of a collection | No name. Back to build, or Bridge book, leads | 33 |
| World level with a bridge card | The card opens beside the panel, as today | 34 |
| The sandbox | Outcome and cost, as today. No best, no name | 32, 33 |
| Hints: one, all four, "Why this works" | Grows, then scrolls | 35 |
| The guide on level 1 | Nothing outlined during the run. Its card fits beside the panel, and points at Next level | 33, 34 |
| Locked levels | Never named | 33 |

---

## Earlier criteria these change (agreed 2026-12-23)
IDs don't change. They're all marked "*Revised 2026-12-23 (M20b; the user agreed)*" in their own files. The size targets are marked by the build.

| Criterion | Now | After |
|---|---|---|
| AC-M5-16 | Pause stops time, Play goes back to normal speed | One button. Play carries on at the speed you had. Slow-mo switches on and off, and leaves a paused test paused |
| AC-M5-17, AC-M5-20 | "Reset" returns to Build | The same button, reading "Back to build" |
| AC-M5-22 | After the run stops, only Reset still works | The result panel's Back to build does. The Test bar's buttons go |
| AC-M5-24 | Pause, Play and Slow-mo change the speed during a run | Pause/Play doesn't change it. Slow-mo does |
| AC-M6-13 | The Test bar's Reset ends a test early. After a win the panel shows the cost and the star targets | "Back to build" ends it. Your best cost is added. Each star target has its own line |
| AC-M7-05 | The replay's Pause, Play and Slow-mo work "as in the Test bar" | They work as they do now. Only the Test bar changes |
| AC-M7-09 | The toolbar stays, disabled, in the replay. "Reset" gives no result panel | The toolbar isn't shown. The button's new name |
| AC-M12-17, AC-M12-19 | Name Pause, Play, Slow-mo and Reset | The new names |
| AC-M13-01 | The result panel may be 720 px wide. The top bar has one height | 680 px. During a test the top bar is one row |
| AC-M13-03 | In Test mode and the replay, the build tools stay in place, disabled | They aren't shown, and come back in the same places |
| AC-M13-05 | The hint panel takes the rail's full height | As tall as its text, up to that height |
| AC-M13-14 | "Next level" | "Next level: {name}" |
| AC-M14-30 | The Test bar is a floating panel with its own outline and corners | It's part of the top bar |
| AC-M14-31, AC-M14-33 | Reset has the stop icon. Test bar icons are 16 px. Pause and Play are two buttons | Back to build has no icon and is a main button. 14 px, like the toolbar. One button with two icons |
| AC-M14-34, AC-M14-35 | The top bar keeps its height, and Hint shows in Test mode | One row during a test, and Hint isn't shown |
| AC-M16-08 | River crossing's description ends "Piers cost more in deeper water.", and Heavy river's "and piers cost more in deeper water." | Without those words: the level note says it next |
| AC-M18-05 | "New: Bridges of the world is open" is in the left column | The same column, now always in view |
| AC-M20-17, AC-M20-19 | The toolbar's rules in Test mode and the replay | For Build only. During a test, AC-M20-28 and 29 |
| Size targets of earlier slices | 398,000 after M20a | 400,000, as each slice has done |

**Checked and unchanged:** AC-M5-15 (stress colours), AC-M5-21 (Force Analysis uses the same vehicle), AC-M6-14 (the banner), AC-M7-01 to 04, 06 and 07 (the replay), AC-M13-02 and 13 (framing), AC-M14-32 (no dimming), AC-M18-16 to 18 (cards and the book), AC-M19-17 and 18 (the guide's words).

### Tests that change
*Run on `main` with M20a in it (`c985bc5`), 2026-12-23,* against a throwaway version of M20b. The changes are in `tests/m20-updates/m20b.patch`, which the build applies. `tests/m20-updates/README.md` has the full list and the results.

| Tests (`tests/acceptance/` unless it says) | What changes |
|---|---|
| `m05/run-end`, `m05/test-mode`, `m06/result`, `m07/opening`, `m07/frames`, `m12/layout`; `tests/e2e/wf03-test` | They press `sim-play` to leave slow motion, expect Pause and Play side by side, or expect Slow-mo to start a paused test. One shared helper sets the speed, and works before and after |
| `m13/layout` | The toolbar's boxes are compared in Build only. The hint panel ends with its text |
| `m13/cards` | Each star target has its own line, so a triple click selects one of them |
| `m14/chrome-buttons`, `chrome-icons` (`.spec` and `.test`), `chrome-panels` | The Test bar's corners and icon size, and it isn't a floating panel. Back to build has no icon |
| `m14/chrome-fit` | The top bar's height during a test. The explanation is taller beside a result, so its Close button is scrolled back into view first |
| `m19/guide-fit`, `lay-road-button`, `toolbar-fit` | The toolbar's buttons aren't shown during a test |
| `m20/toolbar-fit`, `toolbar-places` | The same, and the Next button's words |
| the size tests | 400,000 |

## What depends on M20a's finished toolbar
**Checked on M20a as merged** (`c985bc5`, 2026-12-23): the two bar heights, the title and the outcome in the widest font, the camera, the double click, the focus, every panel height, the piers, the size, and all the earlier browser tests. All the numbers in this file hold there. If a later change moves the toolbar, run M20b's tests on it again.

## Implementation tests expected
- **Unit:** `bestText`'s table; `toggleSlow` from each state, paused included; the two rivers' level notes; `nextLevelName` for every level and save; the band and bar heights in `layout.ts`.
- **Integration:** a pass, a cheaper pass, a dearer pass and a pass with help on one level, with the saved best after each.
- **E2E:** one journey: test in slow motion, pause, play, back to normal, pass, read the best, go on by Next level, and come back for a cheaper pass.

## Manual sign-off
**Laptop**
1. Start a test and stop it, a few times. Does the bridge stay still? Is the change of bars calm?
2. Pause, play, slow motion on and off, by mouse and by P and S. Press Slow-mo while paused: the test stays paused, and Play goes on in slow motion. Is it clear which speed you're at?
3. Double-click Test. The test runs.
4. Pass a level, then pass it for less, then for more. Does each line about your best make sense?
5. Is the Next button's name welcome, and is the button still the obvious one?
6. River crossing, with the pier: can you see all of it behind the win panel?
7. One hint, then all four. Does the panel feel lighter? Build in the space under it.
8. By keyboard only: Test with Enter, Tab to Pause, Back to build. With a screen reader (VoiceOver: Cmd + F5), is each change announced once?

**A real iPad in landscape**
9. The same, by finger. Double-tap Test: the test runs. Double-tap Back to build: nothing else is pressed.
10. Pass a world level with help: everything in the panel is in view without scrolling.
11. Read the small text in both panels.

---

## Mock-ups
| File (`docs/design/mockups/`) | Shows |
|---|---|
| `m20b-test-bar-laptop.jpg`, `-ipad.jpg` | Build, then the test running, paused in slow motion, the outcome, and the replay |
| `m20b-test-bar-heights.jpg` | Answer 1: one row high (agreed), or as tall as the toolbar |
| `m20b-win-panel-laptop.jpg`, `-ipad.jpg` | A first pass, a new best, not your best, and the last level of a collection |
| `m20b-hint-panel-laptop.jpg`, `-ipad.jpg` | One hint, and all four with "Why this works" open |

## Answers (the user, 2026-12-23)
1. **The Test bar is one row high:** 46 px on the laptop, 56 px on the iPad.
2. **What's in it:** the clock, title, Fit view, stress key and outcome; then Pause, Slow-mo and Back to build, in Test's place. The budget is hidden during a test.
3. **Slow-mo switches on and off, and Play carries on at the speed you had.** The S key does the same. The replay keeps its three buttons.
   - **Change A:** pressing Slow-mo while paused only changes the speed. The test stays paused until Play.
4. **With Force Analysis open, the bridge still moves 36 px** when a test starts, as today.
5. **The win panel's new arrangement,** 680 px wide.
   - **Change B:** each star target has its own line, if the panel gets no taller. *Measured: it gets no taller.*
6. **The words about your best,** as in AC-M20-32, checked in the play-test.
7. **"Next level: River crossing".**
8. **Focus and double clicks,** as in AC-M20-31.
9. **Size:** at most 3,600 bytes more, and 400,000 in all.
10. **One slice.**
11. **The changes to earlier criteria and tests,** as listed.
12. **Change C:** River crossing's description said "Piers cost more in deeper water" twice, counting the level note's own sentence. Now it's once (AC-M20-38). *The same day, the user added Heavy river, which had the same repetition.*

The tests are written once M20a is merged into `main`.
