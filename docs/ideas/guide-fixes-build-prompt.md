# Prompt for the guide fixes build chat

Use it once M18b2 is merged. Paste everything below the line.

---

You are a build chat. Task: build the guide fixes (build order row 6a), and nothing else. They're the revised AC-M19-17, 18 and 21, and AC-M19-29. AC-M19-30 is my play-test.

**0. Branch.** Check M18b2 is merged into `main`; if it isn't, stop and tell me. Start `claude/bridge-guide-fixes-build` from the latest `origin/main` and say so first. Then:

```
git apply --check tests/m19-updates/guide-fixes.patch
```

If the patch isn't there or the check fails, stop and tell me.

**Read, narrowly:** `docs/BUILD-SESSION.md`; all of `docs/ideas/guide-fixes-criteria.md`; "Guide fixes" in `tests/m19-updates/README.md`; `src/learning/guide.ts` and `src/ui/guide-panel.ts`; where `src/game.ts` sets `this.tour.last`.

**First, mark the criteria** in `docs/acceptance/M19-usability.md` (I approved them on 2026-12-23). Add a "Guide fixes" section at the end. M19 stays done.
- AC-M19-17, 18 and 21: add "*Revised 2026-12-23 (onboarding review; the user agreed)*" with the changes from section 5 and the texts from section 4. Keep the IDs, and fix the text table so it shows only the current words.
- AC-M19-29 `[Browser]` and AC-M19-30 `[Manual]`: new, as section 5 writes them.
- The size targets that were 370,000 become 371,000: AC-M18-57 in `docs/acceptance/M18-real-bridges.md`, and AC-M18-08, AC-M19-08, 15, 21 and 28. Mark each "*Revised 2026-12-23 (the guide fixes; the user agreed)*". The patch changes their tests.

**Build:**
- `git apply --3way tests/m19-updates/guide-fixes.patch`, in the same change as the code.
- The words are final: take them from section 4 exactly. `Clear` is bold on the card, like `Esc`.
- `LastResult.fell`, set by the game from the run itself, not from a new analysis.
- Your own joint takes mark 2 only if wood reaches it from both ends of the road piece.
- Skip is hidden beside a pass.
- In `size-guide-fixes.spec.ts`, `M18B2_MEASURED` is 369,284. Measure `main` before you start, and change it if it differs.

**Size:** at most 1,000 bytes more than M18b2 (369,284 when signed off, so 370,284), and never over **371,000** (I raised it from 370,000 on 2026-12-23). A throwaway version cost about 720 bytes, so expect about 370,000. If it won't fit, stop and tell me; don't raise the target.

**Check, locally:**
- `npm test`, `npm run typecheck`, `npm run lint` and `npm run trace`.
- `npm run test:acceptance -- --only M13,M19`, through `npm run test:frozen` as a tracked background task.
- No physics changes, so no determinism or calibration runs.

If a test looks wrong, stop and say so: don't change an approved test or criterion. Don't change `tests/milestones.json`: M19 is `done`.

**Finish:** update `docs/BUILD-SESSION.md` and the status line at the top of `docs/ideas/guide-fixes-criteria.md`. Push. Give me the play-test list (section 8 of the criteria). Open a draft PR to `main` only when I ask.

**Rules:** plain English, British spelling, short sentences.
