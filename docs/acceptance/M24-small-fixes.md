# M24: four small fixes

**Status:** approved 2026-12-28 (the user: a to all four decisions); built and merged the same day (PR #170); the play-test (AC-M24-10) is still owed. Backlog cards B-018, B-017, B-021 and B-076, built and merged together.

## Decisions (the user, 2026-12-28: a to all four)
1. **The new words (B-018).** *Recommended: a.*
   - a. "Some cables go slack, so it can't hold its shape. A cable can only pull: add pieces that can push."
   - b. "Some cables go slack, so it can't hold its shape. Triangles of wood or steel stop that." (A level may not have wood.)
   - c. "Some cables go slack, so it can't hold its shape."
2. **What Continue goes back to (B-076).** *Recommended: a.* a: a level or a Sandbox bridge, whichever you changed last. b: levels only.
3. **After you pass that level (B-076).** *Recommended: a.* a: Continue moves on to the next level you haven't passed, as today. b: it takes you back to the bridge you passed with.
4. **Where Help says how to move around (B-021).** *Recommended: a.* a: last in "How to build", the tab Help opens on. b: in the "Buttons" tab.

## B-018: no "ringed joints" when none is ringed
*Probed 2026-12-28:* on screen, on Cable stays with `tests/fixtures/designs/cable-loop-cycle.json`, the strip reads "The 0 ringed joints are free to swing." It happens two ways, both with slack cables: the cables never settle, or the bridge can move only with the vehicle in some places (seen on a cable bridge with one road piece removed).

- **AC-M24-01** `[Logic]` + `[Browser]` (revises AC-M23-70). When the bridge can't be measured and **no joint is named**, the title stays "This bridge can move, so nothing can be measured yet" and the text is decision 1's. No ring, no "ringed", no number. With one or more joints named, today's words and rings.
- **AC-M24-02** `[Browser]` (revises AC-M13-25). The compare view, in the same case, says "This bridge isn't stable, so no vehicle or forces are shown." and then the same sentence. `getAnalysis().message` reports it.
- Only words change. No result, ring or physics figure moves.

*Probed 2026-12-28:* with words as long as decision 1a's, the strip is as tall as today at 1366 × 768, 1280 × 720 (both 160 px) and 1024 × 768 (192 px), browser tests' font.

## B-017: the win panel clears River crossing's pier
*Probed 2026-12-28* (1024 × 768, browser tests' font): when the panel says how far you are from the engineer's cost, it is 158 px high and covers **19 px** of the bought pier, with 0 or 4 hints used. The card said 4 px, and only with hints: that was before later changes. With the badge line it is 110 px and clear. Both laptop sizes are clear. Cause: the buttons take three rows.

- **AC-M24-03** `[Browser]` (extends AC-M20-34, AC-M17-37). After any pass of River crossing without help, at the three sizes, the panel covers no more than 1 px of a bought pier: with the badge, the engineer's-cost line or a star target, and with 0 or 4 hints. The words, the buttons and their order stay; buttons stay at least 44 × 44 px; nothing scrolls; the panel is at most 680 px wide.
- The M17 test that skips hints on this level gets them back. Panels "with help" are still not promised.

## B-021: Help says how to move around
*Checked in `src/ui/input.ts`:* the wheel zooms; a right or middle drag, or Space and drag, moves. Touch: two fingers. View has Fit view.

- **AC-M24-04** `[Logic]` + `[Browser]` (revises AC-M23-35). "How to build" ends, just before "Still to come", with **Moving around**, with a small picture, there from the first level. The words follow the pointer in use:
  - Mouse: "Scroll to zoom. Drag with the right button to move. View, then Fit view, shows it all again."
  - Touch: "Pinch with two fingers to zoom, and drag them to move. View, then Fit view, shows it all again."

## B-076: Continue goes back to your last bridge
Today Continue opens the first level without a star.

- **AC-M24-05** `[Logic]`. The **last bridge** is the last level or Sandbox bridge (free build or a saved one) whose pieces or piers you changed. Opening, testing, demos and Destroy it don't count. Passing a level forgets it, until you change a bridge again. It's kept under a new key of its own; the save's format doesn't change.
  - *Revised 2026-12-28 (from the build; the user was told and said to merge):* two keys, not one. A saved Sandbox bridge is recorded with the Sandbox's own data, because AC-M22-03 lets editing one write nothing else. The later change wins. What you see is the same.
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* a free build is remembered with its site (AC-S14-10).
- **AC-M24-06** `[Logic]` + `[Browser]` (revises AC-M20-01, 02, 03). Continue opens the last bridge, as it was saved. With none, or if it can't be opened, the opening screen is as today. With one, Continue shows and is the main button in every state, also for a player who has only used the Sandbox, or has passed every level (the message stays). *Revised 2026-12-29 (M26 adds Discover before Sandbox; the user agreed)*
- **AC-M24-07** `[Browser]` (revises AC-M20-02, 05). Under "Continue": the level as today, "Sandbox · Free build", or "Sandbox · " and the saved bridge's name. At most two lines, a longer name ends with "…", and AC-M20-05's fit holds at all six sizes.
  - *Revised 2026-12-29 (S14: the first site is renamed Ravine; the user asked)*: "Sandbox · Free build" now reads "Sandbox · " and the site's name (AC-S14-10).
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* on a site other than Sandbox the words are "Sandbox · " and the site's name (AC-S14-10).
- **AC-M24-08** `[Browser]` (revises AC-M20-10). On the level selection, the mark is on Continue's level. When Continue is a Sandbox bridge, it's on the first level without a star, as today.

## All four
- **AC-M24-09** `[Logic]`. The single file grows by at most **2,500 bytes** (an estimate) and stays within 580,000. *Built: 562,577, up 2,472 on `main` at cdf1edd (560,105). Revised 2026-12-28 (S13 merged; the user agreed): the starting figure moved from 559,208.*
  - *Revised 2026-12-29 (S14 build; the user agreed):* M24 has merged, so only the overall limit is checked.
- **AC-M24-10** `[Manual]`. You play it, on a laptop and on the iPad.
