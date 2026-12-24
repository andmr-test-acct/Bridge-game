# Review 2: S1 play-test fix criteria (recheck)

**Reviewed:** `codex/sb-fix-criteria` at `bf16ab628ba1e4aefb45d9d6dd76f5b7d22ef614`. **Reviewer:** a Claude session, 2026-12-24. **Verdict:** no must-fix items. The user's six answers are all reflected.

- AC-S1-24: "Remix N", first number no readable save uses, level shown separately.
- AC-S1-25/27: IDs off screen but in the accessible name; same-level duplicate refused (error wins over warning), different-level duplicate warned; old duplicates stay usable; keeping a save's own name is allowed.
- AC-S1-28 order, AC-S1-29 2,000 bytes, AC-S1-30 "Make a remix" above "Your remixes": as agreed.
- The store change is right: the rule is checked in `create()` and `rename()` against a fresh scan, and kept out of parsing, opening, edits and deletion.
- Test impact is listed in full (four browser and ten logic tests, all fixture renames or seeding old twins directly); every assertion they protect is kept.

**Should fix (at the tests step):** also check M22's and the integration tests that call `createSave`/`store.create` (`tests/acceptance/m22/`, `tests/integration/sandbox-save.test.ts`, `tests/unit/sandbox/store.test.ts`). I found none creating two same-level saves with one name, but confirm when running them.
