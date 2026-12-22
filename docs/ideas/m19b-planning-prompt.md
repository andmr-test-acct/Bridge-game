# M19b planning chat prompt (First steps)

Written 2026-12-21, after the user agreed the direction in `docs/ideas/2026-12-review-direction.md`. Start a fresh chat on Opus (criteria) and paste the block below.

**When:** after M19a's criteria are approved. The guided Level 1 teaches M19a's controls (Erase, Grid 0.5 m, Lay road), so its steps depend on those decisions. M19b's failing tests wait until M19a has merged to `main`. Check that no other planning chat is using the branch first.

```text
You are the planning chat (branch claude/gallant-goldberg-0pilmn). Task: write the acceptance criteria for M19b, "First steps" (provisional number). Planning only: never change src/. Don't write tests yet: M19b's failing tests wait until M19a has merged to main.

The goal: an adult who has never played can start Level 1 without help, fail, understand what to try next, retry and win. Engineering depth stays available for players who want it.

Read first, narrowly:
- docs/PLANNING-SESSION.md: "Start here" and "Build order (current)".
- docs/ideas/2026-12-review-direction.md: the M19b outline and the traceability table.
- docs/acceptance/M19-usability.md: M19a's approved decisions (Erase, grid, Lay road). M19b teaches these controls; don't contradict them.
- docs/ideas/2026-12-independent-review.md: only U1 (getting started), U3 (hints and failure recovery) and U5 (Force Analysis).
- Criteria M19b may revise: AC-M9's mechanism card (docs/acceptance/M09-explanations.md); AC-M13-19 and AC-M13-20 (M13-usability.md); the hint tiers in M08-hints-solution.md; the level hint texts approved in M11-levels.md and M16-pier-placement.md; AC-M12-15 and AC-M12-18 (M12-touch.md, touch inspection); AC-M13-16 (colour modes) and AC-M4-21 (the legend).
- Code, to check claims only: src/levels/*.json (hints), src/learning/diagnosis/rules/mechanism.ts, src/scoring/banner.ts, src/ui/hint-panel.ts, src/ui/analysis-panel.ts, src/ui/analysis-view.ts, src/game.ts.

Scope (agreed with the user 2026-12-21):
1. A guided Level 1 (recommended over a separate tutorial level; confirm with the user). Step-by-step prompts on First crossing itself: place a road (with Lay road if M19a kept it), test, watch it fail, add wood, retest, win. It reuses the level, test, hint and failure machinery. Stars are earned normally. Shown once, with "Show me again". Laptop and iPad wording (today's "Click a bank" is mouse wording). Other levels unchanged.
2. Plain-English hints for the ten main levels. Lead with what to do in everyday words. Move engineering terms and numbers to an optional "Why?" layer (progressive hints and Explain already exist). Introduce a term when it first matters, then use it consistently ("squeezed", "pulled"). Today's terms to rework include "top chord", "strut", "buckles", "truss", "deck", "stays", "hangers" and "32 kN". Early hints must not give the full answer.
3. A diagnosis card for a plain road with nothing holding it up. Today it gets "add a diagonal across each square", but there are no squares. The new card says to connect each end of a road piece to a point above it with two wood pieces. Precedent: AC-M13-20. Other geometries keep their accurate diagnosis.
4. Force Analysis discovery. On opening, say how to inspect ("Hover over a piece" / "Tap a piece"); it disappears once done. On iPad a tap inspects in Force Analysis without switching to Select first, and Erase never deletes while inspecting. A plain legend ("Blue: being pulled · Red: being squeezed · Grey: loose"; today "Tension, Compression, Slack"), with the terms in the "Why?" detail. One line explaining the two colour modes. The Stone legend is already plain and is the model.
5. *Added 2026-12-22 (the user's observation; reproduced in the planning chat):* **a new hint shows even when the left rail is collapsed.** Today, with the left rail collapsed (`left-rail-toggle`), pressing Hint reveals the next hint ("Hint (2 left)" becomes "Hint (1 left)"), but the rail stays collapsed, so you don't see it. Hiding the hints with `hint-toggle` alone is fine: Hint expands the panel again (AC-M8-01, AC-M14-35). Fix: revealing a hint opens the rail and scrolls the new hint into view, as "Show hints" already does for all four (AC-M14-35; `src/ui/hint-panel.ts:62` opens the rail, `Game.revealHint` in `src/game.ts:690` only clears `hintsCollapsed`). Check hints 3 and 4, which ask first (`hint-confirm-ok`). Likely revises AC-M14-35's "With fewer than four revealed" line.
Out of scope: world-pack hints (they're revised when M18 resumes), a separate tutorial level, pre-built roads, "show the most stressed piece", save resilience, sound or animation.

Put these to the user as numbered options, each with a recommendation:
a. Guided Level 1, or a separate Learn to play level (confirm the agreed recommendation).
b. How "shown once" is remembered. A flag in the progress save is a save change: keep it as small as possible, and say what happens when storage is unavailable.
c. How the guide behaves if you go off script (Erase, Undo, Clear, leaving the level, assisted hints), and how you skip it.
d. Whether the guide includes one Force Analysis step.
e. Whether Force Analysis opens on "% of capacity" for beginners, or keeps today's default.
f. Whether the slice should split (for example, M19b1 hints, card and Force Analysis; M19b2 guided Level 1) if it comes to more than about 8 criteria.

Rules: probe before you promise. Use npm run probe -- <level-id> with --design for the plain-road failure on first-crossing, and quote what it prints. Check every changed hint's claim the same way. Approved criteria and hint texts change only with the user's agreement, marked "*Revised YYYY-MM-DD (reason)*". IDs never change. Aim for slices of about 6 to 8 criteria, each tagged [Logic], [Browser] or [Manual]. Include a browser regression for the beginner's path: rejected placement, unsupported road, failure, Explain, design kept, triangles added, win and unlock. Include laptop and iPad (1024 × 768, touch) checks and a manual play-test. List the earlier tests that need updating: wf04-first-time, wf07-learn-from-failure, wf08-getting-help, wf02-analyse, the M9 card specs, the M12 touch specs, the M13 card and layout specs, and the M11 and M16 level tests that quote hint text. Set a size target against AC-M14-27. Plain English, British spelling, "you" for the player.

Output: an M19b section in docs/acceptance/M19-usability.md (its decisions at the top), plus a pass 1 questions list for the user. Draft new hint wording in a separate file for the user to review line by line. Keep chat messages short. Update docs/PLANNING-SESSION.md and push after each user decision. Stop for the user's approval before any tests.

After M19b is built: the play-test with 2 or 3 fresh adults (one on a real iPad) decides whether a separate Learn to play level or pre-built roads are needed.
```
