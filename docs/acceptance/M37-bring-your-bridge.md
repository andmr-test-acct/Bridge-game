# M37: take a passed bridge into Create or Survive (B-063, with B-019)

**Approved by the user · 2027-01-01, including the changes to older tests below. One slice, one PR.**

**Your decisions (2027-01-01):** only levels you've passed (help counts); your own bridge comes along (the one you just passed with, or your best from the lists); from the win screen and from lists; Create saves a named copy and Survive opens a temporary one; the win screen is full width on the iPad only; Survive's shelf has groups that open and close; B-019 is part of it. Mock-ups: [`docs/design/b063/`](../design/b063/README.md) (the three `survive-c-*` sets and `win-a-*`).

**Words:** the sections are Build, Discover, Create, Survive. "Passed" means the level has a star.

## Which bridge is offered from a level
Your **best** bridge. If you passed only with help, the bridge you **last passed it with**. The game starts keeping that with this change; for a level passed with help before it, your latest bridge on that level is offered, even if you've changed it since. A bridge copied from the solution hint is never offered, and neither is one that no longer fits its level.

## Criteria

### The win screen
- **AC-M37-01** `[Browser]`. **Two buttons.** After a pass on a Build level, once Create and Survive are open, the result has **Save a copy to Create** and **Try in Survive**, after Level select. Next level stays the main button. Not shown: before they're open, after a failed test, in the free build, Create, Survive or Discover, or when the bridge just tested came from the solution hint. A replay of Level 1 once they're open has them.
- **AC-M37-02** `[Browser]`. **Save a copy to Create** opens today's save form, with the name "<level name> copy 1" (the next free number). Saving stores the bridge you just passed with, on its level, with your vehicle, in My bridges, and leaves you on the same result. Cancel does too. If it can't be saved, the form says why.
- **AC-M37-03** `[Browser]`. **Try in Survive** opens that bridge in Survive as a temporary copy, with **Save a copy**. Back returns to the same result. Nothing is scored or recorded again.
- **AC-M37-04** `[Browser]`. **It fits.** At 1024 × 768 and 1180 × 820 by touch, the panel may be as wide as the screen when the two buttons show. At 1280 × 720 and 1366 × 768 it stays at most 680 px. At these four sizes, on every Build level, nothing scrolls, the buttons are at least 44 px by touch, and River crossing's bought pier stays clear. One exception: on Cable-stayed with the note about help, it may scroll no more than it does today.
  - *Measured on the mock-up (test font):* iPad, 110 to 111 px tall (Cable-stayed 158, as today); 146 px with the help note. *Checked 2027-01-01 with the real note:* Cable-stayed doesn't scroll today or with the two buttons (163 px today, 144 to 146 px after), so the exception allows no scrolling.
  - This changes AC-M32-05 ("at most 680 px after a pass") and the width checks of M17, M20 and M24, on touch screens only.

  - *The user, 2027-01-01:* M37 also fixes B-105. Today, after a badge pass of River crossing at 1180 × 820, the panel covers 3.6 px of the pier, so it has to be at most 126 px tall there (130 today).

### Survive's shelf
- **AC-M37-05** `[Browser]`. **Order.** *Revised 2027-01-01 (the user agreed).* Five headings, all closed each time you open the shelf: **Ready-made**, **My bridges**, **First bridges**, **Bridges of the world**, **Discover**. Ready-made contains the five ready-made bridges and shows the count 5. Opening one group closes the others. The list scrolls only as far as needed to show the whole open group and never scrolls past its heading. My bridges shows how many you have. First bridges, Bridges of the world and Discover show how many you can bring in, such as "3 of 10". Headings work by touch and keyboard, and a screen reader says whether each is open.
- **AC-M37-06** `[Browser]`. **What's inside.** **My bridges:** your saves, newest first, with the note about saves that can't be read; empty, it says "Bridges you save appear here." **First bridges** and **Bridges of the world:** "Your best bridge from each level.", then each passed level with a bridge to offer, as "number · name", in level order; empty, "Nothing to import yet. Pass a level in <group> and its bridge appears here." **Discover:** its four bridges as built.
- **AC-M37-07** `[Browser]` + `[Logic]`. **Choosing one** opens a temporary copy on that level's site, with its vehicle and materials, and the strength you had chosen. It behaves like the ready-made bridges today: **Save a copy** saves it, your edits are kept while you visit a saved bridge, and switching or leaving with unsaved changes asks first.
- **AC-M37-08** `[Browser]`. **It fits.** At the four sizes in AC-M37-04, with every level passed and ten saves, the shelf scrolls only up and down, no name is cut off, every button is at least 44 px by touch, and Cancel stays in view without covering part of a heading or button.

### Everywhere
- **AC-M37-09** `[Logic]`. **Your campaign doesn't change.** Saving, trying, editing and shaking a bridge from a level leaves stars, costs, best and last bridges, hints, badges and Continue as they were. The only new thing recorded is the bridge of your latest pass on each level. A save file from before this change still loads.
- **AC-M37-10** `[Logic]`. **Size and time.** `main` grows by at most 8,000 bytes (now 651,565; limit 700,000). The new browser tests add at most 3 minutes to their CI group.
- **AC-M37-11** `[Manual]`. You play it on the laptop and the iPad.

**Unchanged:** Create's "Remix a level" and its My bridges list; Discover's own screens; what's on the shelf in the ready-made set.

## Older tests
My bridges now starts closed. Tests in S1, S4, S6, S7, S12, S14 and S15 that choose (S1 and S14 added 2027-01-01; the user agreed) or count a saved bridge on the shelf will open My bridges first. AC-S4-02 ("the Starter bridge first, then your saved bridges") and S15's shelf order get a dated note: saved bridges are inside My bridges. The width checks named in AC-M37-04 allow the wider panel on touch screens. No other change to older tests without asking you.

## Decided
1. **Older passes with help** (the user, 2027-01-01): offer your latest bridge on that level, even if you've changed it since.

## For the builder
Proposed with the tests (2027-01-01). No criterion changes.
- **Storage:** each level's progress record gains `lastPass`, the design of your latest run that earned a star (`bridge-game.progress`, same version). `Progress.lastPass(levelId)` returns a copy or null. `CampaignView.offered(levelId)` returns the bridge Survive brings in: your best, else `lastPass`, else `last` for a help pass from before this change; never a solution-hint bridge or one that fails `designFits`.
- **Game:** a new part `game.bringBridge` (its own file in `src/game/`) with `saveCopy(name)` and `trySurvive()`, both from a passed result.
- **Survive:** `DestroyRoom.choose(null, id)` takes `level:<levelId>` and `discover:<bridgeId>` too, and `getDestroyState().bridge.ready` reports it. The copy's name is the level's or bridge's, and its level keeps that level's ID.
- **Test IDs:** `result-to-create`, `result-try-survive` (after `result-levels`); the save form keeps `destroy-copy-…`; headings `destroy-group-ready`, `destroy-group-mine`, `-first`, `-world`, `-discover` (buttons with `aria-expanded`), each followed by `destroy-group-<name>-items`, hidden while closed.
- **Keep working for older tests:** the buttons follow saved progress (`signsOpen`), not the tests' `bridge-game.test.open-all` key. Keep closed groups' contents in the page (hidden), including the five buttons in Ready-made. Cancel sits outside whatever scrolls.

- **Check AC-M37-04 here first** (measured on today's build with the tests, DejaVu Sans): after a pass of River crossing that earns the badge, the panel is 130 px tall, set by its left column, and on the iPad Air size (1180 × 820) it covers 3.6 px of the bought pier. A wider panel alone won't shorten that column, so it must be 126 px or less there.
