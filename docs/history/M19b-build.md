# M19b build records (First steps)

Moved unchanged from `docs/BUILD-SESSION.md` when each slice merged. M19b1: PR #75, 2026-12-22. Nothing here is current.

## Current build: M19b1, hints, road cards and Force Analysis (branch `claude/happy-volta-igchua`, 2026-12-22)
**Built** (AC-M19-10 to 15, all on the `built` list): the approved hint and description wording with a Why? on hints 1 and 2; a new hint opens a collapsed left rail; `mechanism` variants `bare-road` and `loose-tops`; Force Analysis's prompt, mode note, plain legend and tooltip, opening on % of capacity; Erase off while it's open, with Select taking over from Erase (and from Build by touch or pen) until it closes. `tests/m19-updates/slice4/` swapped in (originals checked unchanged since the copies were made).

**Checks on `main` 271919f merged in:** 721 unit and integration tests; all acceptance milestones pass; 15 E2E workflows. After the AC-M19-13 revision, M2 to M5, M7, M9, M12, M13, M19 and the 15 E2E passed again (the other milestones were not re-run; CI runs all).

**Decisions made while building**
- The bar's prompt, mode note, scale and explanation run as one paragraph (`analysis-text`): the bar is capped at 72 px, and on separate lines they pushed the explanation out of sight.
- `builder.pointerType` now follows the last press anywhere on the page, toolbar included.
- "Why?" state is kept in `game.expanded`, so it closes on a new visit.
- A tool you pick while Force Analysis is open stays when you close it (AC-M19-13 revised, the user agreed). A test closing and reopening it hands nothing over.

**Doc changes:** the M19 criteria file (status and tests lines, AC-M19-13's dated revision, AC-M19-16's sign-off) and the M19 row in `docs/acceptance/README.md`. The AC-M14-28 copy got a type-only cast (agreed).

**Test cost note**
1. Local: about 50 minutes (full acceptance 29, re-runs after merging `main` 7 and after the revision 10, E2E 3).
2. Lost: little; AC-M7-14 (timing) failed once on the older code and passed with `main`'s fix. The type error was found late, by M2.
3. CI wall time: none yet (no PR).
4. Slowest new tests: the four-hint rail test and the Force Analysis prompt test, about 3 s each.
5. Lesson: the bar test checks width only; look at the screenshots for text clipped by a fixed height.
