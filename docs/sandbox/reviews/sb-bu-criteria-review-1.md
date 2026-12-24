# Review 1: S1 slice (b) and UI criteria

**Reviewed:** `codex/sb-bu-criteria` at `1190aa453ed6283b42f81550bfa81537eb5f9398` (from `main` `bfda460`): AC-S1-09 to 13 (slice (b)), AC-S1-14 to 23 (UI), five questions, `docs/sandbox/S1-b-tests-prompt.md`.  
**Reviewer:** a Claude session, 2026-12-23. **Verdict:** a careful draft that uses M22's contracts correctly. No must-fix items. Three should-fix items and one small layout fix.

## What I checked
- AC-S1-01 to 08 are unchanged, including both dated revisions of AC-S1-08.
- Slice (b) stays browser-free in `src/sandbox/`, reads the campaign only through M22's `CampaignView`, reuses `checkImport` steps 1 to 5 and leaves the final size check to the store. It matches architecture §§5 and 11 and the backlog row.
- The UI shows `Game.sandboxMessage` (AC-S1-20), as the user agreed for M22 (Q4).
- The tests prompt carries slice (a)'s lessons: the colon in titles, the Playwright folder command, M2 on any change to `tests/milestones.json`.

## Should fix
**SF1. Split the UI into two slices** (or say why not). AC-S1-14 to 23 is 10 criteria, against the project's 6 to 8 per slice (CLAUDE.md). A natural split:
- **UI 1, the journey:** 14 (find), 15 (start and name), 16 (build and test), 17 (separate attempts), 21 (campaign untouched).
- **UI 2, managing and fitting:** 18 (rename, delete), 19 (damaged and newer), 20 (errors where they happen), 22 (screens and controls), 23 (manual play-test).
Each gets its own tests, build and play-test. If you'd rather keep one slice, put it to the user as a question.

**SF2. List the approved criteria the UI touches**, with proposed dated notes, as M21 and M22 did. At least: AC-M20-02 (the opening's buttons, Q3), AC-M20-18 and 19 (the budget in the toolbar; AC-S1-16 hides it in a named save), AC-M22-09 (the save's title, kept), AC-M22-05 (the default sandbox, unchanged under Q3 A), AC-M21-07 and AC-M6-17 (the campaign notice, kept separate). Their words change only with the user's agreement.

**SF3. Say who writes the browser campaign check in AC-S1-21.** Campaign-protection tests are Claude's (decision A). Slice (a)'s `GuardedStorage` is a logic harness. The UI needs a browser version, which records `localStorage` calls through an init script. State that Claude writes it in the UI tests phase, and that the sandbox team's tests leave it alone.

## Small fix
The file now opens with the new questions 1 to 5, immediately followed by slice (a)'s "Decisions on questions 1 to 4". Head them "Questions for slice (b) and the UI" and "Slice (a) decisions (approved)", so the two sets of numbers can't be confused.

## The five questions: Claude's view
All five recommendations are sound. One note each:
1. **Hooks (A):** agreed. `screens.ts`, `toolbar.ts` and `app.ts` are also changed by M20b and M22. The UI builds after both, and Claude reviews each hook.
2. **Size (A: 0 for (b), 12,000 for the UI):** agreed. The 430,000 limit itself needs a decision soon (M22's note: the rest of M18 may pass it on its own).
3. **Remixes on the opening (A):** agreed. It needs a dated note on AC-M20-02 (SF2).
4. **Road on world copies (A):** agreed. The campaign puzzle is unchanged.
5. **Automatic saving (A):** agreed. It matches M22.
