# Prompt: S2 Sandbox screen, build (Codex)

Start the S2 BUILD session. Branch `codex/s2-build` from `origin/main` (`360f5c5` or later).

1. Bring in step 2 of the approved tests from `codex/s2-tests` (`317ce8f`): the revised approved tests, `tests/acceptance/s02/`, `tests/acceptance/s01/ui.ts` and the rest of part 2. Don't change them; if one looks wrong, stop and report.
2. Add S2 to `tests/milestones.json` (`in-progress`) and put it in one CI acceptance group in `.github/workflows/ci.yml` (the CI-workflow unit test requires it; the S1 group is a good home).
3. Build AC-S2-01 to 06 and 08 to `docs/acceptance/S2-sandbox-screen.md`. Main lane rules, agreed with the coordinator:
   - M23 (#127) is changing `src/game.ts`, `src/app.ts`, `src/ui/opening.ts`, `src/ui/level-select.ts`, `screens.ts` and `styles.css`. Keep your edits to those files small and in one place; don't reformat or move code. Put the Sandbox screen in `src/ui/sandbox/`.
   - Leave the result panel, Explain and Replay alone ("Help me fix it" will change them).
   - At most 3,000 bytes over your merge base, and 470,000 overall: run `sh tests/acceptance/s02/compare-size.sh` and report both SHAs and sizes. If you go over, trim the sandbox's own code (`src/sandbox`, `src/ui/sandbox`) to fit, without changing behaviour; a fuller size clean-up comes in its own chat after S2 merges.
4. Leave `tests/acceptance/s01/ui-campaign.spec.ts` alone: Claude adds its change (open "Remix a level" in `create()`).
5. Run lint, types, trace, unit and integration, and in CI mode S2, S1, M20, M22 and M2 (`CI=true npm run -s test:acceptance -- --only S2,S1,M20,M22,M2`), plus the main-lane milestones whose tests step 2 revises. Report anything failing with its assertion.

Push `codex/s2-build` for Claude's review. No PR. Give the full base and pushed SHAs.
