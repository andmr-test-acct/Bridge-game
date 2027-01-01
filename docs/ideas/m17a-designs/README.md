# M17a: the two safe bridges, and the mock-up's code

Saved 2026-12-24 from the planning chat, for `docs/acceptance/M17a-engineers-badge.md`.

## The bridges (AC-M17-34)
First crossing's engineer's cost ($1,666) and Marsh's ($5,292) come from these, found by short searches (`start: template`, 300 steps; seed 7 for First crossing).

*Revised 2027-01-02 (B-035; the user agreed):* Marsh's soil now holds 28 kN, so the $5,082 bridge is no longer safe. Its replacement is the cheapest from seeds 1 to 30 (seed 15). A safe $5,152 variant of the old bridge (one change) is known and was accepted. The probe output for Marsh below is the new bridge's. The other 11 figures are the stored `calibration` designs. Run on `main` at 263f280.

`npm run probe -- first-crossing --design docs/ideas/m17a-designs/first-crossing.json --margin`
```
Level first-crossing, design: docs/ideas/m17a-designs/first-crossing.json
Cost $1,666 of budget $2,750 (61%)
Static worst case: stable
  governs: member M14 at 52%, vehicle at s = 0.38
  M14    wood   compression   -32.29 kN  52%
  M15    wood   compression   -25.82 kN  42%
  M13    wood   compression   -25.09 kN  41%
  M11    wood   tension        17.92 kN  30%
  M6     wood   tension         17.4 kN  29%
Simulation (vehicles as the level): win (reached_goal) after 4.18 s; max deflection 0 m
  no member or anchor failed
  vehicles: car finished

Margin: passes, robust

(0.22 s)
```

`npm run probe -- marsh --design docs/ideas/m17a-designs/marsh.json --margin`
```
Level marsh, design: docs/ideas/m17a-designs/marsh.json
Cost $5,292 of budget $7,850 (67%)
Static worst case: stable
  governs: anchor A1 at 88%, vehicle at s = 0.21
  M14    wood   tension        27.04 kN  45%
  M5     road   tension        49.41 kN  41%
  M4     road   tension        46.72 kN  39%
  M13    wood   compression   -27.79 kN  37%
  M2     road   compression   -20.86 kN  35%
Simulation (vehicles as the level): win (reached_goal) after 7.35 s; max deflection 0.01 m
  no member or anchor failed
  vehicles: truck finished

Margin: passes, robust

(1.32 s)
```

## `mockup.patch`
The throwaway version behind the pictures and the 2,913 bytes. Apply it to `main` at 263f280 with `git apply`. It's a starting point, not finished code:
- The costs are a table in `src/scoring/engineer.ts`, with First crossing and Marsh at their **old** stored figures. The criteria want an `engineerCost` field in each level's JSON.
- There are no `level-badge` test ID and no "Engineer's badge" in a card's spoken name yet (AC-M17-38).
- It has no tests. The sizes and places were measured with a script, at 1366 × 768, 1280 × 720 and 1024 × 768.
