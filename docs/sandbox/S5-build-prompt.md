# Prompt: S5 Monster, build PR A (Claude build chat)

Sent to a new build chat on 26 December 2026.

You're the build chat for **S5, the Monster, PR A** (AC-S5-01, 02, 03, 06 and 07: the engine, strength, wording and the first determinism check) in the bridge game, repository `andmr-test-acct/Bridge-game`. You work for the sandbox coordinator (session `session_017SqYsdu1bCYNN3qLFBByCk`). Report to it with send_message. Read CLAUDE.md, then `docs/BUILD-SESSION.md`.

**Branch**
- Work on `claude/s5-build-a` only. It's the only branch you may push to unless the user gives you explicit permission in this chat.
- Once andmr-test-acct/Bridge-game#139 (the S5 tests) merges, create the branch from the new `main`. Until then, base it on `origin/codex/s5-tests` (188891e7) and don't push. Rebase onto `main` once #139 merges (it holds the same commits).
- No PR; the coordinator opens it.

**Read first**
- `docs/acceptance/S5-monster.md`: approved, with its dated revisions. PR A is AC-S5-01, 02, 03, 06 and 07. PR B (04, 05, 08 to 12) waits for S4 to merge. Don't build PR B.
- The tests: `tests/acceptance/s05/` (each test says which PR it belongs to), and `tests/s5-updates/` with its README. Apply the S3 patch in its own commit with the change it needs. The S4 patch is for PR B.
- Replace the stubs `src/physics/events/monster.ts` (and any other PR A needs) with the real code.
- `docs/sandbox/STATUS.md` (Codex's report: probe evidence, fixtures and limitations) and `docs/sandbox/reviews/s5-tests-review-1.md` on `claude/modest-babbage-mbzc29`.
- The design: `docs/design/sandbox-disasters/monster/README.md` and its `src/` (design patches and probe scripts), on `claude/modest-babbage-mbzc29`. For ideas only; the criteria win.
- S3's engine on main (`src/core/event-plan.ts`, `src/physics/events/`).

**Rules**
- **The fingerprints:** replace the values in `tests/fixtures/determinism/hashes-monster.json` **once**, from your real implementation (`fingerprintAll(cases())` in Node), with the date and revision in its `note`, as the README says. Then Chromium and WebKit must match the same values. Don't change the checks.
- **Ordinary runs and campaign play unchanged:** `hashes.json` and `hashes-world.json` untouched, every new path guarded by the presence of events.
- **Size:** the monster's 8,500 bytes covers PR A and PR B together (AC-S5-13). Record PR A's growth over its merge base. The overall limit is 531,000.
- **Keep away from the toolbar's files** (`codex/toolbar-build`: toolbar.ts, layout-dom.ts, styles.css, app.ts, game.ts, builder.ts and hud.ts) and from S4's files (on `claude/s3-build-a`). PR A shouldn't need either. If it does, tell the coordinator which file and why first.
- **Approved tests:** if one looks wrong, stop and tell the coordinator. Only the user can approve a change, and only in this chat.
- Physics is Opus work: probe before you promise (`npm run probe`). Run long suites as tracked background tasks (`npm run test:frozen`).
- Use "stretched", not "pulled".

**Report**
Report to the coordinator in slices, about 25 lines each: the SHA, the size and the S5 PR A counts with their failures. Finish with lint, typecheck, trace, `npm test`, S1, S2, S3 (with the S3 patch) and S5 PR A, determinism (Node, Chromium and, with `S5_WEBKIT=1`, WebKit), calibrate-check and lessons.
