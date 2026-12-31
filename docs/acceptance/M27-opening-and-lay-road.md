# M27: Lay road and the Stone arch introduction (B-020), and the new opening screen (B-078)

**Status:** 2026-12-29. **Slice A (AC-M27-01 to 06) approved by you, built and tried (AC-M27-03, passed 2026-12-29).** **Slice B (AC-M27-07 to 13) approved**, next to build (S14 has merged). Slice A merged in PR #175.

## Slice A: Lay road on the real-bridge levels
**What we checked (2026-12-29):** with the world-level block taken out in a trial run, Lay road succeeds on all six, and every pier top is at an even x, so the road joins the piers.

- **AC-M27-01** `[Logic]` (revises AC-M19-05). **Lay road is offered on the real-bridge levels too.** The same rule as on the other levels: the fewest equal pieces of at most 2.0 m, from bank to bank, as one undo step, all or nothing. Stone arch 6 pieces, Covered truss 8, Stone viaduct 12, Tied arch 10, Railway truss 12, Steel arch 12. It stays off where Road isn't allowed or road is already laid.
- **AC-M27-02** `[Browser]` (revises AC-M19-06). **The button.** On a real-bridge level it works by mouse and touch, with the usual title. No note or warning after you press it (your decision, 2026-12-29).
- **AC-M27-03** `[Manual]`. You try it on the Stone arch and the Covered truss: laying the road, and laying it yourself (after Undo), both work.
- **AC-M27-04** `[Browser]` (revises M23's Stone card). **The Stone arch walkthrough.** It plays by itself the first time you open Stone arch, if you haven't passed it, in the same card as level 2's demo (AC-M23-20: Back, Next, three dots, Skip and Esc, Start building), with no card title and no "Play again": the pictures that move go round. Each step outlines the real button it names:

  | Step | Heading | Words | Outlined | Picture |
  |---|---|---|---|---|
  | 1 | **Unlocked** Stone (as on today's card) | Strong when it's squeezed, weak when it's stretched. Build it so that every stone is pushed together. | Stone | Today's Stone card picture |
  | 2 | Lay road | Lay road works as before, but some bridges may need shorter road segments than the standard 2 m. | Lay road | A finger lays a road on level 1's gap, over and over |
  | 3 | Finer grid | The grid here is finer (0.25 m) to allow more precise placement. You can always switch the grid size. | View | The grid goes through 1 m, 0.5 m and 0.25 m, with View's list marking each, over and over |

- **AC-M27-05** `[Logic]` + `[Browser]`. **Once, and again if you ask.** Skipping or finishing counts as seen. "What's new here?" opens it again. It touches nothing of yours. With Reduce Motion each step is a still picture (step 3 at 0.25 m). It fits on a laptop and an iPad and covers no toolbar control.
- **AC-M27-06** `[Browser]` (revises M23's Stone card and AC-M20-24). **No repeats.** On Stone arch the walkthrough replaces the separate "Unlocked: Stone" card and the side note about the 0.25 m grid. Other levels keep their notes, and Help still lists Stone.

No level, save, price or physics change. Older tests that expect the Stone card, the grid note on Stone arch, or Lay road off on real-bridge levels change with your agreement.

## Slice B: the opening screen
**Approved by you, 2026-12-29.** Layout B, "signs on the bridge" ([mock-ups](../design/opening-screen/options.md)). Built after the sandbox's S14 merges, which brings the six places to build.

- **AC-M27-07** `[Browser]` (revises AC-M20-02 to 05). **Four signs.** Title, the message once every level is passed, Continue when there is something to continue, and four signs hung under the front bridge. They replace today's Play or Choose a level, Discover and Sandbox buttons.

  | Sign | Line | Opens |
  |---|---|---|
  | Build | Levels to solve | The level list |
  | Discover | Famous bridges | Discover |
  | Create | No budget, no limits | "Where do you want to build?" (AC-M27-10) |
  | Survive | Disasters! | Destroy it (AC-M27-11) |

- **AC-M27-08** `[Logic]` + `[Browser]` (revises AC-M26-01). **Locked at first.** Discover, Create and Survive open once levels 1 and 2 each have at least one star. Until then each shows a lock, its line reads **"Unlocked after Level 2"**, and pressing it does nothing. A screen reader says it's locked. No special handling for people already playing; Continue still opens your own last bridge.
- **AC-M27-09** `[Browser]` (revises M24's Continue words). **Continue** says "Create · *name*" where it said "Sandbox · *name*".
- **AC-M27-10** `[Browser]` (revises AC-S14-01 and S6's first screen). **Create** opens the six places (Ravine, River, Soft ground, Deep gorge, Wide river, High rocks) with "Remix a level" and "Your bridges" on the same screen. Back returns to the opening screen.
- **AC-M27-11** `[Browser]` (revises S6's first screen). **Survive** opens Destroy it directly. Back returns to the opening screen.
- **AC-M27-12** `[Browser]`. **It fits** at 1366 x 768, 1280 x 720, 1366 x 650, 1180 x 820, 1024 x 768 and 1024 x 690, new, returning and all passed with Continue (fixes B-087). Signs are at least 44 px high. The "can't save" notice doesn't cover them. All three bridges stay.
- **AC-M27-13** `[Manual]`. You play it on the laptop and the iPad.

*Revised 2026-12-29 (six places now fill Create; you agreed):* older tests no longer require your saved bridges, "Remix a level" and "Your bridges" to fit without scrolling (AC-S2-06, AC-S6-06); "nothing scrolls" becomes "nothing scrolls sideways" (AC-S14-02); Create needn't say spending is unlimited (AC-S2-01).

*Added 2026-12-29 (your look at the first build):* the words on the wooden signs are white, in the title's format (cream with a dark outline). Locked signs keep dark words.

**Size:** at most 3,000 bytes (the estimate is 2,000 to 2,500). Older tests that expect today's buttons or words change with your agreement.

**Settled (you, 2026-12-29):** the screen inside Survive keeps the name "Destroy it". The board's Destroy column and CLAUDE.md are renamed to Survive when the screen ships.

*Revised 2026-12-31 (M34; you agreed): the screen is now called "Survive" too.*
