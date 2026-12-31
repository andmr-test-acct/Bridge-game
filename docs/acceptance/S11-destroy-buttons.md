# S11: Destroy it's buttons

**Approved by the user, 2026-12-27.** From the play-test of the same day.

**In:** the bottom row's order, groups and look; the top strip's look; Aim and Random; Reset.
**Out:** the chooser, the bridge shelf, the cards, the status strip, the replay's Skip and Edit's screen keep their look and behaviour. No physics, seeds or saves change.

- **AC-S11-01** `[Browser]` **The row, in groups.** A thin line separates the groups, never two together:

  | Group | Monster | Earthquake |
  |---|---|---|
  | 1: what | Disaster ▾, Strong, Severe, Extreme | the same |
  | 2: where | Aim, Random | *(no group, no line)* |
  | 3 | Traffic | Traffic |
  | 4 | Edit, Reset | Edit, Reset |
  | 5 | Call the monster! | Shake it! |

  - The Disaster button shows its icon, name and a small down arrow (▾). The arrow is decoration: the accessible name stays "Disaster: <name>".
  - The big button keeps its words and rules (S4, S5), including "Call it!" below 1100 px wide.

- **AC-S11-02** `[Browser]` **Aim and Random.** A pair, with exactly one chosen (`aria-pressed`), named "Aiming" for screen readers. **Random** (accessible name "Random spot") takes New spot's place and test ID (`destroy-new-spot`).
  - **Random is chosen when you open Destroy it,** before any call. Your choice stays through Reset, Edit and a change of disaster. A new bridge starts at Random, and so does coming back after you leave.
    - *Revised 2026-12-27 (your aim was a spot on the other bridge; as S5 and today's game, a new bridge starts afresh; the user agreed):* this replaces "stays through a change of bridge".
  - **Pressing Aim** turns aiming on, as today; pressing it again changes nothing. Tapping the scene still turns it on.
  - **Pressing Random while aiming** turns aiming off: the next spot is a surprise (S5's "turn Aim off").
  - **Pressing Random while it's chosen** moves the ring to the next different spot, if the ring shows (S5's New spot). If it doesn't, nothing changes: the spot is already a surprise. It never fires.
  - **The slider** shows just above the pair while Aim is chosen. Nothing in the row moves. It never covers the bridge, its supports or the vehicle on the starter or a Wider gap remix.

- **AC-S11-03** `[Browser]` **Reset.** "Put it back" is renamed **Reset**, in the row and on the end cards. It does exactly what Put it back did.
  - In the row it's greyed out (`aria-disabled="true"`, still focusable) while there's nothing to reset: before the first call, and after Reset or Edit. It takes no press then.
  - From a call until Reset, it can be pressed.

- **AC-S11-04** `[Browser]` **The look matches the top toolbar** (AC-M23-78's light look), for the bottom row and the top strip:
  - A pale bar, no dark outline or lip on the buttons, the toolbar's text size and weight, thin lines between groups.
  - **A dark block** marks the chosen strength and Aim or Random.
  - **Traffic** reads "Traffic" with a switch, like Mirror (`aria-pressed` as today). Greyed once a call is made, as today.
  - **The big button is the only solid purple button.**
  - **The top strip:** Back, Save a copy and Menu as pale buttons. The bridge's name gets a ▾, because it opens the list of bridges.
  - Words are at least 11.5 px with contrast of at least 4.5:1, greyed ones aside. What shows a state is at least 3:1. It works in forced colours.

- **AC-S11-05** `[Browser]` **It fits, on iPad and laptop.** At 1024 × 768 and 1180 × 820 (touch, DPR 2), and 1280 × 720, 1280 × 800 and 1366 × 768, with S1's wide test font, for both disasters, with Aim off and on:
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* Help is in the Tab order, just before Menu.
  - the row and the strip are one line each, nothing clipped, every target at least 44 × 44 px;
  - both keep today's height, so the bridge is framed as before;
  - Tab and Shift+Tab follow the new visible order (the slider after Random).

- **AC-S11-06** `[Build]` **Size.** The build reports the bytes added. No share is set yet. The file stays within the overall limit (AC-M14-27). `main` has 1,520 bytes spare, so it may wait for the limit raise.

- **AC-S11-07** `[Manual]` **Your play-test:** can you tell what's chosen at a glance, and does the row read well?

## Changes to approved criteria and tests

Each has a dated "Revised" note. IDs don't change.

| Criterion | What changes |
|---|---|
| AC-S4-05 | The row's order; "Put it back" is "Reset" |
| AC-S4-07 | The cards' "Put it back" button reads "Reset" |
| AC-S4-09, AC-S5-12 | The keyboard order |
| AC-S5-04 | "New spot" is "Random pressed again"; the rules are unchanged |
| AC-S5-08 | The row's order; the pair replaces "Aim, then the slider or New spot" |
| AC-S5-09 | Aim no longer toggles off; Random is always shown with the monster; the slider sits above the row |
| AC-S9-08 | Rock fall uses this row (the down arrow moves here from S9) |

**Tests expected to change:** `s04/shake.spec.ts` (order and words), `s04/cards.spec.ts` (words), `s05/room.spec.ts` and `s05/access.spec.ts` (New spot and Aim), `tests/integration/sandbox/destroy-screen.test.ts`. The test writer checks the other presses of `destroy-restore`, which may now hit a greyed button.
