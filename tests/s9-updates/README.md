# S9 revisions held for the build

The S5 criterion this changes is built, so editing its test now would break `main`'s CI. S9 PR B applies it from the repository root and
commits it with its change:

```bash
git apply --3way tests/s9-updates/s5.patch
```

| File | Criterion | What changes |
|---|---|---|
| `tests/acceptance/s05/access.spec.ts` | AC-S5-12 | Revised 2026-12-27: in the chooser, Tab goes Monster, Rock fall, Cancel |

Checked 2026-12-27 with `git apply --check`, and by running the S4, S5 (patched), S6, S7, S8, S11 and S9 browser tests and the integration
tests against a throwaway version of PR B: all passed. No `s3.patch`, `s4.patch` or S11 patch is needed.

That run also showed one thing for the build: with three entries, the chooser's 340px is too narrow for "Earthquake", and AC-S5-12's fit
tests fail until it is widened.
