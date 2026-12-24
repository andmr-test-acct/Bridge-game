# Prompt: S1 play-test fixes, criteria (Codex)

Read AGENTS.md (Sandbox milestone), CLAUDE.md, docs/sandbox/decisions.md and STATUS.md, docs/acceptance/S1-sandbox.md, and the user's play-test feedback in docs/playtest/s1-feedback/README.md.

The user play-tested S1's remixes on 2026-12-24 and agreed four small fixes before signing S1 off. Write their criteria as **AC-S1-24 onwards** in `docs/acceptance/S1-sandbox.md`, one slice, about four to six criteria. Add dated notes (*Revised 2026-12-24 (S1 play-test; the user agreed): …*) to the approved criteria they change, mainly AC-S1-15, 17 and 18. Never change a criterion ID.

1. **Prefill the name** (feedback 2). Create opens with a name already filled in, so you can create at once. Propose the default, for example the level's name plus " remix", with a number if that name is taken, within AC-S1-01's 1 to 40 characters. Selecting or replacing it stays easy (for example, the text starts selected).
2. **Enter confirms** (feedback 3). In the name field, Enter does what the Create or Rename button does, including showing the same error for a blank or too-long name. It never submits twice.
3. **Show the level on each row** (feedback 8). Each saved remix shows its name and its level's name (for example "My arch · Stone arch"). An unreadable save still shows its reason. The ID can stay in the accessible name for tests, but needn't be shown.
4. **Order the list** (feedback 7). Most recently changed first (by `updatedAt`), with a stable tie-break. Say so on screen if it helps.

Out of scope: moving Remixes inside Sandbox, and the panel's look (a later design question, S2); the train, failure wording and Erase items (the main lane).

Keep within the store's existing data where you can (each save already has a level and `updatedAt`); say if anything needs a change in `src/sandbox/` logic. Say which criteria are `[Logic]` and `[Browser]`, and whether any approved test must change (list each by file and title). Size: propose a small allowance. Give numbered questions with a recommendation for anything the user must decide.

Push to `codex/sb-fix-criteria` for Claude's review. No PR. Give the full base and pushed SHAs.
