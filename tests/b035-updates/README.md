# B-035: Marsh's soil 30 to 28 kN

Applied to the branch 2027-01-01; the build doesn't need to apply it.

| File | Criterion | Change |
|---|---|---|
| `tests/acceptance/m14/structure-build.test.ts` | AC-M14-05 | Marsh's tags read "28 kN" |
| `tests/acceptance/m23/s1-build.test.ts` | AC-M23-08 | Marsh's support card says 28 kN |
| `tests/fixtures/m19/hint-wording.json` | AC-M19-10 | "28 kN"; the all-steel figure is 209% (probed 2027-01-01), was 195% |
| `tests/acceptance/m31/support-peaks.test.ts` | AC-M31-02 | Marsh's hardest support is 92%, was 86% |
| `tests/acceptance/m32/lines.test.ts` | AC-M32-04 | Marsh's support line is 92%, was 86% |

Not changed here: stored records of Marsh at 30 kN (level digests, results, fingerprints) and AC-M17-34's safety margin.
