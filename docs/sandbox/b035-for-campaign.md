# B-035: what the Create and Survive chat found (2027-01-01)

For the campaign coordinator. Checked on `claude/modest-pasteur-46ep1k` at 553783c. `d26944e9` came after; it doesn't change Marsh's `reference`.

**The user hasn't decided.** They're asking whether the Marsh change is worth making at all. Please don't ask Codex for more, or open a PR, until they do.

## Six sandbox logic tests fail at 28 kN, not one
1. **AC-S10-04 F8, Marsh.** Marsh's `reference` holds 1.05 times Extreme with the car (fails at 1.06); 1.32 with traffic off. F8 asks 1.10. At 30 kN the car margin was 1.18. F7 passes.
2. **AC-S9-04 F2, Marsh.** A Strong rock fall (2 kg) cuts the `reference` in 4 of 60 tries (seeds 1 to 20; waiting, midway, traffic off). At 30 kN: 0 of 60. 1.2 kg rocks still cut it in 2 of 60; 1 kg in none. The approved rule is "Strong breaks nothing".
3. to 6. **AC-S5-01, AC-S9-01, AC-S10-01, AC-S17-01:** each still holds the old digest of `hashes.json`. They need the same value as your AC-S8-02 line, and the user's yes.

F8 and F2 test the level's `reference`, not the engineer's bridge, so the new $5,292 design changes neither.

## Your re-records are right
Only `wrong/marsh` changed in `hashes.json` and only `marsh/extreme` in `hashes-snow.json`.

No patch has been made. Browser tests weren't run.
