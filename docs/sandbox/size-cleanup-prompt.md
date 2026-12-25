> **Not used (2026-12-25):** the user chose to skip this clean-up; the size raise before M18c covers it. Kept for reference.

# Prompt: sandbox size clean-up (Codex)

Start the SANDBOX SIZE CLEAN-UP session. The user chose this as its own chat after S2 merged (docs/sandbox/decisions.md, 2026-12-25). Branch `codex/sb-size` from `origin/main` (`6946b42` or later).

Goal: make the single-file build smaller by tidying the sandbox's own code, with no change in behaviour.

Scope:
- Change only `src/sandbox/` and `src/ui/sandbox/` (about 38 KB of source today). Using the shared helpers in `src/ui/dom.ts` (`el`, `button`) from sandbox code is fine; changing `dom.ts` or any other file is not.
- Don't change any test, criterion, test id, accessible name, visible wording, storage key or saved format. Older saves must still load.
- No build or minifier configuration changes.
- If a saving needs a change outside scope, list it with its estimated bytes and leave it.

Method:
1. Measure the base: `npm ci`, `npm run build:single`, the size of `dist-single/bridge-game.html`, with the full SHA.
2. Make one kind of change per commit (for example duplicated helpers, repeated CSS, dead code, verbose error paths). After each, rebuild and record the bytes saved.
3. Stop when savings get small (under about 100 bytes a commit) or after about 3,000 bytes saved, whichever comes first. Don't trade readability for a few bytes.

Checks (all must pass unchanged): lint, types, trace, unit and integration, and in CI mode `CI=true npm run -s test:acceptance -- --only S1,S2,M22,M21,M20,M23`.

Report: base and final full SHAs and sizes, a table of commits with bytes saved, anything left out of scope, and any check that failed with its assertion. Push `codex/sb-size` for Claude's review. No PR.
