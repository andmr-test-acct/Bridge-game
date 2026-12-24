# Review 1: S2 criteria (Sandbox screen)

**Reviewed:** `codex/s2-criteria` at `4f7051dd009a9f999d79c7293f6d56d2ce05d245` (base `daecc8d`): AC-S2-01 to 08, seven proposed revisions, 78 affected test titles. **Reviewer:** a Claude session, 2026-12-24. **Verdict:** one must-fix, two should-fix.

## Must fix
**MF1. Back must not depend on browser history.** The user found on 2026-12-24 that the S1 panel's Back does nothing inside the Claude app on an iPad, because it calls `history.back()`. AC-S2-05 checks Back, Escape and browser Back, but not that the on-screen Back, Cancel and Menu work when history is unavailable. Add that check to AC-S2-05 (an init script makes `history.back` and `pushState` do nothing), and to AC-S2-07's iPad play-test (inside the Claude app).

## Should fix
**SF1. A plain chooser, not picture cards.** AC-S2-03 reuses level-select picture cards, which needs AC-M20-13 revised and adds drawing work. The user asked to keep S2 flexible and cheap. Use S1's level buttons (collection, number, name) in the chooser instead, and drop the AC-M20-13 revision. Pictures can come with a later redesign.

**SF2. Say where the 38 non-sandbox test changes land.** 38 of the 78 titles are in main-lane milestones (M2, M6 to M9, M13, M18 to M22), mostly adding a Free build tap after Sandbox. They can't merge before the build without breaking `main`. State that every route change ships in the S2 build PR (as AC-M20-02's did for S1), and that the coordinator sees the list before approval.

## Otherwise
- The opening keeps Play/Continue, Choose a level and Sandbox; Remixes goes. Free build is two taps; Menu goes to the opening; existing free-build saves are untouched and AC-S1-21's no-writes rule extends to the new screen. All as decided.
- No earthquake place, no new art, no format changes. Good.
- Codex's questions: Q1 quieter actions only, Q2 a fixed line for Free build, Q3 5,000 bytes. I agree with all three (5,000 should fall if SF1 is taken).
