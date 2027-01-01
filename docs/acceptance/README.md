# Acceptance Criteria

Each milestone needs your approval before its build starts.

There is one file per milestone. Each criterion traces back to a section of [REQUIREMENTS.md](../REQUIREMENTS.md). The process and the test layers are described in [TESTING.md](../TESTING.md).

| Milestone | File | Status |
|---|---|---|
| M1 Requirements | [REQUIREMENTS.md](../REQUIREMENTS.md) | Done |
| M2 Scaffold | [M02-scaffold.md](M02-scaffold.md) | **Done** (all criteria, including AC-M2-16) |
| M3 Model and builder | [M03-builder.md](M03-builder.md) | **Done** (mirror tool rework set aside for later) |
| M4 Static solver and Force Analysis | [M04-force-analysis.md](M04-force-analysis.md) | **Done** (28 criteria, including play-testing additions and the first balancing pass) |
| M5 Dynamic simulation | [M05-simulation.md](M05-simulation.md) | **Done** (27 criteria, including play-testing additions: vehicle picker, stopping at the result, vehicles that hang or fall, starting speed, solid rock, and the free body diagram's load breakdown) |
| M6 Game loop | [M06-game-loop.md](M06-game-loop.md) | **Done** (23 criteria, including AC-M6-23 from manual testing). The iPad check is deferred with M12's |
| M7 Replay | [M07-replay.md](M07-replay.md) | **Done**, signed off on 2026-11-21 (15 criteria; the replay re-ran the simulation until the replay fix, AC-M19-24 to 28: it now shows the frames the test keeps). iPad checks deferred |
| M8 Hints and the solution guide | [M08-hints-solution.md](M08-hints-solution.md) | **Done**, signed off on 2026-11-29 (24 criteria; iPad checks deferred). Approved 2026-11-21 (decisions 1 to 13 recorded; 23 criteria). Four hint tiers: hint 3 shows the first third of the span and hint 4 the whole solution. The assisted rule applies per visit, and stars earned only with help are shown semi-solid (no badge). Amended 2026-11-22 after play-testing (24 criteria): the guide is dashed and drawn on top, there's a Clear button (AC-M8-24), and Retry is removed from the result panel |
| M9 Physics explanations | [M09-explanations.md](M09-explanations.md) | **Done**, signed off on 2026-11-29 (24 criteria; iPad checks deferred). Approved 2026-11-22 (decisions recorded; 23 criteria). The card is a side panel that stays open; the compare view is a split screen; "Why this works" lives in M8's hint 4; touch targets iPad landscape only. Amended 2026-11-29 from play-testing (24 criteria): the panel stays open through Back to build, a materials line in the compare view, and selling a pier with Select and Delete (AC-M9-24) |
| M10 Level validation pipeline | [M10-validation.md](M10-validation.md) | **Done**, signed off on 2026-11-29 (21 criteria). Approved 2026-11-25 (decisions recorded; 21 criteria). Soft ground's anchors go to 40 kN in the M10 build; no nightly run (the full drift check runs on relevant pull requests and on demand) |
| M11 Levels 1–10 and balancing | [M11-levels.md](M11-levels.md) | **Done**, signed off on 2026-12-01 for levels 1 to 8 (levels 9 and 10 are played later; their manual checks stay open). Approved 2026-11-29 (decisions recorded; 20 criteria). Ten levels in §7.3's order; the starter levels move to 1, 4 and 5; `pack` and `tags` added |
| M12 Touch and tablet controls (**built after M5**) | [M12-touch.md](M12-touch.md) | **Done** (19 criteria, passing in iPad emulation). Manual checks on a real iPad deferred until one is available |
| M13 Usability fixes (first after the MVP) | [M13-usability.md](M13-usability.md) | **Done 2026-12-08** (25 criteria; slices a to e merged, PR #23 last). iPad checks owed: four in `docs/BUILD-SESSION.md` ("Manual checks still owed"). Approved 2026-11-30; AC-M13-25 added 2026-12-08. From the usability audit and the M11 play-test |
| M14 Visual polish (renumbered from M13 on 2026-11-30) | `M14-visual-polish.md`: M14a (AC-M14-01 to 08) approved 2026-12-01; M14c (17 to 24) and M14b (09 to 16) approved 2026-12-07; M14a, b and c's failing tests on `main` (PR #19); M14e (AC-M14-29 to 40) approved 2026-12-08, its failing tests on `main` (PR #27); M14d (AC-M14-25 to 28, 41, 42) approved 2026-12-09; **built:** M14a (PR #26), M14c (PR #29, floor rule revised after play-test, PR #28) M14b with AC-M14-41 (PR #31), M14e1 (PR #33) and M14e2 with AC-M14-43 (PR #35), M14d's tests (PR #36) and M14d (PR #37, fix PR #38); all 43 criteria built; signed off by the user 2026-12-17 and marked `done` 2026-12-22 (the iPad checks still owed are in `docs/BUILD-SESSION.md`) | — |
| M15 Lesson check (light route, 2026-12-16) | [M15-lessons.md](M15-lessons.md) | **Done**, signed off on 2026-12-16 after your play-test (7 automated criteria and 1 manual). Lesson report (`npm run lessons`), known designs as optimiser starts, the road gap fix, and Soft ground redesigned to spread the load. Sign-off is your play-test |
| M16 Pier placement | [M16-pier-placement.md](M16-pier-placement.md) | **Done, signed off by the user 2026-12-17:** M16a (AC-M16-01 to 08, plus AC-M16-16 from its play-test, PR #47) and M16b (AC-M16-09 to 15, with flat bed bottoms from its play-test). Piers priced by water depth, a `riverbed` field, the optimiser choosing piers, and both rivers redesigned |
| M17 Engineer's badge and challenges | M17a: [M17a-engineers-badge.md](M17a-engineers-badge.md); decision record: [M17-parked.md](M17-parked.md) | **M17a (the badge and the gap): criteria approved 2026-12-24** (AC-M17-34 to 39 and 08). **Built 2026-12-24** (AC-M17-34 to 39); **the play-test (AC-M17-08) is owed.** **M17b (the bonus challenges):** scope agreed 2026-12-24 (`docs/ideas/2026-12-m17-slim.md`); no criteria yet. Earlier scopes (the ladder of loads, Replay) are dropped. |
| M18 Bridges of the world (a second pack of nine levels) | [M18-real-bridges.md](M18-real-bridges.md) | **Criteria approved 2026-12-19; M18a1, M18a2 and M18b1 built (AC-M18-01 to 20); M18b1 signed off 2026-12-20; M18b3 (AC-M18-46 to 54) built and signed off 2026-12-22 (iPad check owed); AC-M18-45, the cable guard, built early and merged (PR #79); M18b2 (the train and the Railway truss; AC-M18-22 to 27 and 55 to 60) built and signed off 2026-12-23; AC-M18-61 covers Coming soon. M18c (Covered truss, Tied arch and Steel arch; AC-M18-28 to 32 and 62 to 64) built by Codex, merged 2026-12-28 (PR #163) and signed off; M18d1 (given towers and Cable-stayed; AC-M18-33 to 36) built by Codex, 2026-12-29; your play is owed (AC-M18-37); M18d2 (the ship channel, Cantilever and Suspension; AC-M18-38 to 43) built by Codex with fixes by a Claude build chat, merged 2026-12-29 (PR #182); your play is owed (AC-M18-44)** (AC-M18-01 to 64, in slices M18a1, M18a2, M18b1, M18b2, M18c, M18d1 and M18d2). M18e (a tenth level, "Stone towers") is backlog. *Revised 2026-12-19 (the user, after the M18a2 play-test): the Stone arch's criteria (AC-M18-10 to 15) changed; no ID moved* |
| M19 Usability after the independent review (provisional) | **Done 2026-12-23.** **M19a approved 2026-12-22** (AC-M19-01 to 09): [M19-usability.md](M19-usability.md), answers in [M19a-questions.md](M19a-questions.md); tests written and reviewed 2026-12-22; slices 1 to 3 (AC-M19-01 to 08) built 2026-12-22; **M19a signed off 2026-12-22** (AC-M19-09). **M19b approved 2026-12-22** (AC-M19-10 to 22, slices M19b1 and M19b2), answers in [M19b-questions.md](M19b-questions.md); **M19b1 (AC-M19-10 to 16) built and signed off 2026-12-22**; **M19b2 (AC-M19-17 to 23) built, play-tested, merged (PR #85) and signed off 2026-12-23**; other players' feedback is kept outside M19; **Replay fix (review R1; AC-M19-24 to 28) approved, built and signed off 2026-12-23** (PR #88); M19 stayed done; **Guide fixes** (AC-M19-17, 18 and 21 revised; AC-M19-29 and 30) approved 2026-12-23, built and signed off 2026-12-23; direction in [../ideas/2026-12-review-direction.md](../ideas/2026-12-review-direction.md) | **Agreed 2026-12-21**: M19a Editing, M19b First steps; starts after M18b3, with M18 paused |
| M20 Visual redesign (M20c, then M20a, then M20b) | [M20-visual-redesign.md](M20-visual-redesign.md) | **M20c approved 2026-12-23** (AC-M20-01 to 16; slices M20c1 and M20c2); failing tests written the same day. **M20c1 (the opening) built and signed off 2026-12-23** (iPad check still owed), merged (PR #96). **M20c2 (the level selection) built and signed off on the laptop 2026-12-23** (iPad checks owed). **M20a (the toolbar, the budget and the grid) approved 2026-12-23** (AC-M20-17 to 27, [M20a-toolbar.md](M20a-toolbar.md)); failing tests written the same day; **built 2026-12-23**, **signed off on the laptop 2026-12-23** (iPad checks owed). **M20b (the Test bar, the win panel and the hint panel) approved 2026-12-23** (AC-M20-28 to 38, [M20b-test-and-results.md](M20b-test-and-results.md)); failing tests written the same day; **built 2026-12-23**, **signed off on the laptop 2026-12-24** (iPad checks owed) |
| M21 Save resilience | [M21-save-resilience.md](M21-save-resilience.md) | **Criteria approved 2026-12-23** (AC-M21-01 to 08, one slice). **Failing tests approved 2026-12-23.** **Built 2026-12-24** (AC-M21-01 to 08), with M20b merged in; **signed off on the laptop and merged 2026-12-24** (PR #114). The iPad check is owed |
| M22 Sandbox integration | [M22-sandbox-integration.md](M22-sandbox-integration.md) | **Criteria approved 2026-12-23** (AC-M22-01 to 09, one slice). **Failing tests approved 2026-12-23.** **Built 2026-12-24** (AC-M22-01 to 09) on M21's branch. No manual sign-off. S1 slice (b) and the sandbox screens depend on it |
| M23 Learn as you play | [M23-learn-as-you-play.md](M23-learn-as-you-play.md) | **Slices 1 and 2 approved 2026-12-24** (AC-M23-01 to 19), **both built 2026-12-24** on `claude/bridge-m23-build` (AC-M23-01 to 10, 12 to 18), merged in PR #127 and liked by the user in their play-test, 2026-12-25 (AC-M23-19, 32); new players still to come (AC-M23-11). Help (AC-M23-33 to 39) and "Help me fix it" (AC-M23-40 to 52) built, played by the user ("The ux is fine") and merged in PR #130, 2026-12-25. **Clear and honest** ([M23-clear-and-honest.md](M23-clear-and-honest.md), AC-M23-53 to 63): merged 2026-12-25 (#131), played and liked by the user. **Force Analysis** ([M23-force-analysis.md](M23-force-analysis.md), AC-M23-64 to 76): merged 2026-12-26 (#134), built by Codex, played and liked by the user. **The toolbar, H+ Light** ([M23-toolbar.md](M23-toolbar.md), AC-M23-77 to 93): built by Codex, merged 2026-12-26 (#140), played and approved by you. A new player, a returning player and a screen reader are still to try it. |
| M24 Small fixes (B-018, B-017, B-021, B-076) | [M24-small-fixes.md](M24-small-fixes.md) | **Merged 2026-12-28** (PR #170, 771f2a0; AC-M24-01 to 09); your play-test (AC-M24-10) is still owed (B-084) |
| M25 A smaller game file (B-023) | [M25-rules-and-size.md](M25-rules-and-size.md) | **Merged 2026-12-29** (PR #171, 06c8faa; AC-M25-09 to 11); your check (AC-M25-12) is still owed (B-085). Building rules (B-026) put off |
| M26 Discover, with the Sydney Harbour Bridge (B-064) | [M26-discover-sydney.md](M26-discover-sydney.md) | **Merged 2026-12-29** (PR #173, 6fb4422; signed off by you; AC-M26-01 to 21). The opening screen is left for B-078 |
| M27 Lay road on the real bridges (B-020) and the new opening screen (B-078) | [M27-opening-and-lay-road.md](M27-opening-and-lay-road.md) | 2026-12-29. Slice A (Lay road, Stone arch walkthrough) merged (PR #175) and tried. Slice B (the opening screen) merged (PR #178, main 9ccc86c7); your play is owed (AC-M27-13) |
| M28 Discover: Brooklyn Bridge and the Sea Link (B-065) | [M28-discover-bridges.md](M28-discover-bridges.md) | **Merged 2026-12-30** (PR #183, 7a8a3a8; signed off by you; AC-M28-01 to 15) |
| M29 The Golden Gate in Discover and Akashi for Suspension (B-090) | [M29-golden-gate.md](M29-golden-gate.md) | **Merged 2026-12-30** (PR #184, 81172e4; signed off by you; AC-M29-01 to 12) |
| M30 The new Help, in the levels (B-098, first slice) | [M30-help.md](M30-help.md) | **Merged 2026-12-30** (PR #191, 65d916d; signed off by you; AC-M30-01 to 10) |
| M31 How close soft-ground supports came (B-098) | [M31-support-peaks.md](M31-support-peaks.md) | **Merged 2026-12-30** (PR #192, dca1f1f) |
| M32 A line about forces on the result, and "What does this mean?" (B-098) | [M32-result-lines.md](M32-result-lines.md) | **Done 2026-12-30** (PR #194); you played it |
| M33 All the forces in plain words (B-098) | [M33-all-the-forces.md](M33-all-the-forces.md) | **Done 2026-12-31** (PR #196); built by Codex, you played it |
| M34 One name for each section (B-102) | [M34-one-name.md](M34-one-name.md) | Merged 2026-12-31 (PR #197, built by Codex); your word check owed |
| S20 Help in Create, Discover and Survive (B-099) | [S20-help-elsewhere.md](S20-help-elsewhere.md) | **Merged 2026-12-31** (PR #195); your play-test owed (AC-S20-13) |
| M35 Show what unlocks after Level 2 (B-104) | [M35-whats-new.md](M35-whats-new.md) | Merged 2027-01-01 (PR #201, built by Codex); your play-test owed (AC-M35-08) |
| M36 One view for every vehicle (B-022) | [M36-one-view.md](M36-one-view.md) | Merged 2027-01-01 (PR #202, built by Codex); your look owed |
| M37 Take a passed bridge into Create or Survive (B-063) | [M37-bring-your-bridge.md](M37-bring-your-bridge.md) | Built by Codex; merged and live 2027-01-01 (PR #204). Play-test owed (AC-M37-11) |
| M38 onwards | Criteria are written when a feature is planned | — |

Milestone numbers are IDs, not build order. What's next is on the backlog board ("The backlog" in `CLAUDE.md`).

## Sandbox milestones (S)

Create and Survive. S20 is in the table above. "Destroy it" is the older name for Survive.

| Milestone | File | Status |
|---|---|---|
| S1 Expanded sandbox | [S1-sandbox.md](S1-sandbox.md) | **Done**, signed off 2026-12-24 (PRs #107, #116, #118, #124, #125) |
| S2 Sandbox screen | [S2-sandbox-screen.md](S2-sandbox-screen.md) | **Done** 2026-12-25 (PRs #129, #132) |
| S3 Disaster engine and earthquake | [S3-disaster-engine.md](S3-disaster-engine.md) | **Done** 2026-12-26 (PRs #137, #138) |
| S4 Destroy it | [S4-destroy-it.md](S4-destroy-it.md) | Merged 2026-12-26 (PR #142); you played it (B-007) · **Done** 2026-12-31 |
| S5 Monster | [S5-monster.md](S5-monster.md) | Merged (PRs #144, #145; redrawn in #155); you played it (B-008) · **Done** 2026-12-31 |
| S6 Sandbox landing | [S6-landing.md](S6-landing.md) | **Done** (PR #146) |
| S7a Save a copy | [S7a-save-a-copy.md](S7a-save-a-copy.md) | Merged 2026-12-27 (PR #150); your play-test is owed (AC-S7-08, B-011) |
| S8 Monster truck | [S8-monster-truck.md](S8-monster-truck.md) | **Done** (PR #149) |
| S9 Rock fall and meteor | [S9-rock-fall.md](S9-rock-fall.md) | Merged (PRs #153, #158); you played it (B-009) · **Done** 2026-12-31 |
| S10 Snowstorm and avalanche | [S10-snowstorm.md](S10-snowstorm.md) | **Done** 2026-12-29 (PRs #180, #181); a play of the published game is still worth doing (B-031) |
| S11 Destroy it's buttons | [S11-destroy-buttons.md](S11-destroy-buttons.md) | Merged 2026-12-27 (PR #154); your play-test is owed (AC-S11-07, B-010) |
| S12 Save your free build | [S12-save-free-build.md](S12-save-free-build.md) | Merged 2026-12-27 (PR #162); your play-test is owed (AC-S12-09, B-012) |
| S13 Plain words first | [S13-plain-words.md](S13-plain-words.md) | **Done** 2026-12-28 (PR #169) |
| S14 More places to build | [S14-more-sites.md](S14-more-sites.md) | **Done** 2026-12-29 (PR #174) |
| S15 Ready-made bridges | [S15-ready-bridges.md](S15-ready-bridges.md) | **Done** 2026-12-29 (PR #176) |
| S16 Try a heavier vehicle | [S16-heavier-vehicle.md](S16-heavier-vehicle.md) | **Done** 2026-12-29 (PR #177) |
| S17 Tornado | [S17-tornado.md](S17-tornado.md) | Merged 2026-12-30 (PRs #185, #187); you played it (AC-S17-13); **Done** 2026-12-31 |
| S18 The disaster stays until you change the bridge | [S18-keep-disaster.md](S18-keep-disaster.md) | **Done** 2026-12-30 (PR #190) |
| S19 Stronger tries start fresh | [S19-stacked-disasters.md](S19-stacked-disasters.md) | **Done** 2026-12-30 (PR #193) |

## Format

Each criterion is written like this:

> **AC-Mxx-nn** (or **AC-Sx-nn**) `[Level]` (§ref). *Given* a starting situation, *when* an action happens, *then* this result can be observed.

**Levels:**

| Level | How it's tested |
|---|---|
| `[Logic]` | Vitest in Node, with no browser |
| `[Browser]` | Playwright, against the built app with the test hook |
| `[Build]` | A script or CI step that inspects build output or the repository |
| `[Manual]` | You check it by hand, using the sign-off checklist at the end of each file |

## Shared definitions

- **Test hook:** `window.__bridgeTest`, which exists in test builds only. It reads state (the scene, design, cost, analysis, simulation and progress) and drives the simulation deterministically, for example `step(n)`.
- **Fixture:** a design or level stored in `tests/fixtures/`, together with its expected values.
- **Units:** lengths in metres (m) and forces in kilonewtons (kN). Cost is in the game currency ($), which has no real-world meaning.
- **Joint and member:** a joint is a connection point, and a member is a straight part between two joints. An anchor is a fixed joint defined by the level.
- **Utilisation:** the force in a member divided by the most it can carry in that direction, shown as a percentage.
- **Default tolerance:** unless a criterion says otherwise, numeric results must be within 0.5% of the expected value, or within 1e-6 in absolute terms when the expected value is 0.
