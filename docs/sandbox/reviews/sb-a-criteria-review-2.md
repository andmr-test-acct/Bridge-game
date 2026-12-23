# Review 2 (recheck): S1 slice (a) criteria

**Rechecked:** `codex/sb-a-criteria` at `df855bb3f46ca7a9680e01df464ca1da657b8459` (criteria last changed at `e345734`), against review 1 (`175799e`).  
**Reviewer:** a Claude session, 2026-12-23. **Verdict: no must-fix or should-fix items left. Ready for the owner's approval**, with questions 1 to 4.

| Review 1 item | Result |
|---|---|
| MF1 index entries | **Fixed.** The index lists every save key, with short `unreadable` or `newer` entries (option (a)). "Stale" is defined, a newer game's entry is never stale, and a consistent load makes zero writes (AC-S1-06) |
| MF2 blocked repair | **Fixed.** Listing and opening work from the key scan, and the repair is retried on the next write. An explicit delete is never blocked by the caps. The newer-index read-only rule takes precedence. There's a test at the 500,000 limit (AC-S1-05, 07) |
| MF3 size baseline | **Fixed.** The baseline is the merge base with `origin/main`, refreshed when it changes, built the same way and recorded side by side. The reference figure is tied to `c77f15d` (AC-S1-08) |
| SF1 rename | **Fixed** (AC-S1-06) |
| SF2 editor tolerances | **Fixed.** `EPS = 1e-9` for length and build area, and anchors (bought piers included, as in `Editor.anchors()` via `anchorsWithPiers`) accepted outside the area (AC-S1-04 step 5) |
| SF3 vehicle default | **Fixed.** The same expression as `game.ts` `defaultChoice`, checked on every bundled level (AC-S1-03) |
| SF4 no writes on a clean load | **Fixed** (AC-S1-06, 07) |
| SF5 STATUS SHA | **Fixed** |
| Q4 duplicate names | Added as question 4 and drafted as "yes" (AC-S1-01) |

No new problems found. For the tests session, as noted in review 1 Q5: one test per check, each titled with its criterion ID.
