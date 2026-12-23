# Review 1: S1 slice (a) build

**Reviewed:** `codex/sb-a-build` at `0ab9dda922ee27c6e3766713a435b06e7c81d87c` (code at `fa97a1e`; `0ab9dda` changes only `docs/sandbox/STATUS.md`), from `main` `65d7e88`.  
**Reviewer:** a Claude session, 2026-12-23. **Verdict: no must-fix or should-fix items. Ready for the owner's approval.**

## What I checked
- **Scope.** Changes are in `src/sandbox/` (`store.ts`, `save-index.ts`, `save-format.ts`, `import-check.ts`), `tests/unit/sandbox/store.test.ts` and `docs/sandbox/STATUS.md`. No approved criteria, acceptance tests, Claude guards, shared fixtures, `tests/milestones.json` or CI files changed.
- **Re-run at `0ab9dda`, in a clean worktree:**
  - `tests/acceptance/s01/` (Vitest): **262 passed (262)**, including Claude's 6 guard tests. So the import guard passes on the real code, and the storage scenario (create, edit, rename, open, damaged save, damaged index, delete) drives the real store with no write, removal or clear outside `bridge-game.sandbox.*` and no campaign key changed.
  - Size spec (Playwright, shared build): **3 passed**. Codex measured 395,071 bytes on both revisions: zero growth, as expected, since nothing in the game imports `src/sandbox/` yet.
  - `tests/unit/sandbox/`: 7 passed. ESLint on `src/sandbox` and its tests: clean. `npm run typecheck`: passed.
- **The code, against the criteria where tests reach less easily:**
  - **One snapshot per operation** (`SaveIndex`): keys are scanned fresh each time, so a failed write never leaves stale state in memory, and the keys are the authority if a save was written but its index wasn't.
  - **Write order:** index backup, then the save, then the index. Every intermediate total is checked against 500,000 **before the first write** (AC-S1-05). The 25,000 per-save limit counts the key plus the stored JSON (AC-S1-04/05).
  - **A newer index** locks every write, removal, backup and repair (AC-S1-07). Explicit delete removes the save key first, then updates the index, and reports the two outcomes separately.
  - **A consistent load writes nothing** (`matches` compares the stored index with the rebuilt one, and only a difference causes a write).
  - **Every write re-reads the save it is about to store** (`readSave` → `checkImport`), so create, edit and rename apply the same design, vehicle and name checks as open (AC-S1-04).
  - **The hash** is FNV-1a over recursively key-sorted compact JSON encoded as UTF-8, over the allow-listed scenario copy (AC-S1-02).
  - **Imports:** `src/core` only, no browser globals, no campaign keys (also enforced by the guard).

## For information (no change needed)
- `newer()` treats any number above 1 as newer, including 1.5. That follows AC-S1-07's wording ("an index version above 1"). M21's campaign rule differs (whole numbers only), but the two stores are separate.
- `readSave` turns any thrown error into "can't be read". That's the safe outcome for stored data, but it could also hide a programming error as a damaged save. Worth bearing in mind when slice (b) adds code paths.
- Coverage thresholds and lint rules for `src/sandbox/` are part of Claude's shared change, not this slice.

## Next
After the owner approves: Claude merges the build with `tests/milestones.json` set to `S1: in-progress`, built `AC-S1-01` to `08` (so CI gates them from then on), after one full CI run. Then the trial pauses for the owner's decision: continue, adjust or stop (`AGENTS.md`).
