# M9: Physics Explanations, Acceptance Criteria

**Status:** Draft, revised on 2026-11-22 after M5 (including AC-M5-28 and 29), M6, M7, M8 (approved, not yet built) and M12. Awaiting approval. AC-M9-01 to 17 keep their IDs (each revised and dated); AC-M9-18 to 23 are new.
**Goal:** when a test fails, explain *why* it failed and *how to think about* fixing it, in the language of an introductory structures textbook. Explain *why the solution works*, and let you compare your design with it (§9).
**Builds on:**
- M4 and M5: Force Analysis (load cases, the vehicle-position slider, free body diagrams, the worst case including soil anchors, AC-M5-28), and `SimResult.failure`.
- M6: the result panel and the failure banner.
- M7: the replay, its failure mark, its `replay-banner`, and the empty `replay-explain-slot` kept for the Explain button (AC-M7-11).
- M8: hint 4 (the full solution guide), `referenceOf`, the hint panel's test IDs, `getHints()` and `getDrawnOverlay()`. M9 relies only on M8's Conventions block, not on its code.
- M12: the touch rules (44 × 44 px controls, nothing cut off in iPad portrait or landscape).

**Out of scope:**
- The "Ask why" LLM panel (§9.3).
- Explanations after a pass. A run in which members broke but every vehicle crossed has no card (decision 7).
- Saving explanations, or saving the designs that failed (decision 2).

**Open decisions (recommendations in bold; details at the end):**
1. The compare view: **two columns of numbers, plus a switch that shows the solution in Force Analysis**, or a split canvas.
2. "My design" in the compare view: **the design in the editor now**, or the last design that failed.
3. The deck-overload rule: **a road member that failed but isn't a mid-span bottom chord, explained by chord force, span and depth**, or drop the rule.
4. **Add rules for losses where nothing broke (stalled; left the road)**, or let the generic card cover them.
5. **Cards compare the test's number with Force Analysis's**, or show the test's number only.
6. **"Why this works" is collapsed by default in hint 4**, or always open.
7. **No card after a pass**, even if something broke.
8. **The card is a dialog over the result panel or the replay**, or a side panel.
9. Wording: **cards say "front wheels N% across" (AC-M5-29); the M6 banner keeps "at N% of the span"**, or align the banner too.

## Conventions
These details aren't fixed by the criteria themselves. The full interfaces will be in the headers of the test files in `tests/acceptance/m09/`.

- **Diagnosis** (`src/learning/diagnosis/`, DOM-free, as planned in REQUIREMENTS §14.1):
  - `diagnose(input: DiagnosisInput): Diagnosis`.
  - `DiagnosisInput` is `{ level: LevelSpec; design: Design; result: SimResult; vehicles: { id: string; state: VehicleState }[] }`:
    - `level` is the level as tested, with the sandbox's chosen vehicles (`Game.vehicleLevel`);
    - `design` is the design tested (`TestSession.design`);
    - `vehicles` holds each vehicle's state when the run stopped.
  - `Diagnosis` is `{ rule: RuleId; card: Card; seeIt: SeeItTarget }`.
  - Each rule is its own module, `{ id, matches(ctx), card(ctx), seeIt(ctx) }`, tried in the fixed order `RULES` (AC-M9-09).
  - The context (`context.ts`) is built once per diagnosis. It holds:
    - the static analyses the rules need;
    - whether the road is continuous;
    - the failure's vehicle position in Force Analysis's terms (below).
  - **`RuleId`**, in priority order: `mechanism`, `vehicle-fell-gap`, `anchor-pullout`, `cable-slack-collapse`, `buckling`, `bottom-chord-tension`, `deck-overload`, `vehicle-stalled`, `vehicle-left-road`, `generic`.
- **The card:**
  - `Card` is `{ title: string; what: string; why: string; fixes: string[] }`.
  - Numbers are formatted by `src/learning/format.ts`: kN to one decimal place (for example "41.3 kN"), percentages as whole numbers, and positions in metres to at most 2 decimal places.
  - **Where the vehicle was** is told in the words of AC-M5-29: "the {vehicle}'s front wheels were N% across", where N is `round(failure.vehicleXRatio × 100)`. `failure.vehicleXRatio` is clamped to 0 to 1, so a vehicle whose front wheels are past the far bank reads 100%.
- **The failure position in Force Analysis's terms:**
  - Let `a` and `b` be `road.start.x` and `road.end.x`, and `ratio` be `failure.vehicleXRatio`.
  - The front axle was at `a + ratio × (b − a)`.
  - The slider value `s` that puts the front axle there is `clamp((a + ratio × (b − a) − deckStart) / travel, 0, 1)`, with `deckStart` and `travel` as in `src/physics/static/vehicle-loads.ts`.
  - When `failure.loadCase` is `'self-weight'`, or there's no failure, the position is null.
- **See it:** `SeeItTarget` is one of:
  - `{ kind: 'analysis'; loadCase: 'self-weight' | 'vehicle' | 'envelope'; s: number | null; joint: string | null; focus: Focus }`;
  - `{ kind: 'build'; focus: Focus }`.
- **Focus:** `Focus` is `{ kind: 'member' | 'anchor' | 'joints' | 'gap'; ids: string[]; from?: Vec2; to?: Vec2 }`.
  - It's drawn in Build, with or without Force Analysis, in the highlight colour #ffd54f, as a halo around members, a ring around anchors and joints, or a dashed line across a gap.
  - It's cleared by:
    - any edit;
    - selecting something else;
    - Esc;
    - starting a test;
    - leaving the level.
- **"Why this works"** (`src/learning/why.ts`):
  - `whyFacts(level): WhyFacts | null`, worked out from the reference with the static solver's worst case.
  - Level JSON gains `why?: string` (AC-M9-20). `LEVEL_SCHEMA_VERSION` stays 2.
- **Compare** (`src/learning/compare.ts`): `compareColumns(level, mine, solution, loadCase, s): { mine: CompareColumn; solution: CompareColumn }`.
- **Game** (`src/game.ts`):
  - `explain()` opens the card for the current result. `closeExplanation()` closes it.
  - `seeIt()` leaves the result panel or the replay for Build, then applies the target.
  - `openCompare()`, `closeCompare()` and `setCompareShowing('mine' | 'solution')`.
- **UI test IDs** (`data-testid`):
  - The result panel: `result-explain`, after `failure-banner`.
  - The replay bar: `replay-explain`, inside the existing `replay-explain-slot`. The slot stays, so AC-M7-11's test still finds it.
  - `explain-card` (a dialog, with `data-rule`) holds:
    - `card-title`, `card-what` and `card-why`;
    - `card-fix`, holding one `card-fix-option` per fix;
    - `card-see-it` and `card-close`.
  - In hint 4 (`hint-item`, `data-index="4"`), after Load into editor:
    - `why-toggle`;
    - `why-section`, holding `why-text`, one `why-fact` per fact (`data-kind` is `tension`, `compression`, `utilisation` or `reaction`, plus `data-id`), and `why-compare`.
  - `compare-panel` holds:
    - `compare-mine` and `compare-solution`, each with one `compare-row` per figure (`data-key` is `cost`, `members`, `utilisation`, `tension`, `compression` or `reaction-{anchor id}`);
    - `compare-show-solution` (`aria-pressed`) and `compare-close`.
- **Test hook:** new methods go in a planned `tests/support/hook-m09.ts` contract, kept apart from `hook.ts` until M9 is built:
  - `getExplanation(): null | { rule: RuleId; title: string; what: string; why: string; fixes: string[]; seeIt: SeeItTarget }`. It's null unless the card is open.
  - `getFocus(): Focus | null`.
  - `getWhy(): null | { text: string; facts: { kind; id; text; value: number }[]; highlighted: { members: string[]; anchors: string[] } }`. It's null unless the Why section is open.
  - `getCompare(): null | { loadCase; vehiclePosition; showing: 'mine' | 'solution'; mine: CompareColumn; solution: CompareColumn }`.
  - `getDrawnOverlay()` (M8): each member gains `highlighted: boolean`, and the result gains `anchors: string[]` (ringed anchors).
- **No new keyboard shortcuts.** Every M9 action is a button, so AC-M12-19 needs nothing extra.

## The diagnosis rules
- **AC-M9-01 to 07** `[Logic]` (§9.1). *Revised 2026-11-22: each rule now has an exact matching condition, and fixtures sit on real levels.*
  - Each rule has a fixture: a design on a level, together with the run it gives.
  - `diagnose` on the fixture's run must choose the rule named below.
  - Each test first checks that the fixture really produces the run described, for example that the first failure is a buckling. If that changes after re-balancing, it's the fixture that gets fixed.

| ID | Rule | Matches when | Fixture |
|---|---|---|---|
| **AC-M9-01** | `buckling` | `failure.mode` is `'buckling'` | `long-wood-strut`: a wood truss with a long top-chord member that buckles under the truck. The first failure is a buckling |
| **AC-M9-02** | `bottom-chord-tension` | `failure.mode` is `'tension'`, the failed member is level (its rise is at most 1% of its length), no other member of the design is below it at its midpoint's x, and its midpoint lies in the middle third of the gap | `shallow-truss`: First crossing's truss made only 0.5 m deep, carrying the truck. The first failure is a road member near mid-span, in tension |
| **AC-M9-03** | `mechanism` | the design, with every cable treated as able to push, is unstable under self-weight (static solver). Free joints come from that analysis | `square-unbraced`: road, verticals and a top chord with no diagonals, on First crossing |
| **AC-M9-04** | `anchor-pullout` | `failure.mode` is `'anchor_pullout'` | `soil-heavy`: Soft ground's reference with every wood member changed to steel, under the truck. This is the AC-M5-28 check: A1 pulls out |
| **AC-M9-05** | `cable-slack-collapse` | the design has a cable, the mechanism rule didn't match, and in the static state at the failure position (self-weight if that's null) a cable is slack. In addition, either that state is unstable with the slack cables left out, or the failed member shares a joint with a slack cable | `cable-compression`: a cable placed where a diagonal must push |
| **AC-M9-06** | `deck-overload` | the failed member is road, its mode is `'tension'` or `'compression'`, and `bottom-chord-tension` didn't match (decision 3) | `long-deck-span`: a shallow truss whose first failure is a road member in compression, or in tension outside the middle third |
| **AC-M9-07** | `vehicle-fell-gap` | `reason` is `'vehicle_fell'`, `failure` is null (nothing broke before the result), and the road members don't make a continuous path from `road.start` to `road.end` | Two cases. **`deck-gap`**: First crossing's reference without road member M3, so there's a gap from x 4 to 6. **`deck-short`**: the same without M4, so the road stops at x 6 and the car is left hanging or falls |

- **AC-M9-08** `[Logic]` (§9.1). *Revised 2026-11-22.* **The generic card.**
  - When no specific rule matches, the `generic` card is used. That happens, for example, for a wood diagonal failing in tension, or after a timeout.
  - For a member failure, its "What happened" gives the member's material, ID, mode, force, capacity and utilisation, from `failure`.
  - Its "Why" explains that failure mode in general terms. For tension: a member pulled harder than its material can take.
  - For a timeout: "Time ran out after {t} s before every vehicle crossed."
- **AC-M9-18** `[Logic]` (§5, §9.1). *New (decision 4).* **Losses where nothing broke.**
  - **`vehicle-stalled`:** matches when `reason` is `'stalled'`.
    - "What happened" names the steepest road member and its rise: "The {vehicle} got stuck: road member M3 rises 40%, more than the 25% a vehicle can climb."
    - If no road member rises more than 25%, it says that the {vehicle} stopped moving, without naming a member.
    - "Why" explains that wheels need grip, and that a vehicle can't climb more than 25% (1 in 4).
  - **`vehicle-left-road`:** matches when `reason` is `'vehicle_fell'`, `failure` is null and the road is continuous.
    - "What happened": "Nothing broke, but the road tilted more than the {vehicle} can drive on, so it {fell into the gap | was left hanging off the edge}."
    - "Why" explains that the deck sagged or swung, for example after a roller ran off its bearing, until it tilted more than about 17° (AC-M5-23).
    - The two forms of "What happened" follow the vehicle's final state, as the banner does.
  - Fixtures: `steep-road`, a road member rising 1 m over 2 m, on First crossing; and a run that ends with `vehicle_fell`, nothing broken and a continuous road. The second can be the M7 fixture with a roller that runs off its bearing, if it ends that way.
- **AC-M9-09** `[Logic]` (§9.1). *Revised 2026-11-22 (new rules; mechanism first, from the static solver).* **Priority.**
  - When more than one rule matches, the first in the `RuleId` order in Conventions wins.
  - Mechanism comes first because the simulation never reports a `'mechanism'` failure. An unbraced design shows up in the test as a break or a fall, and the card should name the real cause.
  - A fixture that matches several rules picks the earlier one. For example, `square-unbraced` loses with a member break and still gets the `mechanism` card. `cable-compression` doesn't get the mechanism card, because the mechanism check treats cables as able to push.

## The cards
- **AC-M9-10** `[Logic]` (§9.1). *Revised 2026-11-22.* **Every card has the same four parts.**
  - **What happened:** the facts, from AC-M9-11.
  - **Why:** 2 to 4 sentences, counted by sentence-ending full stops. Each rule's Why contains its key relationship:

  | Rule | Must contain |
  |---|---|
  | `buckling` | "∝ 1/L²" |
  | `bottom-chord-tension` and `deck-overload` | "÷ depth" (chord force ≈ bending moment ÷ depth) |
  | `mechanism` | "triangle" |
  | `anchor-pullout` | "pull-out capacity" |
  | `cable-slack-collapse` | "only pull" |
  | `vehicle-fell-gap` | "continuous" |
  | `vehicle-stalled` | "25%" |
  | `vehicle-left-road` | "tilt" |

  - **How to think about fixing it:** 2 or 3 options (`card-fix-option`), each with its trade-off, for example "a stiffer material (steel is stronger but heavier and dearer)". None of them is a finished design.
  - **See it** (AC-M9-14).
  - The fix options for the REQUIREMENTS §9.1 rules follow its table. For example, `buckling` offers "shorten it by adding a joint and bracing the middle" and "a stiffer material".
- **AC-M9-11** `[Logic]` (§9.1). *Revised 2026-11-22 (the test's figure and Force Analysis's figure).* **The numbers on a card are right.**
  - Every number on a card matches `SimResult.failure` (force, capacity, utilisation and position), rounded as in Conventions.
  - **Member failures:** "What happened" starts "{Material} member {id} failed in {mode} at {u}% of its capacity ({force} kN against {capacity} kN) when the {vehicle}'s front wheels were {p}% across." Under self-weight, the ending is instead "under the bridge's own weight, before the {vehicle} reached the bridge."
  - **Anchor pull-outs:** "Soil anchor {id} pulled out: the ground had to hold {force} kN but can hold only {capacity} kN ({u}%), when the {vehicle}'s front wheels were {p}% across."
  - **Force Analysis's figure (decision 5):** for member and anchor failures, a second sentence gives the same member's or anchor's utilisation from Force Analysis at the failure position: "Force Analysis, with the {vehicle} in the same place, shows {u2}%." When `u2` is under 100, it adds: "The test can go higher, because the bridge moves and bounces as the {vehicle} drives on."
    - `u2` equals `analyseDesign(level, design, { loadCase: 'vehicle', s }).members[id].utilisation` for a member, or the anchor's reaction ÷ capacity for an anchor, rounded.
    - The sentence is left out when the position is null, or when that analysis is unstable.
  - **Mechanism:** "What happened" lists the free joints, in the solver's order: "Part of your bridge can move without stretching or squashing any member: joints J3 and J4 are free to move."
  - **Gap:** "What happened" gives the gap's ends in metres: "The road isn't continuous: there's a gap from x = 4 m to x = 6 m, so the car {fell into the gap | was left hanging off the edge}." For a road that stops short, the gap runs to `road.end.x`.
  - **Convoys:** the vehicle named is the one the banner names (the leading vehicle that didn't finish).
- **AC-M9-12** `[Logic]` (§9.3). *Unchanged.* Explanations need no network connection: there are no `fetch` or `XMLHttpRequest` calls during diagnosis, "Why this works" or the compare view.
- **AC-M9-19** `[Logic]` (§14.2). *New.* **The same failure always gets the same card.**
  - `diagnose` on the same input twice gives deep-equal results, with every string byte-for-byte the same.
  - It uses no randomness and no clock.
  - The diagnosis of the replay's re-run (M7) equals the live run's, because its `SimResult` is the same (AC-M7-02).
  - `diagnose` doesn't change its input: `level`, `design` and `result` are deep-equal before and after.
- **AC-M9-23** `[Logic]` (§14.2). *New.* **It's quick.**
  - For each starter level's reference design and for each rule's fixture, `diagnose` takes under 250 ms in Node (median of 5 runs). So does `whyFacts` for each starter level.
  - For the 200-member `standingWarren()` (AC-M7-14), each takes under 1 s.

## Explain and See it
- **AC-M9-13** `[Browser]` (§5, §9.1). *Revised 2026-11-22 (the replay's slot; decision 8).* **Where Explain is.**
  - After every loss, the result panel shows **Explain** (`result-explain`) next to the failure banner. This includes the sandbox and custom levels.
  - The replay bar shows **Explain** (`replay-explain`) inside `replay-explain-slot`. The slot keeps its width of at least 44 px (AC-M7-11).
  - After a pass, both are hidden. That includes a pass that's over budget, where the result already says by how much, and a pass in which something broke (decision 7).
  - **Explain** opens the card (`explain-card`, `data-rule` set to the rule) as a dialog over the result panel or the replay, which stay as they were underneath. The replay stays paused at the same frame.
  - **Close** (`card-close`), Esc and the browser's Back button close only the card, leaving you on the result panel or the replay.
  - Opening and closing the card changes nothing else: the result, the replay's frame, the design and `localStorage` are all unchanged.
- **AC-M9-14** `[Browser]` (§4, §9.1). *Revised 2026-11-22 (one target per rule; a free body diagram needs a selected joint).* **See it.**
  - **See it** (`card-see-it`) closes the card, leaves the result panel or the replay as **Back to build** does (AC-M6-13, AC-M7-07), and then sets up the target. That doesn't end an M8 visit (AC-M8-23).

  | Rule | See it shows |
  |---|---|
  | Member failures (`buckling`, `bottom-chord-tension`, `deck-overload`, and `generic` with a member) | Force Analysis on **Vehicle at position** at the failure position (or **Self-weight** when it's null). The Select tool is on, with the free body diagram of the failed member's more heavily loaded end: the end with the larger sum of member-force sizes in that state, or `member.a` on a tie. Focus: the failed member |
  | `anchor-pullout` | Force Analysis at the failure position, with the anchor's free body diagram. Its reaction arrow is in the danger colour when it's over capacity there (AC-M5-28). Focus: the anchor |
  | `cable-slack-collapse` | Force Analysis at the failure position (or Self-weight). Free body diagram of the joint where the slack cable meets the failed member, or the slack cable's `a` end. The slack cable is drawn dashed (M4). Focus: the slack cable |
  | `mechanism` | Force Analysis on Self-weight, with the "Structure is unstable — add bracing" message and the free joints ringed (M4). Focus: the free joints. No free body diagram |
  | `vehicle-fell-gap` | Build with Force Analysis closed. Focus: a gap line from one end of the gap to the other. The camera centres on the gap |
  | `vehicle-stalled` | Build. Focus: the steepest road member, or nothing when none is over 25% |
  | `vehicle-left-road`, and `generic` with no member | Force Analysis on **Worst case**. No focus |

  - **Checks:**
    - after See it, `getAnalysis()` has the load case and the selected joint in the table;
    - `getAnalysis().positionText` gives the same front-wheel percentage as the card, within 1 point;
    - `getFocus()` matches the table;
    - the focus clears as described in Conventions.

## "Why this works" and the compare view (in hint 4)
- **AC-M9-20** `[Logic]` (§7.3, §9.2, §12). *New.* **The written explanation in the level.**
  - `why` is optional. When it's present, it must be non-blank and at most 600 characters, and the level must have a `reference`.
  - The errors, word for word:
    - "why: must be a non-empty string"
    - "why: is 640 characters long (at most 600)"
    - "why: needs a reference design"
  - Each starter level has a `why`. Below is the draft for your manual sign-off; the tests check presence and length, not wording.

  | Level | "Why this works" |
  |---|---|
  | First crossing | "The road hangs from a row of wood triangles. The car's weight goes from the road joints up the diagonals, along the top chord, and down the end diagonals into the banks. The top chord is squeezed and the road, as the bottom chord, is stretched. That's why the right bank has a roller: the road carries the pull, not the ground." |
  | Soft ground | "It's the First crossing truss, built in wood rather than steel. Wood is light, so most of each anchor's 39 kN grip is left for the truck. The load path is the same: road, diagonals, top chord, then the end diagonals into the anchors." |
  | River crossing | "Buying the pier gives the bridge a third support, so it becomes two 8 m bridges, each the First crossing truss. For a single vehicle, halving the span roughly halves the force in the chords, so wood is enough even for the truck." |

- **AC-M9-15** `[Browser]` (§9.2). *Revised 2026-11-22: it now lives in hint 4, not beside a Show Solution button (decision 6).* **"Why this works".**
  - While hint 4's full guide is on, its item shows **Why this works** (`why-toggle`), collapsed by default. Opening it shows `why-section`:
    - `why-text`: the level's `why`, exactly;
    - `why-fact` items, from the static solver's worst case on the reference:
      - **tension:** "Most tension: {material} member {id}, {force} kN." This is the largest tension any member reaches anywhere in the sweep;
      - **compression:** "Most compression: {material} member {id}, {force} kN.";
      - **utilisation:** "Highest load: member {id} at {u}% of its capacity, with the {vehicle}'s front wheels {p}% across." When the critical item is a soil anchor (AC-M5-28): "soil anchor {id} at {u}% of its pull-out capacity";
      - **reaction:** one per anchor and bought pier at the critical position: "{id} pushes up {fy} kN and {left | right} {fx} kN". The sideways part is left out when it's under 0.05 kN, as at a roller.
  - Every value matches the static solver within the rounding shown (`getWhy().facts[i].value` to 0.05 kN or 0.5%).
  - It's hidden whenever the full guide isn't on, which means it's only seen on an assisted visit (M8). It isn't offered in the sandbox, or on a level without `why`.
- **AC-M9-16** `[Browser]` (§9.2). *Revised 2026-11-22 (the full guide; M8's drawing order).* **The facts are marked on the guide.**
  - While the Why section is open, the members named in the facts are drawn on the full guide with a highlight halo in #ffd54f, under their guide colour (`getDrawnOverlay().members[i].highlighted`). A soil anchor named as the highest load is ringed (`anchors`).
  - Closing the Why section, or hiding the guide, removes the highlights.
  - The guide is still hidden while Force Analysis is open (AC-M8-13).
- **AC-M9-17** `[Browser]` (§9.2). *Revised 2026-11-22 (decisions 1 and 2).* **Compare with my design.**
  - **Compare with my design** (`why-compare`) opens Force Analysis, if it's closed, together with `compare-panel`.
  - **The two columns:** "Your design" (the design in the editor now) and "The solution", under Force Analysis's current load case:
    - cost;
    - number of members;
    - the highest utilisation (member or soil anchor, and %);
    - the most tension and the most compression;
    - each anchor's reaction.
  - **The vehicle is in the same place for both:**
    - for **Vehicle at position**, the front wheels are at the same x;
    - for **Worst case**, each design uses its own critical position, and both are named;
    - for **Self-weight**, there's no vehicle.
  - Changing the load case or the slider updates both columns together.
  - **An unstable design's column** reads "Unstable — add bracing", with no figures.
  - **Show the solution** (`compare-show-solution`):
    - Force Analysis then draws the solution's members in their force colours instead of yours. Tapping one of its joints shows that joint's free body diagram;
    - editing is disabled, with the note "Showing the solution: switch back to edit";
    - switching back shows your design again, with nothing changed.
  - **Close** (`compare-close`) closes the panel and leaves Force Analysis as it is.
  - The compare view closes when you start a test, leave the level, or hide the full guide.

## Around the game, saved data and touch
- **AC-M9-21** `[Browser]` (M12). *New.* **Explanations work by touch.**
  - In both iPad orientations (1024 × 768 and 768 × 1024, DPR 2), each of these meets the 44 × 44 px rule and isn't cut off:
    - `result-explain` and `replay-explain`;
    - `card-see-it` and `card-close`;
    - `why-toggle` and `why-compare`;
    - `compare-show-solution` and `compare-close`.
  - The card fits the screen. If it's taller than the screen, it scrolls, and its buttons can still be reached.
  - The compare panel's two columns sit side by side in landscape and may stack in portrait. It doesn't overlap the toolbar, the HUD or the free body diagram panel.
  - With the Why section open, the hint panel scrolls rather than breaking AC-M8-20's half-canvas rule.
  - See it's free body diagram, and tapping joints while Show the solution is on, both work by touch.
- **AC-M9-22** `[Browser]` (§2, §11). *New.* **Nothing is saved, and nothing else changes.**
  - Explain, See it, the Why section and the compare view leave `localStorage` exactly as it was. Every key and value is unchanged.
  - Reloading with a card or the compare view open opens the game as after any reload, with neither open and no error.
  - There's no saved data to upgrade.
  - Levels without `why` (v1, or v2 from before M9) still load, and simply have no "Why this works".
  - None of this ends a visit, and none of it changes whether a pass is assisted, or the stars (M8). Opening the Why section or the compare view isn't a separate assisted step, because both need the full guide to be on.

## Implementation tests expected
- **Unit:**
  - each rule's `matches`, using small hand-built contexts, including the boundary cases (level within 1%, the middle third's edges, cables that are slack but where the design stays stable);
  - the priority order;
  - each card's text and number formatting;
  - converting the failure position to the slider value;
  - road continuity and finding the gap;
  - `whyFacts`, `compareColumns` and the `why` schema.
- **Integration:**
  - the fixture runs → `diagnose` → the card;
  - See it → Force Analysis's state (`AnalysisView`, the builder's selection, the focus);
  - the reference → the static solver → `whyFacts` → the highlights on the guide;
  - the compare view following the load case and the slider.
- **E2E:**
  - **WF-07** (learn from failure), extended:
    1. A wood bridge fails under the truck.
    2. The replay jumps to the failure.
    3. Explain in the replay bar opens the right card.
    4. See it opens Force Analysis on the failed member's joint at the failure position.
    5. Strengthen the bridge and pass.
  - **WF-08** (getting help), extended: on hint 4, open Why this works, check the facts and highlights, then open the compare view.
  - **WF-02** (analyse while building), extended: Explain then See it from the result panel lands in Force Analysis, and editing the design clears the focus.

## Manual sign-off
Use the single-file build on your laptop, then the iPad when one is available, and look out for the following.

**The cards**
- [ ] Break a bridge in each of these ways: a long strut buckling, an anchor pulling out on Soft ground, an unbraced square, a gap in the road, a too-steep road, and a cable doing a strut's job. Each card is understandable without outside help, and its Why is no more than about 4 sentences.
- [ ] After reading a card, you know what to try next, but the card hasn't simply given you the answer.
- [ ] The line comparing the test's figure with Force Analysis's (for example 105% in the test, 92% in Force Analysis) helps rather than confuses.
- [ ] The unbraced square gets the "mechanism" card, not a card about whichever member happened to snap.

**See it**
- [ ] See it lands where you'd look: the right joint's free body diagram, with the vehicle where it was, and the member or anchor highlighted. Going back to editing feels natural.
- [ ] For a gap or a steep road, the highlight on the bridge makes the problem obvious.

**"Why this works" and the compare view**
- [ ] The "Why this works" text for each starter level reads well and is correct. The facts (most tension, most compression, highest load, reactions) make sense next to the highlighted members on the guide.
- [ ] The compare view makes the difference between your design and the solution clear. Is the switch to show the solution in Force Analysis enough, or do you want both drawn side by side?

**On the iPad (with M12's checks)**
- [ ] Explain, the card, See it, the Why section and the compare view all work by touch in both orientations.

## Decisions for you (recommendations first)
1. **What form should the compare view take?**
   - **(a) Two columns of figures under the same load case, plus a switch that shows the solution in Force Analysis** (recommended: it works on the iPad and is easy to test).
   - (b) A split canvas with both bridges drawn at once. That's closest to §9.2's "side by side", but cramped in portrait.
   - (c) Only the switch.
2. **Which design is "my design"?**
   - **(a) The design in the editor now** (recommended: after a failure you come back to Build with that same design, and nothing new needs saving).
   - (b) The last design that failed, as §9.2 says. That means saving it per level.
3. **What does deck overload mean here?** In this model members only carry forces along their length, so a deck can't bend between supports.
   - **(a) A road member that failed but isn't a mid-span bottom chord, explained by chord force growing with span and shrinking with depth** (recommended).
   - (b) Drop the rule, and let `generic` or `bottom-chord-tension` cover it.
4. **Should losses where nothing broke get rules of their own?** **Yes: `vehicle-stalled` and `vehicle-left-road`** (recommended, since REQUIREMENTS §9 says never just "you lost"). Timeouts use the generic card.
5. **Should cards show Force Analysis's figure next to the test's?** **Yes** (recommended: See it opens Force Analysis, which will show a different, usually lower, number). Or show the test's number only.
6. **Is "Why this works" collapsed in hint 4?** **Collapsed by default** (recommended: it keeps M8's hint panel within half the canvas in portrait), or always open.
7. **A card after a pass in which something broke?** **No** (recommended for the MVP).
8. **Where does the card appear?** **As a dialog over the result panel or the replay** (recommended), or as a side panel that stays open while you go back to Build.
9. **Position wording.** **Cards say "front wheels N% across" (AC-M5-29); the M6 banner keeps "at N% of the span"** (recommended, because changing the banner would mean re-approving M6 tests). Or change the banner to match.

## Later (not in M9)
- "Ask why" with an LLM (§9.3).
- Cards for passes in which something broke.
- Several cards when several things went wrong.
- Saving the last failed design per level for comparing.
