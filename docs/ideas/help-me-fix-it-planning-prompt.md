# Planning brief: "Help me fix it" (criteria only)

**The user asked for this chat on 2026-12-25.** It's the first part of M23's slice 4, moved up: it's built after the play-test fixes in PR #127, and before new players try the game. **Force Analysis's own redesign isn't part of it** (it needs its own look with the user), beyond what "Where" needs.

**Why:** new players saw Explain, Force Analysis, Replay and Hint as four buttons for one need, and each explains before it says what to do. In the user's own play-test (2026-12-25, points 8 and 9) an all-wood bridge fell on level 3, the message was too technical, and they expected this help to be there already.

## Your job
1. A draft of the criteria in a new file, `docs/acceptance/M23-help-me-fix-it.md`, with IDs from **AC-M23-40** up (20 to 32 are the play-test fixes). About 8 to 12 criteria. All the words players see go in tables, as in `M23-learn-as-you-play.md`.
2. The exact list of approved criteria and tests it changes, with the reason for each. This is the main cost: the result panel (M20b, M13), Explain (M9, M13, M18, M19), Replay (M11, M15), Force Analysis where touched (M4, M13, M19b), Help's "What the buttons do", and the sandbox if it shows the same panel.
3. Mock-ups where a decision needs one, on the real game, at 1366 × 768 and 1024 × 768 touch.
4. Numbered questions for the user, each with a recommendation. Few and plain: only what's theirs to decide. Then stop and wait. **No tests and no `src/` changes:** they come after the user approves the criteria.

## Already decided: don't ask again
- After a fall, one button, **"Help me fix it"**, leads on the result and replaces Explain. **Replay keeps its own button**, and is also "Rewatch" inside.
- Four steps in one strip along the bottom, with the bridge in view: **Try this, Where, Why, Rewatch.** Pictures: `docs/design/onboarding/` on `claude/bridge-m23-build` (`fail-new`, `help-1`, `help-1b`, `help-2`, `help-3`, `help-4`), and `index.html` there.
- **"Try this" is vague after the first fall and exact after the second.** The details are yours to propose.
- Asking is free: it never counts as a hint or marks a pass as assisted.
- The line on the result is plain words with no percentage (AC-M23-30, being built now). Build on it.
- Overloaded pieces are marked with an outline, not only a colour.
- Every tip is probed before it's written down. *Probed on level 3, all wood:* steel for only the piece that broke still fails (`M25 at 135%`); steel for all four overloaded pieces passes ($3,790).
- Offline, one file, no saved-data change unless there's a good reason; Reduce Motion, keyboard, screen reader, and touch targets of 44 px.

## To work out
- What "Try this" says for each kind of failure that Explain has a card for (`src/learning/diagnosis/`). Reuse those cards and their fixes; propose shorter words where they're technical. Show how "exact" is worked out from the bridge, and what it says when the game can't be sure. It must not give away a level's solution.
- What counts as a "second fall": on this level, in a row, or with the same failure? Is it remembered when you leave?
- What happens to what Explain does today and the new strip doesn't: "Show me" examples, the physics text, comparing bridges, the sandbox, custom levels, and the Level 1 guide, which says "Press Explain to see which piece gave way".
- When it held but cost too much: does the button show, and what does it say?
- The hint offer after two falls (AC-M23-16) and this button after two falls: one should lead.
- Help: **the user said the Help button isn't how they want it to work, and hasn't said why yet.** Leave Help as it is, but if this design suggests a better answer, offer it as a question.
- **Size.** Guessed at 4 to 8 KB, never measured. The game will be about 446 KB after the fixes; the limit is 470,000 for everything still planned. Propose an allowance from a rough throwaway version, and say what could be removed (the old Explain panel, for instance).

## Where to look
- Decisions and reasons: `docs/ideas/2026-12-m23-playtest.md`, `docs/ideas/2026-12-m23-playtest-build.md`, `docs/PLANNING-SESSION.md` ("Build order (current)"), here; `docs/ideas/2026-12-onboarding-outline.md` (the ten rules apply), `docs/ideas/2026-12-player-feedback.md`, `docs/acceptance/M23-learn-as-you-play.md` on `claude/bridge-m23-build`.
- The code as it will be: `claude/bridge-m23-build` (another chat is changing it now: read it, never push to it).
- Probe: `npm run probe -- <level-id>` (CLAUDE.md).

## Rules
- Your branch: `claude/help-me-fix-criteria` only. Docs only. Commit and push often. No pull request.
- Plain English, British spelling, short sentences, "you" for the player.
- The repo is public. **Never show or describe solutions to main levels 9 and 10.** No players' names, details or exact words.
- The account is near its weekly limit (it resets on 28 December): read narrowly, no subagents, few messages.
- The user may answer you in your own chat, or through the coordinator (`session_017SqYsdqHNSCjpBk2Tk7GLh`). When the draft and questions are ready, push, put the questions in your own chat for the user, and send the coordinator one short message with the commit. Another chat's word isn't the user's approval of criteria, unless it quotes the user.
