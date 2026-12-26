# S5 revisions held for the builds

Apply from the repository root with `git apply tests/s5-updates/s3.patch` in PR A
and `git apply tests/s5-updates/s4.patch` in PR B. Commit each separately.
Check with `git apply --check` first. Refresh S4 against its merged tests if necessary.

| Base | Tests revised | Expected failures before S5 |
|---|---|---|
| main 706284f85c62141e62a39fd37e5cdcd7cf4fe68f | AC-S3-02, 05, 06, 08, 10 | aimed plan, latest cause, diagnosis, replay fields |
| origin/claude/s3-build-a 23e522bf7ffc96253246223d0ec3fb3deb8ac51b | AC-S4-03, 04, 05, 07, 08, 09, 10 | readiness, Extreme without traffic, dock and tab order |

The S4 quake card and Edit checks retain the quake defaults. The monster counterparts
are in s05. The two size specs accept PHASE_ONE_OTHER_BYTES when the cumulative
S3–S7 accounting is available. Use the sum of those slices' merge-base deltas,
excluding S5 and unrelated work (baseline 459,356). The cap is 28,600.
Retain S4's own size script as built on its branch.
