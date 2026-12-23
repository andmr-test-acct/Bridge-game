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

## Current build: M19b2, the guided First crossing (branch `claude/bridge-m19b2-build`, 2026-12-23)
- **Rebuilt after the play-test:** AC-M19-17 to 21 (revised) and 23, from `slice6.patch`. Criteria: `docs/acceptance/M19-usability.md`; decisions and mock-ups: `docs/ideas/m19b2-playtest-decisions.md`, `docs/design/m19b2-guide-card.md`. When merging `main` (planning branch, PR #84), the criteria file kept this branch's revisions.
- **Where:** `src/learning/guide.ts` (steps, marks, when the wood ends; DOM-free), `src/ui/guide-panel.ts` (welcome and step cards), `layout-dom.ts` (where the cards go; the scene gives up 40 px at the top), marks in the renderer, `Builder.chainEnds`, `navigate` closes Force Analysis.
- **Added 2026-12-23 (the user agreed, twice):** with Select or Erase on, `triangles` and `tops` say "Press **Build**", outline Build and show no marks, whichever material is chosen; "Press **Wood**" only with Build on. So the card never asks you to press Wood with a piece selected (that turns the piece into wood; the material buttons are unchanged). AC-M19-17 and 18 revised; tests written first.
- **Size:** 361,904 of 362,000 bytes (96 spare). Ask the user before raising the limit. `main`'s one game change (`solver.ts`) made it a little smaller when measured earlier on 2026-12-23.
- **Checked (2026-12-23, after the second play-test changes):** unit and integration 733, lint, types, trace, M19b2's tests with the size test, AC-M14-30, and all 15 end-to-end pass. The last full acceptance run passed on `fd5ae99`, before the changes since.
- **WF-05's single-file test** now dismisses the guide first, as WF-10 does (revised, the user agreed): the card moves the view, so its clicks missed.
- **Second play-test (2026-12-23, both agreed, built):** `guide-again` says "Show me the guide"; in `tops`, two unjoined neighbours further apart than wood's 2 m give "{n} and {n+1} are too far apart to join. Press **Select** and drag them closer." (first such pair; before every other `tops` text; marks show in any tool; both named marks keep their numbers). Rebuilding the triangles is deliberately not mentioned. Fixture `tests/fixtures/m19/far-tops.json`.
- **Play-tested by the user, 2026-12-23: "looks good"** (the user's part of AC-M19-22).
- **Next:** the fresh players (the rest of AC-M19-22: 2 or 3 who have never played, one on a real iPad), then sign-off. Fixes from that are a new branch from `main` and a new PR. Before marking M19 `done`, see the typecheck note above. Size room is small: 113 bytes.
