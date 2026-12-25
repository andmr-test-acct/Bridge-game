# M15: Lesson check, Acceptance Criteria

**Status:** **Done**, signed off on 2026-12-16 after your play-test (approved 2026-12-16; decisions below; built on `claude/sharp-meitner-19xjn8`). Light route (agreed 2026-12-16): one chat probes, writes these criteria and their tests, builds, and hands over for your play-test, which is the sign-off.
**Goal:** every level's lesson changes the best answer. A lesson you can ignore at no cost isn't a lesson. A report shows where that holds, designs that people find become starting points for the optimiser, and Soft ground is redesigned so that its soil changes the answer.
**Builds on:** M10 (optimiser, calibration, `calibrate-check`), M11 (restricted runs stored in `calibration.restricted`, AC-M11-06 to 09, 12 to 14), M9 (cards), M6 (saved designs load, AC-M6-15).

**Out of scope:** River crossing and Heavy river (the pier placement milestone redesigns them; this one only reports them). Levels 9 and 10 stay as they are, and nothing here shows their designs. Cable stays and Marsh are reported, not changed (decisions 6 and 7). Feel, sound and family features.

**Decisions (2026-12-16):**
1. **The ID is M15.**
2. **Thresholds.** Ignoring a lesson costs at least **10%** more, or leaves no design at all. Where a level offers a choice (the pier), the two options are within **15%** of each other.
3. **Known designs live in a fixtures folder**, `tests/fixtures/known-designs/<level-id>.json`, not in the level file. No change to the level format, and they don't ship inside the game.
4. **Soft ground spreads the load** (idea A). The soil drops from 40 to 32 kN, and two soil pins go 2 m down the bank faces, A3 (0, −2) and A4 (8, −2), First crossing's layout. A1, A2 and the old reference's IDs stay.
5. **Fix the road gap bug in this milestone** (AC-M15-07).
6. **Cable stays:** your $5,604 wood truss is stored as a known design, but level 6 is **not** recalibrated. The report shows it failing until it's redesigned (the backlog's cable-essential level).
7. **Marsh** is reported as a narrow fail, with a backlog row. It isn't changed here.

**How "best" is worked out.** For each run (the level itself, or one restricted run of AC-M11-14), the best known cost is the lowest of:
- the stored result (`calibration.bestCost`, or `calibration.restricted[run].bestCost`);
- each known design that keeps to that run's restriction and passes the margin (AC-M10-07) on that run's version of the level (the rock version for `rock-anchors`);
- with `--run`, a fresh run with the stored seed and steps.

A "matters" check passes when ignoring the lesson costs at least 10% more: for a tool (steel, cables) the run without it; for soil, the level itself against the `rock-anchors` run. "No design" on the ignoring side passes; "no design" on the other side fails. A "choice" check passes when both exist and the dearer is at most 15% above the cheaper.

## Criteria

- **AC-M15-01** `[Logic]` (decision 3). **Known designs are stored and re-checked.**
  - `tests/fixtures/known-designs/<level-id>.json` holds `{ "designs": [{ "name", "by", "found", "cost", "design" }] }`, with `found` as `YYYY-MM-DD` and `design` a design file (schema 1).
  - On every push, each known design loads on its level, passes the margin on the level itself or on at least one of its restricted runs' versions, and costs exactly its stored `cost`.
  - Cable stays has the play-test wood truss. *Probed 2026-12-16:* $5,604, worst member M48 at 91%, robust.
  - Soft ground has the new reference ($2,245) and the old two-anchor wood truss ($1,821), which passes only on the rock version.
- **AC-M15-02** `[Logic]` (§12). **Calibration and restricted runs start from known designs.**
  - `optimiseLevel` takes `known: Design[]`. Each one that fits the run (allowed materials, the pier rule) is tried as a start alongside the usual starts. With none, the optimiser behaves exactly as before.
  - `optimize-level -- <id> --write` (with or without `--restricted`) passes the level's known designs, and stores `fromKnown: true` on `calibration` and on each restricted result it writes, when the level has known designs.
  - `calibrate-check` passes the known designs only to a result stored with `fromKnown: true`, so results stored before M15 re-run exactly as before.
  - The level schema accepts an optional boolean `fromKnown`. The exact errors are `calibration.fromKnown: must be true or false` and `calibration.restricted.<run>.fromKnown: must be true or false`.
  - *Probed 2026-12-16:* Cable stays' `no-cable` run, started from the wood truss, finds $5,063 in 1,000 steps.
- **AC-M15-03** `[Logic]` (decision 2). **The verdicts follow the thresholds.**
  - `lessonVerdict` gives `passes` or `fails`, with the difference in whole per cent.
  - Matters: ignoring at 1.10× the other passes; at 1.09× it fails; no design when ignoring passes; no design on the other side fails.
  - Choice: 1.15× apart passes, 1.16× fails, and a missing side fails.
  - *Revised 2026-12-16 (M16 pier placement): the pier-choice check compares the runs named in AC-M16-04 (no pier against one pier; 0, 1 and 2 piers); the 15% and 10% thresholds are unchanged.*
- **AC-M15-04** `[Logic]`. **`npm run lessons [-- <level-id>] [--run]` prints the lesson table.**
  - It prints one header row, then one row per check: level number and name, the lesson, the best cost with and without (`no design` when none), the difference, and the verdict. Levels 1 and 2 have one row saying `no lesson to check`.
  - It never prints a design. It exits 0 whatever the verdicts, and 2 for an unknown level or option.
  - Known designs count. *Probed 2026-12-16:* Cable stays' "without cables" is $5,604 (the known truss), not the stored $6,809, so it `fails`.
  - *Revised 2026-12-16 (M16 pier placement): the pier rows become AC-M16-04's rows; 'A pier, or a longer span?' compares no pier with one pier.*
- **AC-M15-05** `[Logic]` (decision 4, §7.1). **Soft ground's soil changes the answer.**
  - Soft ground has four soil anchors at 32 kN: A1 (0, 0) pin, A2 (8, 0) roller, A3 (0, −2) pin and A4 (8, −2) pin. Its terrain, road, build area and grid are unchanged.
  - The old reference's joints and members are all in the new reference, with the same IDs and positions.
  - The old two-anchor wood truss fails on the level: its static worst case is A1 at over 100%, and its test pulls A1 out. *Probed 2026-12-16:* 114%.
  - The lesson check passes: the best on soil is at least 10% above the best on rock anchors. *Probed 2026-12-16:* $2,245 against $1,821, +23%.
  - The reference passes with the margin and earns ★★★.
  - The budget and stars are calibrated from the best cost. *Probed 2026-12-16:* about $3,250, ★★ $2,800, ★★★ $2,350.
  - *Revised 2026-12-24 (M23; the user agreed): Soft ground's note is shorter (AC-M23-03). The soil, the supports and the 32 kN don't change.*
- **AC-M15-06** `[Logic]` (§8, §9). **Soft ground's words teach spreading the load.**
  - Its description, both text hints and `why` say "32 kN", and none says "40 kN".
  - Hint 2 and `why` mention the lower anchors. The `why` describes the reference: the truss, plus a braced strut from each lower anchor to the first deck joint.
  - The wrong attempt (AC-M11-13) becomes the old two-anchor wood truss, and gets `anchor-pullout`. *Probed 2026-12-16 while building:* the steel version of the new reference passes, so steel is no longer the mistake here.
  - The `anchor-pullout` card's "why" (AC-M13-19) now reads: "The ground let go of the anchor. Soft ground can only grip so hard, and each anchor carries its share of the bridge and the vehicle. More anchors share the load, and a lighter bridge leaves more grip for the vehicle."
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* the two hints no longer say "32 kN"; the description, hint 1's "Why?" and `why` do. None says "40 kN". Hint 2 says "the two lower supports", not "lower anchors" (AC-M19-10).
  - *Revised 2026-12-24 (M23; the user agreed): the description is "Soft soil: a support pulls out if it carries more than 32 kN. There are four: share the load." It still says 32 kN. The level's card names the lower supports.*
- **AC-M15-07** `[Logic]` (decision 5, §5). **A deck end that slides a little still carries the wheel.**
  - The road lookup accepts a wheel up to 1 cm beyond the ends of a road member.
  - On First crossing, the old reference turned upside down (its top joints at y = −1.5) plus a wood tie from A3 to T1 crosses with the car.
  - *Probed 2026-12-16:* before the fix, roller A2 slid 0.26 mm left and the car fell at x = 8 m, t = 3 s, with nothing broken.
- **AC-M15-08** `[Manual]`. **You play the new Soft ground** in the single-file build: the old light truss pulls out, spreading the load passes, and the hints and "Why this works" read well.

## Changes to earlier criteria (dated 2026-12-16)
Each has a dated note in its own file: AC-M5-28 and 29 (the steel checks use the old two-anchor truss), AC-M8-11 (Soft ground's hint 3 gains the left strut, M16 to M18), AC-M10-17 (32 kN, the old reference kept inside the new one; M9's `soil-heavy` and `convoy-pullout` fixtures are pinned to the old anchors and reference), AC-M11-06, 09, 13 (level 4's row) and 16, AC-M13-19 (the card's "why"), AC-M14-05 (tags, and A1 loose on frame 100), AC-M14-19 (two soil anchors on each of Soft ground's banks), AC-M14-28 and 41 (Soft ground left out of the M13 and M14c baselines; the pull-out card's hash left out). AC-M14-10 needed no change.

## Sign-off checklist
- [x] AC-M15-08: you've played the new Soft ground (signed off 2026-12-16: "seems fine").
