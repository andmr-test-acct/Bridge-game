# Bridge Builder | Combined review and backlog

**Planning input for Claude Project and Claude Code**  
Reviewed [main at 39d67d5](https://github.com/andmr-test-acct/Bridge-game/tree/39d67d5fcd86d2963069ebc67174838476bf46c3) after M18b1. All file paths refer to that revision. Check current HEAD and any active branch for subsequent work before scheduling anything. This document records recommendations. U4 records the owner’s agreed design direction. Formal project criteria still follow the existing approval process.

## 1. Start here

The owner is making a personal, offline bridge puzzle game for adults, friends and family. They send the standalone HTML file and have verified that delivery works. A successful playtest means someone can start without coaching, recover from a failed bridge and decide for themselves to try another puzzle. Preserve engineering depth for players who seek it.

The core game works. The most useful new evidence is one observed playtest identifying friction in construction and learning, plus two reproduced persistence issues and measured delays in backward replay. No broad rewrite is indicated. GitHub Pages, accounts and public distribution are out of scope.

**Suggested sequence for discussion**

| Stage | Scope | Exit or decision |
|---|---|---|
| Checkpoint | Reconcile current work with M18b1, b3 and b2. At the reviewed revision b3 was planned before b2 tests. | Prefer finishing B, including its playtest follow-ups. If B expands significantly, b1 is already a viable checkpoint. |
| Small hardening pass | S1 and S2. Decide whether to bring N1 forward. | Bad saves cannot strand a player, failed writes are visible, normal saves still work. |
| Construction | U2, U4 (universal Erase), U6, supported by A1 and A2. | Settle editable starting roads and controls before teaching them. |
| Learning | U1, U3 and U5. Prototype Level 1 before applying wording and patterns everywhere. | An uncoached player can start, fail, learn and retry. |
| Playtest | P1 with two or three fresh players. | Record observations, decide what to revise, then resume content. |
| M18c | Three content-only levels under the approved plan. | Apply the agreed hint conventions to new levels. |
| Before M18d | R1 replay decision and benchmark, N1 if outstanding, R2 baseline. | Reconcile M7 acceptance criteria and M18d dependencies. |
| M18d1 then d2 | Towers and cable work, then ship channel and remaining long spans. | Check determinism, calibration, long-span performance and touch. |
| Later | U7 sandbox, S3 portable saves and optional enhancements. | Keep campaign records protected. |

M19 and M20 are provisional names only. Confirm available numbers. C before usability is reasonable if already underway or cheap to close. C adds three levels and no new engine feature under its plan. The stronger stopping point is before D, which includes solver, geometry, calibration and performance risks. At review time the world pack required stars on eight main levels. A player struggling with Level 1 will encounter none of this new content.

See docs/acceptance/M18-real-bridges.md, tests/milestones.json, docs/BUILD-SESSION.md and docs/architecture/2026-12-level-packs.md. At review, automated M18 entries ran through 20. AC-M18-21 is manual. Check sign-off separately. B3 covers pier choice, illustrations and a travel-diary bridge book. The main grid change was explicitly parked outside B. Preserve approved IDs, leave M18 in progress if paused, and record a resumption checklist. Do not silently revise approved criteria.

## 2. Evidence and candidate backlog

IDs below are tracking references local to this review. They do not replace project acceptance IDs. Each item separates the reason to act from a possible solution. Treat the seven owner observations as qualitative evidence from one session. The proposed remedies have not been playtested.

### U1 · Getting started | High

**Owner observation.** It was tricky to know how to begin. The owner raised an interactive level or recording.  
**Reviewer evidence.** First crossing selects Road and describes clicking a bank. Clicking across the full 8 m gap produced “Max length 2.0 m”. The first hint already explains that limit. WF-04 uses a known reference solution. It cannot establish discovery.  
**Candidate.** Test a small first-action cue against an optional, replayable Learn to Play sequence. Highlight a valid support and endpoint, let the player test a weak road, add wooden triangles, retest and enter the campaign. If the road is supplied, teach adding a support first. If road placement is taught, use metres or adapt grid counts to spacing. Two metres is four squares on a 0.5 m grid. Avoid a stale recording unless players prefer it.  
**Check.** Skip and restart work, no campaign records change during the tutorial, the player performs the actions, and a fresh player can make a valid placement without help.  
**Sources.** src/levels/l01.json, tests/e2e/wf04-first-time.spec.ts, tests/support/ui-only.ts.

### U2 · Repetitive road placement | High, design decision

**Owner question.** Should conventional bridges start with a road?  
**Candidate.** Prototype editable pre-built roads on the tutorial and Level 1. Decide level by level after testing. Preserve empty starts where the road route is the puzzle. Check whether starting joint positions bias solutions. A fixed road is a more restrictive alternative.  
**Check.** Cost includes the road. Define restart, clear structure, clear everything, undo, saved empty designs and reopening. Existing saves take precedence over defaults. A deliberately cleared bridge must stay empty on reload. Retest reference designs, star thresholds and hints. Distinguish editable starting pieces from protected M18d towers.  
**Sources.** src/core/editor.ts, src/core/level-schema.ts, src/game.ts, src/ui/clear-dialog.ts, tests/support/ui-only.ts. Helpers that assume an empty bridge need review.

### U3 · Hints and failure recovery | High

**Owner observation.** Hint wording still assumes engineering knowledge. Retain expandable physics detail.  
**Reviewer evidence.** Four connected Road pieces cost $800. The result said “The car was left hanging off the edge.” Explain correctly diagnosed instability but advised adding a diagonal across each square. The player had only a straight road. Back to build retained all four pieces.  
**Candidate.** Handle a continuous unsupported road explicitly. Suggest connecting the ends of a road segment to a point above them with two Wood pieces. Keep the diagnosis accurate for other geometries. Audit every shipped hint, including world levels, for a practical next action, plain English and optional deeper reasoning. Preserve progressive disclosure, guide confirmation and assisted scoring. Consider surfacing Explain on early failures.  
**Check.** Create a browser regression for rejected placement, recovery, unsupported deck, failure, Explain, retained design, bracing, win and unlock. Adapt setup for pre-built roads. Review technical accuracy and avoid revealing the full answer in early hints.  
**Sources.** src/learning/diagnosis/rules/mechanism.ts, src/scoring/banner.ts, src/ui/hint-panel.ts, src/levels/**/*.json, tests/e2e/wf07-learn-from-failure.spec.ts and wf08-getting-help.spec.ts.

### U4 · Universal Erase tool | High | Proposed for M19a

**Playtest observation reported by the owner.** It was hard to discover how to delete a piece while building. Correcting one mistake interrupts construction because the player has to switch tools twice.

1. Switch from Build to Select.
2. Click or tap the piece to remove.
3. Click or tap Delete on the toolbar, or press Delete or Backspace on a keyboard.
4. Switch back to Build.
5. Place the replacement piece or continue building.

**Agreed direction.** Replace the toolbar Delete button with one **Erase** tool alongside Build and Select. Use the same name, eraser icon and behaviour in both modes. Keep Delete and Backspace as shortcuts for deleting selected objects in Select.

**Interaction and acceptance checks**

- Activating Erase from Build or Select cancels any unfinished placement and highlights the tool. An existing selection stays intact until the player explicitly targets a piece. Activation alone removes nothing.
- Show an eraser cursor on desktop and highlight the targeted piece in red on hover. A click or tap removes one editable piece without prior selection. Keep Erase active for repeated use.
- Include editable road pieces. Leave joints, fixed supports and permanent structures out of the eraser's targets. Keep the existing pier removal controls. Do not erase by dragging.
- Each removal is one undoable edit. Reuse existing editor removal and undo behaviour.
- Press Escape or toggle Erase off to return to the previous tool. Choosing Build or Select switches directly to that tool. Choosing a material resumes Build with that material.
- Test entry from both modes, including an existing selection and an unfinished placement. Verify repeated erasing, undo, tool switching, panning and two-finger gestures on desktop and tablet.

**Sources.** src/ui/builder-input.ts, src/ui/builder.ts, src/core/editor.ts, tests/e2e/wf01-editing.spec.ts and wf12-tablet.spec.ts.

### U5 · Discovering Force Analysis | Medium, small first change

**Owner observation.** Players have to know to hover.  
**Candidate.** On opening, show the actual hover or touch inspection gesture. Explain pulling and squeezing in the legend. Show capacity separately so red compression is not mistaken for impending failure. Consider a later “Show most stressed piece” action for the selected load case.  
**Check.** A new player can inspect one piece and interpret its load. Verify the existing touch tool requirement before writing instructions.  
**Sources.** src/ui/analysis-panel.ts, src/ui/analysis-view.ts, tests/e2e/wf02-analyse.spec.ts.

### U6 · Initial grid | High, small experiment

**Owner preference.** Start the ten main levels at 0.5 m because 1 m makes the first build harder.  
**Evidence.** tests/support/ui-only.ts currently cycles once from 1 m to 0.5 m. This is a dependency, not proof that the finer grid is easier.  
**Candidate and check.** Change only the main defaults. Preserve specialist grids, verify snap targeting on tablets and allow manual cycling. Set desired grid explicitly in test helpers. Review tutorial distances and retained guide alignment. Consider stronger 1 m lines if the view is cluttered.

### U7 · Sandbox purpose | Later, separate scope

**Owner question.** Could Sandbox offer every cleared level? The current sandbox is a dedicated 12 m gap, distinct from Level 1, with limited terrain variety.  
**Candidate.** Retain free build and add completed-level experiments. Start from a copy of a saved bridge, just the road, or empty. Decide whether assisted completions qualify. Support compatible material and vehicle choices, with optional budget constraints. Defer a full terrain editor.  
**Check.** Sandbox never changes campaign stars, unlocks, hints, best or last designs. Test M18 train, towers, piers and special restrictions before enabling those levels. Use stable level IDs.  
**Sources.** src/core/level.ts, src/game.ts, src/levels/packs.ts, src/storage/progress.ts.

### S1 · Incompatible saved designs | High, reproduced

**Evidence.** An in-memory version 1 save with a last design containing no joints and one Road member referencing two missing IDs passed through Game.openLevel(0). Editor.cost() then threw “Member M1 references an unknown joint”. This was synthetic data. No normal-play corruption was demonstrated. readRecord casts best and last. Editor.restore clones before later consumers calculate costs. The catch in Game.enter misses failures occurring afterwards.  
**Candidate and check.** Validate last and best before use. Reuse parseDesign where suitable, with level-aware anchor, material and pier validation. Preserve structurally valid but unfinished or unstable puzzles. Isolate invalid designs without dropping earned stars, unrelated levels or recoverable originals. Test corrupt fields, valid older saves, removed supports, bought piers and changed definitions. Distinguish save schema changes from level compatibility.  
**Sources.** src/storage/progress.ts lines 179–216, src/core/design.ts line 71, src/core/editor.ts line 137, src/game.ts lines 787–815, tests/unit/storage/progress.test.ts.

### S2 · Silent write failures | High, reproduced

**Evidence.** An injected store allowed reads and rejected writes. A revealed hint increased in memory while Progress.available stayed true. The UI notice relies on that flag.  
**Candidate and check.** Keep playing, show an accurate nonblocking unsaved warning, retry on subsequent saves and clear it after success. Test initial denial, quota failure after startup, recovery and reload. Confirm the notice updates during the session.  
**Sources.** src/storage/progress.ts lines 145–176, src/ui/screens.ts around line 146, src/app.ts safeStorage.

### S3 · Save portability | Later

The owner verified standalone delivery. Persistence across renamed or relocated file URLs remains browser-dependent and unverified. Test replacement on intended browsers. Consider manual progress export/import using S1 validation if friends want continuity across versions. Avoid accounts or a backend.

### N1 · Cable non-convergence | High before complex cable work

**Documented by project, not independently reproduced.** equilibrium can throw after 25 rounds. staticDisplacements catches this, solveTruss does not. The M18 probe reports a cycling suspension design even at higher iteration limits.  
**Candidate and check.** Reuse approved AC-M18-45. Decide whether to isolate earlier or retain in d1. Verify a cycling fixture, static analysis, envelope, Force Analysis, optimiser continuation, deterministic fingerprints and calibration. Preserve an internal non-convergence reason if useful. Avoid masking unrelated programming errors.  
**Sources.** src/physics/static/solver.ts lines 344–371, docs/acceptance/M18-real-bridges.md AC-M18-45.

### R1 · Backward replay latency | High before M18d

**Measured.** ReplayPlayer.seek restarts at zero when going backwards. The slider calls it synchronously. TestSession already retains visual ReplayFrame data for effects. These frames may lack simulation state required by other consumers.  
**Candidate and check.** Benchmark real browser scrubbing and memory first. Compare reusing recorded frames for display with periodic complete simulation checkpoints. Check frame equality, effects, failure marks, stepping, replay explanation and memory release. M7 explicitly requires restart behavior. Obtain agreement for any implementation-criteria revision before changing it. The measurements below do not establish a breach of current M7 thresholds.  
**Sources.** src/replay/player.ts lines 66–72, src/ui/replay-bar.ts lines 65–73, src/ui/test-session.ts, src/replay/frame.ts, src/ui/result-scene.ts, docs/acceptance/M07-replay.md AC-M7-01 and 14.

### R2 · Long spans and main-thread performance | Before and during M18d

**Documented risk.** M18 records a 32 m probe at 10.4 ms mean against an 8 ms local target, plus touch snap concerns. This is a draft-level probe.  
**Candidate and check.** Baseline First crossing, Last crossing, Stone viaduct, a large sandbox design and future Suspension. Measure simulation, drawing, analysis, seek latency, memory and release after repeated navigation. Verify on a physical tablet where possible. Investigate time slicing before considering workers. Preserve deterministic physics.

### A1 · Game coordination and lifecycle | Incremental

Game coordinates navigation, tests, results, learning, confirmations, vehicles and persistence across roughly 859 lines. This is a maintenance risk, not a demonstrated state bug. Map transitions and allowed overlays before adding tutorial state. Test leaving replay, changing level, clearing assistance and preserving the original editor state. Extract a learning or session component only when it simplifies a real change. Keep the public coordinator stable.

### A2 · Level identity and boundaries | Incremental

Retain the registry and stable saved IDs. Audit uniqueness across packs, ordering assumptions, anchor and pier identity, and unlock rules. Numeric runtime indices are convenient for ordering. Avoid persisting them for future sandbox or tutorial references. Keep core physics browser-independent. Consider extending existing lint boundary checks to storage and replay.  
**Sources.** src/levels/packs.ts, src/game.ts, eslint.config.js, tests/acceptance/m02/tooling.test.ts.

### A3 · Tests and architecture record | Incremental

Keep deterministic browser fingerprints, validation, calibration and UI workflows. Add targeted seeded edit sequences covering endpoints, unique IDs, finite costs, undo, restore and controlled simulation outcomes. Distinguish player-visible guarantees from internal decisions when revising tests. Update the stale architecture index that still marks the adopted registry as a proposal. Keep one short current architecture map alongside historical plans.

### P1 · Next playtest | Before returning to content

Give two or three fresh adults the standalone file without control instructions. Observe first placement, first test, response to failure, help discovery, editing, first win and voluntary continuation. Record where coaching was needed, device, browser, time to first action and what they found enjoyable. Ask what they expected to happen. Compare observations with the first session before scheduling toolbar simplification, extra animation or sound. A small sample guides design and cannot establish population-wide preferences.

## 3. Evidence appendix

**Observed baseline.** Production single-file build succeeded. In Chromium at 1280 × 720, Play → First crossing → build → Test → Passed → Next level → reload preserved Level 2 unlock. The successful run used reference data and UI helpers, 15 members and $1,821 against $2,750. A failed unsupported road remained editable. The reviewer served the same HTML via an intercepted local URL because file URLs were blocked. The owner separately verified the actual standalone file. The old audit screenshots predate current visuals.

**Test scope.** 691 of 693 unit/integration tests passed initially. Two localhost tests blocked by sandbox permissions passed in a permitted rerun. All 12 reference designs won in the separate Node simulation experiment. No full browser acceptance, determinism, calibration, physical tablet or independent engineering validation was performed for these reviews.

**Replay measurements in milliseconds.** A Node TestSession ran each reference to completion. A ReplayPlayer sought to the last frame, then successively to last minus 1 through last minus 5. These are consecutive near-end backward seeks, not random samples or browser measurements. Medians are calculated from the raw values below.

| Reference | Five seeks | Median |
|---|---|---:|
| First crossing | 78, 102, 59, 55, 63 | 63 |
| Wider gap | 92, 85, 81, 88, 117 | 88 |
| Stronger stuff | 170, 183, 185, 148, 165 | 170 |
| Soft ground | 105, 111, 119, 108, 118 | 111 |
| River crossing | 322, 160, 157, 185, 154 | 160 |
| Cable stays | 104, 113, 129, 89, 116 | 113 |
| Marsh | 91, 92, 94, 96, 91 | 92 |
| Heavy river | 134, 138, 130, 140, 131 | 134 |
| The canyon | 457, 431, 415, 490, 413 | 431 |
| Last crossing | 1012, 958, 1120, 912, 966 | 966 |
| Stone arch | 98, 94, 91, 89, 91 | 91 |
| Stone viaduct | 362, 399, 377, 346, 325 | 362 |

Several median values in the earlier conversational summary were inaccurate. Use this table, derived from the original timings. The ranking of the three slowest levels is unchanged.

**Preserve.** Standalone offline delivery, deterministic physics, browser-free core, data-driven packs, level validation and calibration, inexpensive retry, progressive hints, assisted scoring, saved progress and optional depth. Defer broad rewrites, new frameworks, full terrain editing, account systems and speculative performance technology. README status cleanup is low priority.

## 4. Prompt for the planning conversation

Read this document as review evidence and proposed backlog. Inspect the current repository, CLAUDE.md, planning procedures, acceptance criteria, tests and work in progress. Planning only. Do not change files, start a build milestone or revise approved criteria.

1. Reconcile every U, S, N, R, A and P item with current work. Mark each as already covered, still relevant, duplicate, deferred or requiring a decision. Cite the evidence. Call out changes since 39d67d5.
2. Recommend one milestone sequence with small independently playable slices. Explain whether B or C is the best M18 checkpoint now. Reuse existing approved work, especially AC-M18-45. Preserve numbering and record dependencies for resumption.
3. For each slice give the player or engineering outcome, scope exclusions, dependencies, relative effort and uncertainty, proposed checks, affected prior criteria and playtest or technical exit condition. Keep evidence separate from solution choices.
4. Identify the smallest experiment before committing to editable roads and tutorial design. For U4, plan validation of the agreed universal Erase tool on desktop and tablet. Keep the full sandbox expansion separate. Include regression coverage for current saves, specialist grids, reference designs and offline use.
5. Return a one-page roadmap, a complete traceability table from review IDs to slices, and a short list of owner decisions needed for the first slice only. Flag unresolved later decisions in the backlog. Stop for review before implementation.
