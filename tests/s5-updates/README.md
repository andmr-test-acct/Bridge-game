# S5 revisions held for the builds

Apply from the repository root with `git apply tests/s5-updates/s3.patch` in PR A
and `git apply tests/s5-updates/s4.patch` in PR B. Commit each separately.
Check with `git apply --check` first. Refresh S4 against its merged tests if necessary.

| Base | Tests revised | Expected failures before S5 |
|---|---|---|
| main 706284f85c62141e62a39fd37e5cdcd7cf4fe68f | AC-S3-02, 05, 06, 08 | aimed plan, latest cause, diagnosis, replay fields |
| origin/claude/s3-build-a 23e522bf7ffc96253246223d0ec3fb3deb8ac51b | AC-S4-03, 04, 05, 07, 08, 09 | readiness, Extreme without traffic, dock and tab order |

The S4 quake card and Edit checks retain the quake defaults. The monster counterparts
are in s05.

## Size limits

Revised 2026-12-26 (S5: the phase 1 limit is dropped; the overall limit governs; the user agreed).
Neither base size spec checks a phase 1 total, so both patches leave the size specs
unchanged. Keep the existing S3 and S4 growth scripts. S5 allows 11,500 bytes
across PR A and PR B together, with an overall limit of 531,000 bytes.
*Revised 2026-12-26 (it was 8,500; the build measured over and the user agreed to the raise).*

## AC-S5-02 checkpoint recording

The current values in `tests/fixtures/determinism/hashes-monster.json` come from
the design probe. During PR A the S5 build replaces those values **once** with
`fingerprintAll(cases())` from the real implementation in Node. Record the date
and implementation revision in the fixture’s `note`. Keep the four cases and
the checks unchanged. Node, Chromium and WebKit must all match the same fixture.
Use `S5_WEBKIT=1` for the WebKit run of `determinism.spec.ts`.
