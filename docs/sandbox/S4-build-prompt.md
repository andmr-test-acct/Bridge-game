# Prompt: S4 Destroy it, build (Claude build chat)

Sent to the S3 build chat (session `session_017SqYsdnujin2RQjuREu2x4`) on 26 December 2026.

You're now building S4, Destroy it (phase 1, slice C), for the sandbox coordinator.

**Branch**
- After #138 (S3 PR B) merges, restart `claude/s3-build-a` from the new `main` (a force-with-lease push is fine, since it holds only merged history) and build S4 there. That's the branch you're allowed to push to.
- Until #138 merges, work locally from `origin/claude/s3-build-a` and don't push.
- No PR; I'll open it.

**Read first**
- `docs/acceptance/S4-destroy-it.md`: approved, with all 11 criteria and the dated revisions it lists.
- The tests on main:
  - `tests/acceptance/s04/`;
  - `tests/s4-updates/earlier-tests.patch` and its README: apply it in its own commit, so the S1 and S2 revisions land with the button;
  - the two stubs (`src/sandbox/starter.ts` and `src/ui/sandbox/disaster-run.ts`): replace them.
- `docs/sandbox/reviews/s4-tests-review-1.md`, and Codex's `docs/sandbox/STATUS.md` on main, for the fixtures and the tests that couldn't run yet.
- For ideas only: Codex's prototype on `origin/codex/sb-prototype` (`src/ui/sandbox/destroy.ts`, `ending.ts`, `disaster-run.ts`). The criteria win.

**Rules**
- **Size:** at most 13,000 bytes over the merge base (AC-S4-10), within the overall 531,000.
- **Ordinary runs and campaign play unchanged:**
  - `hashes.json` and `hashes-world.json` untouched;
  - guard every new path;
  - storage writes as AC-S1-21 allows.
- **The toolbar is being built by Codex** (`codex/toolbar-build`). It changes `toolbar.ts`, `layout-dom.ts`, `styles.css`, `app.ts`, `game.ts`, `builder.ts` and `hud.ts`. Keep away from them where you can. If S4 needs one, tell me which and why before you change it.
- **Leave the parts that need the toolbar slice for last:** "Shake it!" in Edit, and AC-S4-05's stripes. S4 merges only after the toolbar slice merges.
- **Main-lane parts:**
  - reuse `celebration.ts` (a `'paper'` kind), `failureLine`, `drawFixMarks` and `getFixMarks`, and Force Analysis's "Disaster moment" tag, on the main lane's terms;
  - add to their modules only as small, named exports;
  - list every shared file you touch.
- **The replay:** S4's long sessions must handle `EventHistory` dropping its oldest frames (the 1,200-frame cap). The replay player finds frames by their place in the list.
- **Approved tests:** if one looks wrong, stop and ask me. The user decides, and only in your chat, as before.
- Run long suites as tracked background tasks.

**Report**
Report to me in slices as you go, about 25 lines each: the SHA, the size, and the S4 logic and browser counts with their failures. Finish with the full check list from the S3 build (lint, typecheck, trace, `npm test`, S1 to S4, determinism, calibrate-check, lessons, M14, M18 and M23).
