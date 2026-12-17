# Same physics: two approved tests that moved in the last digits (2026-12-17, PR #51)

CI's ready run on PR #51 (head cad9c66) passed everything except two approved "nothing else changes" acceptance tests in the `acceptance-m10-m12` job. Both compare runs **exactly** against values recorded on an older build, so the last-digit changes from `src/core/trig.ts` fail them. No outcome, failure, frame count, cost or diagnosis moved on any level they compare. I haven't changed either test: they wait for your decision.

## AC-M13-23 (`tests/acceptance/m13/play-on.test.ts`; stored values `tests/fixtures/m13/m11-results.json`, recorded on the M11 build)
First crossing's reference: the same outcome, reason, duration, failure and breaks. Only the peak utilisations and the deflection move, in the 10th to 13th significant digit, for example:

| Value | Recorded (M11) | Now |
|---|---|---|
| maxDeflection | 0.0020717821861251018 | 0.0020717821861246694 |
| peak utilisation M14 | 0.35638901337797435 | 0.3563890133776143 |
| peak utilisation M1 | 0.07251861926590071 | 0.07251861926886131 |
| peak utilisation M2 | 0.1636717269581922 | 0.16367172696041266 |

## AC-M14-28 (`tests/acceptance/m14/nothing-else-changes.test.ts`; stored hashes `tests/fixtures/m14d/m13-baseline.json`, recorded on the M13 build 2eccf52)
The test compares seven levels (it already leaves out soft ground, river crossing and heavy river, redesigned on purpose). It stores hashes, so any last-digit change fails it. Old (`main` 374c655) against new, on those seven levels' reference and wrong attempt:

| Run | Numbers that differ | Static worst case (utilisation) | Max deflection (m) |
|---|---|---|---|
| first-crossing reference | 63 | 0.3555404822491495 → 0.35554048224914914 | 0.0020717821861251018 → 0.0020717821861246694 |
| wider-gap reference | 96 | 0.7012326444484734 → 0.7012326444484698 | 0.006965089986692682 → 0.006965089986692219 |
| cable-stays reference | 139 | 0.8920994368854812 → 0.8920994368854895 | 0.01272329939924378 → 0.012723299399245928 |
| cable-stays wrong | 38 | unchanged | 0.4837848017744182 → 0.48378480187225115 (after the collapse) |
| marsh reference | 142 | 0.857505909043591 → 0.8575059090435935 | 0.007457260728842166 → 0.007457260728842338 |
| marsh wrong | 2 | unchanged | unchanged (anchor force 38.77512012489202 → 38.77512012489201) |
| the-canyon reference | 241 | 0.8912520566939488 → 0.8912520566939451 | 0.011736166007007567 → 0.011736166006990846 |
| the-canyon wrong | 199 | 2.929877444326588 → 2.9298774443266256 | 0.030827647854016853 → 0.03082764785401526 |
| last-crossing reference | 291 | 0.8965127608055841 → 0.8965127608055943 | 0.020155243519873956 → 0.02015524351986161 |
| last-crossing wrong | 250 | 2.3253490324590977 → 2.3253490324591786 | 0.6533581384891979 → 0.6533581384851813 |
| first-crossing, wider-gap, stronger-stuff wrong; stronger-stuff reference | 0 | unchanged | unchanged |

The largest relative changes are in sideways anchor reactions that are really zero (for example −1.07e-14 → −1.60e-14 kN, rounding noise). Apart from those, and the cable-stays wrong attempt after its collapse (2.3e-7), every change is below about 1e-9 relative. Outcomes, reasons, frame counts, first failures (member, mode, time), costs, vehicle end states, diagnoses and validation are unchanged on all seven levels. The fixtures' validation reports are unchanged.

## Options
1. **Re-record the stored values from this build (recommended).** Rewrite the two entries in `m11-results.json` and the whole `m13-baseline.json` (with `tests/support/m13-baseline.ts --write`, as it was made), each with a dated note. The tests stay exact, and from now on they guard against any change from the same-physics build. Mark both criteria "*Revised 2026-12-17 (same physics on every device: last-digit changes only; outcomes, costs and diagnoses unchanged)*".
2. **Compare numbers to a tolerance (say 1e-6 relative) and keep the old recordings.** The link to M11 and M13 stays, but the frame hashes can't be kept, so the tests get weaker.
3. **Hold the PR** and decide later.
