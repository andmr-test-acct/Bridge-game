# Build brief: B-035, Marsh's soil 30 to 28 kN

Approved by the user 2027-01-01. For Codex: a milestone build; follow `AGENTS.md`. Work on `codex/b035-marsh`, started from `claude/modest-pasteur-46ep1k` (not `main`: the updated tests are there). This task does include the level file. Don't open a pull request. The test updates are already applied. Known to still fail, and not yours to fix: records made at 30 kN, AC-M17-34 (Marsh) and AC-S10-04 F8; see `tests/b035-updates/README.md`. Report them.

**Change only `src/levels/marsh.json`:**
1. `capacity` of A1 and A2: 30 to 28.
2. "30 kN" to "28 kN" in `description`, the second `hints.why` line and `why`.
3. "195%" in `hints.why`: probe an all-steel bridge with no cables at 28 kN and quote what it prints.
4. Don't change the budget, stars, `engineerCost`, `reference` or `calibration` (don't run `optimize-level --write`).

**Check:**
- `npm run validate-levels -- --level marsh` passes. *Probed 2027-01-01 at 28 kN:* passed.
- `npm run lessons -- marsh --run` passes. *Probed:* $5,323 against $4,728, +13%.
- `npm run probe -- marsh --design docs/ideas/m17a-designs/marsh.json --margin` still wins ($5,082; "passes, not robust" is expected).
- Unit tests, and the tests the change touches (`docs/TESTING.md` §7). Don't edit tests; report failures.

## Follow-up (approved 2027-01-02)
In `src/levels/marsh.json`, change `"engineerCost": 5082,` to `"engineerCost": 5292,`. This replaces "don't change `engineerCost`" above. Tests are already updated: run `npm run test:acceptance -- --ids AC-M17-34,AC-S8-02,AC-M23-60`. Only AC-S10-04 F8 is still expected to fail.
