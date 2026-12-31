# M9: Physics Explanations, Acceptance Criteria

**Status:** **Done**, signed off on 2026-11-29. All 24 criteria pass; the touch checks are iPad landscape only and are deferred with M12's. (Approved 2026-11-22, decisions recorded.) Revised on 2026-11-22 after M5 (including AC-M5-28 and 29), M6, M7, M8 (approved, not yet built) and M12, and then for your decisions. AC-M9-01 to 17 keep their IDs (each marked *Revised 2026-11-22*); AC-M9-18 to 23 are new. *Amended 2026-11-29 (from M9 play-testing)*: decision 15, AC-M9-13, 14 and 17 revised, and AC-M9-24 new.

**Decisions (2026-11-22):**
1. **The compare view is a split screen:** your design and the solution side by side, each drawn in Force Analysis colours under the same load case, with the key figures. It's allowed to be cramped on an iPad, where you pan; it isn't optimised for small screens.
2. **"My design" is the design in the editor now.** Nothing new is saved.
3. **Deck overload** is a failed road member that isn't the mid-span bottom chord. The card explains it by chord force growing with span and shrinking with depth.
4. **Two cards for losses where nothing broke:**
   - **vehicle stalled:** stuck on a slope that's too steep, or at a step in the road;
   - **vehicle left the road:** at a gap, at the road's end, or where the deck tilted too far.

   See it points at the gap or the tilted section. A timeout gets the general card.
5. **Cards show Force Analysis's figure next to the test's.**
6. **"Why this works" is collapsed by default inside hint 4.**
7. **No card after a pass**, even if something broke.
8. **The card is a side panel on the right, not a dialog.**
   - It opens beside the result panel or the replay bar, which are both at the bottom.
   - It stays open while you play, scrub and step through the replay.
   - It has a close button.
   - See it keeps it open beside Force Analysis.
   - ~~*Revised 2026-11-22 (decision 14):* any other way back to Build (Back to build, Esc, a tap outside the result panel) closes it.~~ *Retry removed 2026-11-22 (M8 play-testing).* *Revised 2026-11-29 (decision 15):* it stays open through every return to Build that stays on the level.
   - Esc and the browser's Back button keep their M6, M7 and M8 meanings (AC-M9-13).
9. **Cards say "front wheels N% across"** (AC-M5-29). The M6 banner keeps "at N% of the span".
10. **Touch: iPad landscape only** (1024 × 768, DPR 2). The 44 × 44 px rule and "nothing cut off" apply in landscape. Portrait isn't a target for M9 and may need panning. Laptop and desktop stay fully supported.
11. **The compare view's two panes pan and zoom together** (linked cameras), so the same spot stays side by side.
12. **The M9 build may add `SimResult.leftRoad`**, an additive field recording where a vehicle left the road, so See it can point at it.
13. **Card wording** for a step and a tilt revised so it matches what the vehicle actually does (AC-M9-11, AC-M9-18).
14. ~~**When the panel stays open:** on the result panel and through the replay, and beside Force Analysis or Build after See it. Any other way back to Build closes it, as does a new test.~~ *Replaced 2026-11-29 by decision 15.*

**Amendments (2026-11-29, from M9 play-testing):**

15. **The panel stays open through every return to Build that stays on the level** (this goes back to option (a), replacing decision 14). That covers Back to build, the replay's Back to build, Esc on the result panel and a tap outside it, as well as See it. In play-testing, the panel closing on Back to build was surprising, since you usually go back to fix the bridge it describes. It closes only with Close, a new test, or leaving the level.
16. **A bought pier can be selected and sold with the Select tool and Delete** (AC-M9-24). Before this, the only way to sell one was to tap it with the Build tool.
17. **The compare view says where your materials differ from the solution's**, and what that does to the cost (AC-M9-17).
18. **See it's Build targets always close Force Analysis**, whatever its state before the test (AC-M9-14). This was a fix found in the M9 build.
19. **The "Pier P1 sold…" message appears whichever way you sell a pier**, Delete or the Build tool's click, so both behave the same (AC-M9-24; decided 2026-11-29).
20. **The materials line covers only your members in the same place as a solution member**; differences in position show only in the cost sentence (AC-M9-17; decided 2026-11-29).

**Goal:** when a test fails, explain *why* it failed and *how to think about* fixing it, in the language of an introductory structures textbook. Explain *why the solution works*, and let you compare your design with it side by side (§9).
**Builds on:**
- M4 and M5: Force Analysis (load cases, the vehicle-position slider, free body diagrams, the worst case including soil anchors, AC-M5-28), and `SimResult.failure`.
- M6: the result panel and the failure banner.
- M7: the replay, its failure mark, its `replay-banner`, and the empty `replay-explain-slot` kept for the Explain button (AC-M7-11).
- M8: hint 4 (the full solution guide), `referenceOf`, the hint panel's test IDs, `getHints()`, `getDrawnOverlay()`, and visits (AC-M8-23). M9 relies only on M8's Conventions block, not on its code.
- M12: the touch rules, applied in iPad landscape only (decision 10).

**Out of scope:**
- The "Ask why" LLM panel (§9.3).
- Cards after a pass, even one in which something broke (decision 7).
- Saving explanations, or the designs that failed (decision 2).
- Making M9's panels and the compare view fit iPad portrait (decision 10).

## Conventions
These details aren't fixed by the criteria themselves. The full interfaces will be in the headers of the test files in `tests/acceptance/m09/`.

- **Diagnosis** (`src/learning/diagnosis/`, DOM-free, as planned in REQUIREMENTS §14.1):
  - `diagnose(input: DiagnosisInput): Diagnosis`.
  - `DiagnosisInput` is `{ level: LevelSpec; design: Design; result: SimResult; vehicles: { id: string; state: VehicleState }[] }`:
    - `level` is the level as tested, with the sandbox's chosen vehicles (`Game.vehicleLevel`);
    - `design` is the design tested (`TestSession.design`);
    - `vehicles` holds each vehicle's state when the run stopped.
  - `Diagnosis` is `{ rule: RuleId; variant: string | null; card: Card; seeIt: SeeItTarget }`.
  - Each rule is its own module, `{ id, matches(ctx), card(ctx), seeIt(ctx) }`, tried in the fixed order `RULES` (AC-M9-09).
  - The context (`context.ts`) is built once per diagnosis. It holds:
    - the static analyses the rules need;
    - whether the road is continuous, and where its gaps are;
    - the failure's vehicle position in Force Analysis's terms (below).
  - **`RuleId`**, in priority order: `mechanism`, `vehicle-left-road`, `anchor-pullout`, `cable-slack-collapse`, `buckling`, `bottom-chord-tension`, `deck-overload`, `vehicle-stalled`, `generic`.
  - *Revised 2026-11-22 (decision 4):* `vehicle-fell-gap` is now the `gap` and `road-end` variants of `vehicle-left-road`.
- **One `SimResult` addition** (*new, 2026-11-22, decision 4*):
  - The simulation records `leftRoad: null | { vehicleId: string; time: number; frontX: number; members: string[] }`. That's the first vehicle to leave the road (AC-M5-23), when it did, where its front axle was, and the road members under its wheels at that moment.
  - It's additive and deterministic, so M5's and M7's criteria still hold. The replay's `SimResult` still matches the live one (AC-M7-02).
- **The card:**
  - `Card` is `{ title: string; what: string; why: string; fixes: string[] }`.
  - Numbers are formatted by `src/learning/format.ts`: kN to one decimal place (for example "41.3 kN"), percentages as whole numbers, and positions in metres to at most 2 decimal places.
  - **Where the vehicle was** is told in the words of AC-M5-29: "the {vehicle}'s front wheels were N% across".
    - After a break, N is `round(failure.vehicleXRatio × 100)`.
    - After a vehicle left the road, N comes from `leftRoad.frontX`, over the same road.
    - Both are clamped to 0 to 100%.
- **The failure position in Force Analysis's terms:**
  - Let `a` and `b` be `road.start.x` and `road.end.x`, and `ratio` be `failure.vehicleXRatio`.
  - The front axle was at `a + ratio × (b − a)`.
  - The slider value `s` that puts the front axle there is `clamp((a + ratio × (b − a) − deckStart) / travel, 0, 1)`, with `deckStart` and `travel` as in `src/physics/static/vehicle-loads.ts`.
  - When `failure.loadCase` is `'self-weight'`, or there's no failure, the position is null.
- **See it:** `SeeItTarget` is one of:
  - `{ kind: 'analysis'; loadCase: 'self-weight' | 'vehicle' | 'envelope'; s: number | null; joint: string | null; focus: Focus | null }`;
  - `{ kind: 'build'; focus: Focus }`.
- **Focus:** `Focus` is `{ kind: 'member' | 'anchor' | 'joints' | 'gap' | 'point'; ids: string[]; from?: Vec2; to?: Vec2 }`.
  - It's drawn in Build, with or without Force Analysis, in the highlight colour #ffd54f: a halo around members, a ring around anchors, joints and points, or a dashed line across a gap.
  - *Revised 2026-11-24 (M8 decisions 14 and 17)*: it's drawn after the guide's dashed lines and rings (AC-M8-13), so the guide, now drawn on top of your bridge, never hides a See it highlight.
  - It's cleared by:
    - any edit;
    - selecting something else;
    - Esc in Build;
    - starting a test;
    - leaving the level.
- **"Why this works"** (`src/learning/why.ts`):
  - `whyFacts(level): WhyFacts | null`, worked out from the reference with the static solver's worst case.
  - Level JSON gains `why?: string` (AC-M9-20). `LEVEL_SCHEMA_VERSION` stays 2.
- **Compare** (`src/learning/compare.ts`):
  - `compareFigures(level, design, loadCase, frontX): CompareFigures` gives one pane's figures.
  - The split screen is drawn by `src/render/compare-view.ts`, using the same member colours as Force Analysis (`analysisColour`).
- **Game** (`src/game.ts`):
  - `explanation: Diagnosis | null` is the open side panel's content. It's null when the panel is closed.
  - `explain()` opens the side panel for the last result. `closeExplanation()` closes it.
  - `seeIt()` leaves the result panel or the replay for Build if you're there, then applies the target.
  - `openCompare()` and `closeCompare()`.
- **UI test IDs** (`data-testid`):
  - The result panel: `result-explain`, after `failure-banner`.
  - The replay bar: `replay-explain`, inside the existing `replay-explain-slot`. The slot stays, so AC-M7-11's test still finds it.
  - *Revised 2026-11-22 (decision 8):* `explain-panel` (`role="complementary"`, with `data-rule` and `data-variant`), on the right. It holds:
    - `card-context`, `card-title`, `card-what` and `card-why`;
    - `card-fix`, holding one `card-fix-option` per fix;
    - `card-see-it` and `card-close`.
  - In hint 4 (`hint-item`, `data-index="4"`), after Load into editor:
    - `why-toggle`;
    - `why-section`, holding `why-text`, one `why-fact` per fact (`data-kind` is `tension`, `compression`, `utilisation` or `reaction`, plus `data-id`).
    - *Revised 2026-11-29 (M9 play-testing):* `why-compare` is no longer inside `why-section`. It sits in hint 4's row of buttons, after `why-toggle`, so it's shown whenever `why-toggle` is, collapsed or not.
  - *Revised 2026-11-22 (decision 1):* `compare-view` holds:
    - two `compare-pane` elements, with `data-side="mine"` and `data-side="solution"`;
    - in each pane, a `compare-canvas`, a heading ("Your design" or "The solution"), and one `compare-row` per figure (`data-key` is `cost`, `members`, `utilisation`, `tension`, `compression` or `reaction-{anchor id}`);
    - `compare-close`.
- **Test hook:** new methods go in a planned `tests/support/hook-m09.ts` contract, kept apart from `hook.ts` until M9 is built:
  - `getExplanation(): null | { rule: RuleId; variant: string | null; title: string; what: string; why: string; fixes: string[]; context: string; seeIt: SeeItTarget }`. It's null while the side panel is closed.
  - `getFocus(): Focus | null`.
  - `getWhy(): null | { text: string; facts: { kind; id; text; value: number }[]; highlighted: { members: string[]; anchors: string[] } }`. It's null unless the Why section is open.
  - `getCompare()`. It's null unless the compare view is open, and otherwise returns `{ loadCase; vehiclePosition; panes }`, where each pane is:
    - `side: 'mine' | 'solution'` and `stable: boolean`;
    - `members: { id; state; force; utilisation; colour; dashed }[]` (as in `AnalysisInfo.members`) and `freeJoints: string[]`;
    - `vehicle: null | { wheels: Vec2[]; frontX: number }` and `critical: Governing | null`;
    - `figures: Record<string, string>`, keyed as the `compare-row` elements;
    - `camera: { center: Vec2; zoom: number }` and `rect: { x; y; width; height }` (the pane's canvas, in CSS pixels).
  - `getDrawnOverlay()` (M8). *Revised 2026-11-24 (M8 decisions 14 and 17)*:
    - each member gains `highlighted: boolean` and `halo: null | { colour: '#ffd54f'; width: number }`, where `width` is the member's `outline.width + GUIDE_HIGHLIGHT_EXTRA`;
    - a member's `alpha` is the alpha it's drawn at: 0.9 while it's highlighted, even if it's `matched`;
    - the result gains `anchors: string[]`, the soil anchors ringed as the highest load.
  - The constants live in `src/render/solution-overlay.ts`, beside M8's: `GUIDE_HIGHLIGHT = '#ffd54f'`, `GUIDE_HIGHLIGHT_EXTRA = 6` (px), and the anchor ring's `GUIDE_HIGHLIGHT_RING_RADIUS = 11` and `GUIDE_HIGHLIGHT_RING_WIDTH = 3.5` (px).
  - `getResult()` gains `leftRoad`, as in `SimResult`.
- **No new keyboard shortcuts.** Every M9 action is a button, so AC-M12-19 needs nothing extra.

## The diagnosis rules
- **AC-M9-01 to 07** `[Logic]` (§9.1). *Revised 2026-11-22: exact matching conditions, fixtures on real levels, and AC-M9-07 widened by decision 4.*
  - Each rule has a fixture: a design on a level, together with the run it gives.
  - `diagnose` on the fixture's run must choose the rule (and variant) named below.
  - Each test first checks that the fixture really produces the run described, for example that the first failure is a buckling. If that changes after re-balancing, it's the fixture that gets fixed.

| ID | Rule | Matches when | Fixture |
|---|---|---|---|
| **AC-M9-01** | `buckling` | `failure.mode` is `'buckling'` | `long-wood-strut`: a wood Warren truss 0.75 m deep on First crossing, under the truck. Its 2 m wood top-chord member M14 buckles first. *(Fixture aligned with tests 2026-11-22.)* |
| **AC-M9-02** | `bottom-chord-tension` | `failure.mode` is `'tension'`, the failed member is level (its rise is at most 1% of its length), no other member of the design is below it at its midpoint's x, and its midpoint lies in the middle third of the gap | `shallow-truss`: River crossing without its pier, under the truck: a steel Warren truss 1.5 m deep with a road deck. Its first failure is road member M4 (x 6 to 8, mid-span), in tension. First crossing has no steel, and a 0.5 m wood truss there buckles its top chord first instead. *(Fixture aligned with tests 2026-11-22.)* |
| **AC-M9-03** | `mechanism` | the design, with every cable treated as able to push, is unstable under self-weight (static solver), **and the road is continuous from bank to bank** (no gap, reaching both `road.start` and `road.end`; *revised 2026-11-25 from the M9 build: otherwise a missing road piece reads as a mechanism and `deck-gap`/`deck-short` would get the wrong card*). Free joints come from that analysis | `square-unbraced`: road, verticals and a top chord with no diagonals, on First crossing. In the test the car falls with nothing broken. *(Fixture aligned with tests 2026-11-22.)* *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* when it matches, it matches exactly as before; two new variants, `bare-road` and `loose-tops`, have their own card (AC-M19-12). |
| **AC-M9-04** | `anchor-pullout` | `failure.mode` is `'anchor_pullout'` | `soil-heavy`: Soft ground's reference with every wood member changed to steel, under the truck. This is the AC-M5-28 check: A1 pulls out |
| **AC-M9-05** | `cable-slack-collapse` | the design has a cable, the mechanism rule didn't match, and in the static state at the failure position (self-weight if that's null) a cable is slack. In addition, either that state is unstable with the slack cables left out, or the failed member shares a joint with a slack cable | `cable-compression`: the sandbox with the car. It's a steel Warren truss whose diagonal M11 (J2 to T3), which must push, is a cable. At the failure position M11 is slack and the truss is unstable without it. The first failure is road member M3, which shares joint J2 with it. *(Fixture aligned with tests 2026-11-22.)* |
| **AC-M9-06** | `deck-overload` (decision 3) | the failed member is road, its mode is `'tension'` or `'compression'`, and `bottom-chord-tension` didn't match | `long-deck-span`: River crossing without its pier, under the truck: a steel truss 2 m deep in the middle but only 0.3 m deep at its ends. Its first failure is road member M1 (x 0 to 2), in tension, outside the middle third. *(Fixture aligned with tests 2026-11-22.)* |
| **AC-M9-07** | `vehicle-left-road` (decision 4) | `reason` is `'vehicle_fell'` and `failure` is null (nothing broke before the result). The variant is: **`gap`** when the road members leave a gap between `road.start` and `road.end`; **`road-end`** when the road stops short of `road.start` or `road.end`; **`tilt`** when the road is continuous, and the deck tilted too far (AC-M5-23) | **`deck-gap`**: First crossing's reference without road member M3, giving a gap from x 4 to 6 (`gap`). **`deck-short`**: the same without M4, so the road stops at x 6 (`road-end`). **`tilt`**: First crossing with a continuous road that drops 0.8 m over 1 m (80%) between x 2 and 3. The car tips off it with nothing broken. *(Fixture aligned with tests 2026-11-22.)* |

*AC-M9-07 revised by AC-M13-20 (2026-11-30): `vehicle-left-road` gains a `not-road` variant, tried before `gap`, for a deck built from a material other than Road.*

- **AC-M9-08** `[Logic]` (§9.1). *Revised 2026-11-22.* **The generic card.**
  - When no specific rule matches, the `generic` card is used. That happens, for example, for a wood member failing in tension that isn't a mid-span bottom chord, or after a timeout (decision 4).
  - Fixtures *(Fixture aligned with tests 2026-11-22.)*:
    - `wood-tie`: on First crossing under the truck, a deck truss with the road on top in 1 m pieces and a wood truss 0.5 m below it. Its first failure is wood bottom-chord member M26 (x 1.5 to 2.5), in tension. Its midpoint is outside the middle third and it isn't road, so no specific rule matches;
    - `timeout`: First crossing's reference with a 2 s time limit, so the run times out with nothing broken.
  - For a member failure, its "What happened" gives the member's material, ID, mode, force, capacity and utilisation, from `failure`.
  - Its "Why" explains that failure mode in general terms. For tension: a member pulled harder than its material can take.
  - For a timeout: "Time ran out after {t} s before every vehicle crossed."
- **AC-M9-18** `[Logic]` (§5, §9.1). *New; revised 2026-11-22 (decision 4).* **The vehicle got stuck.**
  - `vehicle-stalled` matches when `reason` is `'stalled'`. Its variants, in this order:
    - **`slope`:** a road member rises more than 25%. "What happened" names the steepest: "The {vehicle} got stuck: road member M2 rises 50%, more than the 25% a vehicle can climb."
    - **`step`:** the deck's first or last road joint is more than 0.05 m above or below the approach road's end (`road.start` or `road.end`). "The {vehicle} got stuck at a step and the climb back up to the road: where the road meets the bridge at x = 0 m, the bridge is 0.25 m lower than the road." *(Wording revised 2026-11-22: the vehicle actually stalls on the climb after the step.)* Here x is the approach road's end (`road.start.x` or `road.end.x`).
    - **`stuck`:** neither. "The {vehicle} stopped moving forward for {stallSeconds} s."
  - In every variant, "Why" explains that wheels need grip, and that a vehicle can't climb more than 25% (1 in 4).
  - Fixtures:
    - `steep-road`: on First crossing, road member M2 rises 0.8 m over 1.6 m (50%), so the car stalls at its foot with nothing broken (`slope`). (1 m over 2 m would be over the road's 2 m length limit.) *(Fixture aligned with tests 2026-11-22.)*
    - `step-road`: on First crossing, a deck that starts 0.25 m below the approach road, its first joint at x −0.1. It climbs back to the far bank at exactly 25% (0.25 m over 1 m), so no road member rises more than 25% as built. The car stalls on the climb once the deck sags under it, with nothing broken (`step`). (At 0.3 m the car grounds on the bank's corner and falls instead.) *(Fixture aligned with tests 2026-11-22.)*
- **AC-M9-09** `[Logic]` (§9.1). *Revised 2026-11-22 (decision 4; mechanism first, from the static solver).* **Priority.**
  - When more than one rule matches, the first in the `RuleId` order in Conventions wins.
  - Mechanism comes first because the simulation never reports a `'mechanism'` failure. An unbraced design shows up in the test as a break or a fall, and the card should name the real cause.
  - `vehicle-left-road` is second: when nothing broke, a gap or a tilt is the direct cause.
  - Examples:
    - `square-unbraced` falls with nothing broken, and gets the `mechanism` card rather than `vehicle-left-road`; *(Fixture aligned with tests 2026-11-22.)*
    - `cable-compression`'s first failure, road member M3, is also level and mid-span, but `cable-slack-collapse` wins over `bottom-chord-tension`; *(Fixture aligned with tests 2026-11-22.)*
    - `cable-compression` doesn't get the mechanism card, because the mechanism check treats cables as able to push.

## The cards
- **AC-M9-10** `[Logic]` (§9.1). *Revised 2026-11-22.* **Every card has the same four parts.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* a card keeps What happened, Why and the physics. Its title is new (AC-M23-46), and its fixes go: what to try is AC-M23-42's.
  - *Revised by AC-M13-19 (2026-11-30):* Why is now a plain lead, and the text above (with its key phrases) moves under an expandable "The physics".
  - **What happened:** the facts, from AC-M9-11.
  - **Why:** 2 to 4 sentences, counted by sentence-ending full stops. Each rule's Why contains its key relationship:
  - *Revised 2026-12-30 (M30, the card's new physics sentence; the user agreed), [M30-help.md](M30-help.md):* `buckling` is "The longer a strut is", not "∝ 1/L²" (AC-M30-08).

  | Rule | Must contain |
  |---|---|
  | `buckling` | "The longer a strut is" |
  | `bottom-chord-tension` and `deck-overload` | "÷ depth" (chord force ≈ bending moment ÷ depth). `deck-overload` also mentions "span" |
  | `mechanism` | "triangle" |
  | `anchor-pullout` | "pull-out capacity" |
  | `cable-slack-collapse` | "only pull" |
  | `vehicle-left-road` | "continuous" for the `gap` and `road-end` variants, "tilt" for `tilt` |
  | `vehicle-stalled` | "25%" |

  - **How to think about fixing it:** 2 or 3 options (`card-fix-option`), each with its trade-off, for example "a stiffer material (steel is stronger but heavier and dearer)". None of them is a finished design.
  - **See it** (AC-M9-14).
  - The fix options for the REQUIREMENTS §9.1 rules follow its table. For example, `buckling` offers "shorten it by adding a joint and bracing the middle" and "a stiffer material".
- **AC-M9-11** `[Logic]` (§9.1). *Revised 2026-11-22 (decisions 4, 5 and 9).* **The numbers on a card are right.**
  - Every number on a card matches the `SimResult` (`failure`, or `leftRoad`), rounded as in Conventions.
  - **Member failures:** "What happened" starts "{Material} member {id} failed in {mode} at {u}% of its capacity ({force} kN against {capacity} kN) when the {vehicle}'s front wheels were {p}% across." Under self-weight, the ending is instead "under the bridge's own weight, before the {vehicle} reached the bridge." Fixture: `self-weight-buckle`, in the sandbox with the car: a wood Warren truss only 0.3 m deep, whose top-chord member M20 buckles under its own weight. *(Fixture aligned with tests 2026-11-22.)*
  - **Anchor pull-outs:** "Soil anchor {id} pulled out: the ground had to hold {force} kN but can hold only {capacity} kN ({u}%), when the {vehicle}'s front wheels were {p}% across."
  - **Force Analysis's figure (decision 5):** for member and anchor failures, a second sentence gives the same member's or anchor's utilisation from Force Analysis at the failure position: "Force Analysis, with the {vehicle} in the same place, shows {u2}%." When `u2` is under 100, it adds: "The test can go higher, because the bridge moves and bounces as the {vehicle} drives on."
    - `u2` equals `analyseDesign(level, design, { loadCase: 'vehicle', s }).members[id].utilisation` for a member, or the anchor's reaction ÷ capacity for an anchor, rounded.
    - The sentence is left out when the position is null, or when that analysis is unstable.
  - **Mechanism:** "What happened" lists the free joints, in the solver's order: "Part of your bridge can move without stretching or squashing any member: joints J3 and J4 are free to move."
  - **Left the road:**
    - `gap`: "The road isn't continuous: there's a gap from x = 4 m to x = 6 m, so the {vehicle} {fell into the gap | was left hanging off the edge}."
    - `road-end`: "The road stops at x = 6 m, 2 m short of the far bank, so the {vehicle} {fell into the gap | was left hanging off the edge}." Or "starts 1 m from the near bank" for a road that starts short.
    - `tilt`: "Nothing broke, but the road slopes too steeply for the {vehicle} to drive on where its front wheels were, {p}% across, so it {fell into the gap | was left hanging off the edge}." *(Wording revised 2026-11-22: it covers a slope that was built in as well as one caused by sagging.)*
    - Which ending is used follows the vehicle's final state, as the banner does.
  - **Convoys:** the vehicle named is the one the banner names (the leading vehicle that didn't finish), or `leftRoad.vehicleId` after a vehicle left the road. Fixture: `convoy-pullout`, Soft ground's reference in steel under a car followed by a truck. Soil anchor A1 pulls out, and the card names the car. *(Fixture aligned with tests 2026-11-22.)*
- **AC-M9-12** `[Logic]` (§9.3). *Unchanged.* Explanations need no network connection: there are no `fetch` or `XMLHttpRequest` calls during diagnosis, "Why this works" or the compare view.
- **AC-M9-19** `[Logic]` (§14.2). *New.* **The same failure always gets the same card.**
  - `diagnose` on the same input twice gives deep-equal results, with every string byte-for-byte the same.
  - It uses no randomness and no clock.
  - The diagnosis of a fresh re-run of the test equals the live run's *(revised 2026-12-23, review R1: the replay no longer re-runs the test)*, because its `SimResult`, `leftRoad` included, is the same (AC-M7-02).
  - `diagnose` doesn't change its input: `level`, `design` and `result` are deep-equal before and after.
- **AC-M9-23** `[Logic]` (§14.2). *New.* **It's quick.**
  - For each starter level's reference design and for each rule's fixture, `diagnose` takes under 250 ms in Node (median of 5 runs). So does `whyFacts` for each starter level.
  - For the 200-member `standingWarren()` (AC-M7-14), each takes under 1 s.

## The side panel and See it
- **AC-M9-13** `[Browser]` (§5, §9.1). *Revised 2026-11-22 (decision 8: a side panel that stays open).* **Explain, and the panel on the right.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* replaced by AC-M23-40, 41 and 48: Explain and its side panel are gone. Still true: opening and closing it changes nothing else.
  - *Revised by AC-M13-01 and AC-M13-14 (2026-11-30):* the panel sits in the right rail, and the result panel shrinks to one row while it's open.
  - **Where Explain is:**
    - after every loss, the result panel shows **Explain** (`result-explain`) next to the failure banner. This includes the sandbox and custom levels;
    - the replay bar shows **Explain** (`replay-explain`) inside `replay-explain-slot`, which keeps its width of at least 44 px (AC-M7-11);
    - after a pass, both are hidden, including a pass that's over budget or one in which something broke (decision 7). *Clarified 2026-11-25 (from the M9 build):* Explain is shown only when the run's outcome is a loss. A run that crossed but was over budget broke nothing physical, so it has no Explain either.
  - **The panel:** Explain opens `explain-panel` on the right of the screen.
    - It sits below the HUD and doesn't overlap the HUD, the result panel, the replay bar, the toolbar, the Force Analysis bar or the free body diagram panel. To make room, the result panel and the replay bar take the width left of it.
    - `card-context` reads "About your last test". Once the design has changed since that test, it reads "About your last test (you've changed the design since)".
    - While the panel is open, both Explain buttons show as pressed (`aria-pressed="true"`). Pressing one again does nothing more.
  - **It stays open** (*revised 2026-11-22, decision 14; revised again 2026-11-29, decision 15*):
    - while the replay plays, is scrubbed or stepped, and while you switch between the result panel and the replay, in either direction;
    - after See it (AC-M9-14), in Force Analysis or Build;
    - through every other return to Build that stays on the level: **Back to build**, the replay's **Back to build**, Esc on the result panel, and a tap outside the result panel (*restored 2026-11-29, decision 15*);
      *Revised 2026-12-23 (AC-M19-18):* except while First crossing's guide is showing, when these close it.
    - in Build, including while you edit. `card-context` then notes a changed design.
  - **It closes** with:
    - **Close** (`card-close`);
    - starting a new test with the Test button; *Retry removed 2026-11-22 (M8 play-testing).*
    - leaving the level, which ends the M8 visit: **Level select**, **Next**, the **Levels** button, or the browser's Back button out of Build or the result panel;
    - reloading the page.
  - **Esc and Back keep their meanings.** The panel isn't a screen, and isn't a step in the browser's history.
    - Esc on the replay goes back to the result panel, and on the result panel goes back to Build (AC-M6-06, AC-M7-07). In Build it cancels a placement, clears the selection and clears the focus.
    - Back from the replay goes to the result panel, and keeps the visit (AC-M8-23).
    - Esc and Back close the panel only when they take you out of the level, as above (*revised 2026-11-29, decision 15*: going back to Build no longer closes it). Moving between the replay and the result panel never closes it.
  - **What it changes:** opening and closing the panel changes nothing else. The result, the replay's frame and whether it's playing, the design and `localStorage` all stay as they were.
- **AC-M9-14** `[Browser]` (§4, §9.1). *Revised 2026-11-22 (decision 4: gaps and tilts; decision 8: the panel stays open).* **See it.**
  - *Revised 2026-12-25 (M23, Help me fix it; the user agreed):* See it becomes Open Force Analysis, on Where, and only for a failure Force Analysis can show. Nothing is marked in plain Build any more (AC-M23-45, 48).
  - *Revised by AC-M13-17 (2026-11-30):* See it also zooms to the focus, and its labels don't overlap.
  - **See it** (`card-see-it`) leaves the result panel or the replay as **Back to build** does (AC-M6-13, AC-M7-07), then sets up the target. The panel stays open beside Force Analysis or Build.
  - From Build, with the panel already open, See it sets up the target again.
  - None of this ends an M8 visit.

  | Rule | See it shows |
  |---|---|
  | Member failures (`buckling`, `bottom-chord-tension`, `deck-overload`, and `generic` with a member) | Force Analysis on **Vehicle at position** at the failure position (or **Self-weight** when it's null). The Select tool is on, with the free body diagram of the failed member's more heavily loaded end: the end with the larger sum of member-force sizes in that state, or `member.a` on a tie. Focus: the failed member |
  | `anchor-pullout` | Force Analysis at the failure position, with the anchor's free body diagram. Its reaction arrow is in the danger colour when it's over capacity there (AC-M5-28). Focus: the anchor |
  | `cable-slack-collapse` | Force Analysis on Vehicle at position, at the failure position (or Self-weight). *Revised 2026-11-25 (from the M9 build):* with the cable slack the rest of the truss can't hold its shape, so the analysis is unstable: it shows the message "Structure is unstable — add bracing" (reworded by AC-M13-25, 2026-12-08) with the free joints ringed, and no member forces or free body diagram. Focus: the slack cable. (If the state is stable, as for a design where the cable only shares a joint with the failed member, the free body diagram of that shared joint is shown, with the cable dashed.) |
  | `mechanism` | Force Analysis on Self-weight, with the "Structure is unstable — add bracing" message and the free joints ringed (M4; the message's wording changes in AC-M13-25, 2026-12-08). Focus: the free joints. No free body diagram |
  | `vehicle-left-road`, `gap` and `road-end` | Build, with Force Analysis closed. Focus: a gap line from one side of the gap, or the road's end, to the other. The camera centres on it |
  | `vehicle-left-road`, `tilt` | Build. Focus: the tilted section, which is the road members in `leftRoad.members`. The camera centres on them |
  | `vehicle-stalled` | Build. Focus: the steepest road member (`slope`), a point at the step (`step`), or nothing (`stuck`) |
  | `generic` with no member (a timeout) | Force Analysis on **Worst case**. No focus |

  - *Amended 2026-11-29 (from M9 play-testing)*, decision 18: every row whose target is Build closes Force Analysis, whatever its state before the test. That's `vehicle-left-road` (`gap`, `road-end` and `tilt`) and `vehicle-stalled` (`slope`, `step` and `stuck`). This applies even if Force Analysis was open when you pressed Test, which Back to build would otherwise restore (AC-M6-13). After See it, `getAnalysis().open` is false.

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
  | Soft ground | "It's the First crossing truss, built in wood rather than steel. Wood is light, so most of each anchor's 40 kN grip is left for the truck. The load path is the same: road, diagonals, top chord, then the end diagonals into the anchors." *Revised 2026-11-25: 40 kN, with M10's change to the level file (AC-M10-17).* |
  | River crossing | "Buying the pier gives the bridge a third support, so it becomes two 8 m bridges, each the First crossing truss. For a single vehicle, halving the span roughly halves the force in the chords, so wood is enough even for the truck." |

- **AC-M9-15** `[Browser]` (§9.2). *Revised 2026-11-22: it lives in hint 4, collapsed by default (decision 6).* **"Why this works".**
  - While hint 4's full guide is on, its item shows **Why this works** (`why-toggle`), collapsed. Opening it shows `why-section`:
    - `why-text`: the level's `why`, exactly;
    - `why-fact` items, from the static solver's worst case on the reference:
      - **tension:** "Most tension: {material} member {id}, {force} kN." This is the largest tension any member reaches anywhere in the sweep;
      - **compression:** "Most compression: {material} member {id}, {force} kN.";
      - **utilisation:** "Highest load: member {id} at {u}% of its capacity, with the {vehicle}'s front wheels {p}% across." When the critical item is a soil anchor (AC-M5-28): "soil anchor {id} at {u}% of its pull-out capacity";
      - **reaction:** one per anchor and bought pier at the critical position: "{id} pushes up {fy} kN and {left | right} {fx} kN". The sideways part is left out when it's under 0.05 kN, as at a roller.
  - Every value matches the static solver within the rounding shown (`getWhy().facts[i].value` to 0.05 kN or 0.5%).
  - It's hidden whenever the full guide isn't on, which means it's only seen on an assisted visit (M8). It isn't offered in the sandbox, or on a level without `why`.
- **AC-M9-16** `[Browser]` (§9.2). *Revised 2026-11-22 (the full guide; M8's drawing order).* *Revised 2026-11-24 (M8 decisions 14 and 17)*: the guide is now dashed, in the materials' colours over a dark outline, and drawn on top of your bridge. **The facts are marked on the guide.**
  - While the Why section is open, the members named in the tension, compression and utilisation facts are highlighted on the full guide (`getDrawnOverlay().members[i].highlighted`). For each one:
    - a **solid** (not dashed) halo in #ffd54f is drawn along the member, 6 px wider than its dark outline: 12 px for road and 11 px for other materials (`halo.width`);
    - the halo is drawn at alpha 0.9, under the member's dark outline and dash, so the yellow shows both round the dash and through its gaps;
    - every highlighted member's halo is drawn before any of the guide's dashes, so a halo never covers a neighbouring guide member;
    - the dash and outline are drawn as in AC-M8-13.
  - **A highlighted member that's already matched** gets its full alpha back (0.9, not 0.25) while it's highlighted, so the member a fact names is always clearly visible. `matched` stays true. It fades again when the highlight goes.
  - **Anchors:** a soil anchor named as the highest load is ringed in #ffd54f, 11 px in radius with a 3.5 px line, at alpha 0.9, after the guide's joint rings (`anchors`).
  - Members the facts don't name, and all other guide members, look exactly as in AC-M8-13.
  - Closing the Why section, or hiding the guide, removes the highlights.
  - The guide is still hidden while Force Analysis is open (AC-M8-13).
- **AC-M9-17** `[Browser]` (§9.2). *Revised 2026-11-22 (decisions 1 and 2: a split screen; your design as it is now).* **Compare with my design.**
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* the load cases read Just its own weight, Vehicle in one place and Whole crossing (AC-M33-01).
  - *Revised by AC-M13-18 (2026-11-30):* each pane is framed on its own bridge, rows highlight their member, and the materials line gains a pier clause.
  - **Opening it:** **Compare with my design** (`why-compare`) opens `compare-view` in place of the main canvas. *Revised 2026-11-29:* the button is in hint 4's button row, next to Load into editor and Why this works, so it's easy to find without opening the Why section.
    - The left pane (`data-side="mine"`) shows "Your design": the design in the editor now.
    - The right pane (`data-side="solution"`) shows "The solution": the level's reference, with its piers bought.
    - If the explanation panel is open, the split uses the width left of it.
  - **Drawing:** each pane draws the level's terrain and its design in Force Analysis colours, under the same load case: tension blue, compression red, slack cables dashed (M4), using the colours `getAnalysis().members` would give for that design alone.
    - For **Vehicle at position** and **Worst case**, each pane draws the vehicle.
    - An unstable design is drawn plainly, with its free joints ringed.
  - **The shared controls:** Force Analysis's bar stays above the split (`load-case`, `vehicle-position` and the explainer), and it drives both panes. Force Analysis opens for this if it was closed.
    - **Self-weight:** no vehicle.
    - **Vehicle at position:** the slider sets your design's position, as in Force Analysis. The solution's vehicle is placed so its front wheels are at the same x (`panes[i].vehicle.frontX` equal within 1 mm), clamped to its own deck.
    - **Worst case:** each pane uses its own critical position, named in its figures.
    - Changing the load case or the slider updates both panes in the same frame.
  - **Figures** under each pane (`compare-row`):
    - cost;
    - number of members;
    - the highest utilisation (member or soil anchor, and %);
    - the most tension and the most compression (member and kN);
    - each anchor's reaction.

    An unstable design shows "Unstable — add bracing" in place of its figures. The figures match the static solver for that design and position, as in AC-M9-15.
  - **Where your materials differ** (*Amended 2026-11-29 (from M9 play-testing)*, decision 17):
    - **Which members count:** a member of your design differs when it sits in the same place as a member of the solution but is made of a different material. "The same place" is defined as in M8's matching (AC-M8-13): both end positions within 0.01 m, in either order. Bought piers count as anchors, at the pier's top.
    - **The line** (`compare-material-diff`) sits above the two panes, under Force Analysis's bar. It's one or two sentences.
    - **The first sentence:**
      - with differences, one clause per pair of materials, in descending order of count (ties in the order road, wood, steel, cable of your material), joined by "; ". The first clause is "{n} member uses {yours} where the solution uses {theirs}" (n = 1) or "{n} members use {yours} where the solution uses {theirs}". Later clauses are "{n} uses {yours} where it uses {theirs}" or "{n} use …". It ends with a full stop. Material names are lower case, as in `MATERIALS[id].name`. For example: "3 members use steel where the solution uses wood; 1 uses wood where it uses steel."
      - with no differences, but at least one member in the same place: "Your members that match the solution's use the same materials."
      - with no member in the same place at all: "None of your members is in the same place as one of the solution's."
    - **The second sentence** gives the cost difference, your design's cost minus the solution's, with piers included and in whole dollars: "Your design costs $640 more.", "Your design costs $640 less.", or "Your design costs the same as the solution."
    - The line is always shown while the compare view is open. Even when the materials all match, the cost difference is worth seeing, and a hidden line would leave you wondering whether it had been checked.
    - **Highlights:** each differing member is highlighted in both panes: your member in "Your design" and its counterpart in "The solution". The highlight is a solid #ffd54f line, 10 px wider than the member, drawn under it, as Force Analysis's highlight (M4). It's drawn whatever the load case, and on an unstable design too.
    - **What `getCompare()` reports:**
      - `materialDiffs: { yours: string; solution: string; yourMaterial: string; solutionMaterial: string }[]`, in your design's member order;
      - `costDifference: number` (yours minus the solution's, in $);
      - `materialLine: string`, the line's text;
      - each pane gains `highlighted: string[]`: the IDs of its highlighted members.
    - These depend only on the two designs, not on the load case or the slider, and they're worked out when the compare view opens.
  - **Cameras:** both panes start fitted to the build area, at the same zoom. Panning or zooming either pane moves both the same way, so the same place stays side by side. Mouse, trackpad, keys and two-finger gestures all work, as in M2 and M12.
  - **No editing:** nothing in the compare view edits your design. The toolbar's editing controls are disabled while it's open.
  - **Close** (`compare-close`) returns to the main canvas, with Force Analysis and the camera as they were before. The compare view also closes when you start a test, leave the level, or hide the full guide.
  - *Clarified 2026-11-25 (from the M9 build):* while it's open, the editing controls are disabled but **Test** stays enabled, and starting a test closes it. Closing it folds "Why this works" back up. The vehicle-position slider is shown in the compare view in every load case.

## Around the game, saved data and touch
- **AC-M9-21** `[Browser]` (M12). *New; revised 2026-11-22 (decision 10: iPad landscape only).* **Explanations by touch, in iPad landscape.**
  - *Revised by AC-M13-01 (2026-11-30):* panel places come from the fixed layout.
  - **In iPad landscape** (1024 × 768, DPR 2), each of these meets the 44 × 44 px rule and isn't cut off:
    - `result-explain` and `replay-explain`;
    - `card-see-it` and `card-close`;
    - `why-toggle` and `why-compare`;
    - `compare-close`.
  - **The side panel:**
    - it's at least 280 px wide and fits the screen's height; if its text is longer, it scrolls, and its buttons can still be reached;
    - with the panel open, the replay's scrubber track is still at least 300 px long (AC-M7-13);
    - the result panel, the replay bar, the HUD and Force Analysis's bar and free body diagram panel don't overlap it.
  - **The compare view** may be cramped (decision 1). Each pane is at least 300 px wide. Two-finger pan and pinch zoom work in either pane, and its figures may scroll.
  - See it's free body diagram can be reached by touch.
  - **iPad portrait** (768 × 1024) isn't a target for M9 (decision 10). Panels may need panning or scrolling there, but nothing may crash or stop working.
  - **Laptop and desktop** stay fully supported. At 1280 × 800 and 1920 × 1080, the same no-overlap rules hold.
- **AC-M9-22** `[Browser]` (§2, §11). *New.* **Nothing is saved, and nothing else changes.**
  - Explain, the side panel, See it, the Why section and the compare view leave `localStorage` exactly as it was. Every key and value is unchanged.
  - Reloading with the side panel or the compare view open opens the game as after any reload, with neither open and no error.
  - There's no saved data to upgrade.
  - Levels without `why` (v1, or v2 from before M9) still load, and simply have no "Why this works".
  - None of this ends a visit, and none of it changes whether a pass is assisted, or the stars (M8). Opening the Why section or the compare view isn't a separate assisted step, because both need the full guide to be on.

## Selling a pier with the Select tool (added 2026-11-29, from M9 play-testing)
- **AC-M9-24** `[Browser]` (§3, §7.1). *New (decision 16).* **Select a bought pier, then Delete sells it.**
  - *Revised 2026-12-26 (M23, the toolbar; the user agreed), [M23-toolbar.md](M23-toolbar.md), from the build of that slice:* a picked pier is purple, not amber (AC-M23-81).
  - *Revised by AC-M13-09 (2026-11-30):* the sold message says "The pier was sold…", and Delete reads "Sell pier ($1,500)" while a pier is selected.
  - **Why this is an M9 criterion, not an amendment to AC-M6-04:** M6 is done, so a new test of AC-M6-04 would block CI until the build caught up. M9 is in progress, so its new tests are reported without blocking (TESTING.md §3). AC-M6-04 points here.
  - **Selecting it:** with the Select tool, a click or tap inside a **bought** pier's block selects the pier. The block is the slot's rectangle, x ± 0.5 m from `bottomY` up to `y`, as drawn.
    - The click or tap must be away from any joint and member. As before, a joint within the AC-M12-03 joint radius wins first, then a member within the member radius. So the pier's top, which is an anchor, is still selected as a joint, and that can't be deleted.
    - `getEditor().selection` is `{ kind: 'pier', id }` (for example `{ kind: 'pier', id: 'P1' }`). The test hook's selection type gains `'pier'`.
    - **Highlight:** the pier block is outlined in the selection colour #ffb300, 3 px wide, drawn over the filled pier.
    - **An unbought slot can't be selected.** With the Select tool, a click or tap on its dashed outline selects nothing and buys nothing, the same as a tap on empty space.
    - On touch, tapping anywhere on the block selects it. The block is at least 1 m wide on screen, so the 44 px rule doesn't apply to it.
    - Esc, a tap on empty space, or selecting something else clears the selection, as for members and joints.
  - **Selling it:** with the pier selected, **Delete** (the Delete or Backspace key, or the toolbar's `delete` button, which is enabled) sells it with `Editor.sellPier`. That removes the pier and every member attached to it, plus any joints left with no member, as **one** undo step.
    - The cost display drops by the pier's cost and the members' cost, and the selection is cleared.
    - **Undo once** brings back the pier, those members and those joints, deep-equal to before. **Redo** sells it again.
  - **The message** after selling, both with Delete and with the Build tool's tap:
    - "Pier P1 sold. Undo brings it back." when no members were attached;
    - "Pier P1 sold, with 1 member attached to it. Undo brings them back." for one member;
    - "Pier P1 sold, with 4 members attached to it. Undo brings them back." for several.
  - **The Build tool's tap to buy and sell is unchanged** (AC-M6-04), apart from the message above.
  - **When it can't be selected:** selecting and selling are disabled in Test mode, on the result panel and in the replay, like the other Build tools.
  - **It fits M8:**
    - selling is an edit, so the design is saved as the last design (AC-M6-15);
    - if no members are left, the origin becomes your own (AC-M8-07);
    - the visit doesn't end (AC-M8-23).
  - *Revised 2026-12-16 (M16 pier placement): a bought pier's block reaches the bed; below the build area the wider tap area applies (AC-M16-11). `m09/pier-select.spec.ts` loads the frozen River crossing.*
  - *Revised 2026-12-22 (M19a Editing, approved by the user; [M19-usability.md](M19-usability.md)):* selecting a pier and pressing Delete or Backspace still sells it; the toolbar's "Sell pier ($1,500)" label is gone with the Delete button. Erase also sells a bought pier with a tap (AC-M19-01).
  - *Revised 2026-12-24 (M23; the user agreed): selecting a bought pier also shows its card (AC-M23-08).*

## Implementation tests expected
- **Unit:**
  - each rule's `matches` and variants, using small hand-built contexts, including the boundary cases (level within 1%, the middle third's edges, steps of exactly 0.05 m, cables that are slack but where the design stays stable);
  - the priority order;
  - each card's text and number formatting;
  - converting the failure position to the slider value;
  - road continuity, finding the gap, and the road's ends;
  - recording `leftRoad` in the simulation;
  - `whyFacts`, `compareFigures` and the `why` schema.
- **Integration:**
  - the fixture runs → `diagnose` → the card;
  - See it → Force Analysis's state (`AnalysisView`, the builder's selection, the focus);
  - the side panel staying open across the result panel, the replay and Build, and closing when the visit ends;
  - Esc and Back with the panel open;
  - the reference → the static solver → `whyFacts` → the highlights on the guide;
  - the split screen following the load case, the slider and the linked cameras;
  - the materials line: the clause grouping, the singular and plural forms, the zero cases, the cost sentence and the highlights (AC-M9-17, amended 2026-11-29);
  - selecting and selling a pier with the Select tool, then undo and redo (AC-M9-24).
- **E2E:**
  - **WF-07** (learn from failure), extended:
    1. A wood bridge fails under the truck.
    2. The replay jumps to the failure.
    3. Explain in the replay bar opens the side panel with the right card.
    4. Step and scrub with the panel open.
    5. See it opens Force Analysis on the failed member's joint at the failure position, with the panel still open.
    6. Strengthen the bridge and pass.
  - **WF-08** (getting help), extended: on hint 4, open Why this works, check the facts and highlights, then open the compare view and change the load case.
  - **WF-02** (analyse while building), extended: Explain then See it from the result panel lands in Force Analysis, and editing the design clears the focus and updates `card-context`.

## Manual sign-off
Use the single-file build on your laptop, then the iPad in landscape when one is available, and look out for the following.

**The cards**
- [ ] Break a bridge in each of these ways:
  - a long strut buckling;
  - an anchor pulling out on Soft ground;
  - an unbraced square;
  - a gap in the road;
  - a road that stops short;
  - a too-steep road;
  - a cable doing a strut's job.

  Each card is understandable without outside help, and its Why is no more than about 4 sentences.
- [ ] After reading a card, you know what to try next, but the card hasn't simply given you the answer.
- [ ] The line comparing the test's figure with Force Analysis's (for example 105% in the test, 92% in Force Analysis) helps rather than confuses.
- [ ] The unbraced square gets the "mechanism" card, not a card about whichever member happened to snap.

**The side panel**
- [ ] Reading the card while scrubbing and stepping the replay works well: you can watch the member at its highest stress with the explanation beside it.
- [ ] Esc and Back still do what you expect, and never close the panel by surprise. Close is easy to find.
- [ ] *Added 2026-11-29 (decision 15):* after Back to build (or Esc, or a tap outside the result panel), the panel is still there while you fix the bridge, and Close or a new test puts it away.
- [ ] The panel doesn't hide the part of the bridge that matters. The result panel and replay bar still fit beside it.

**See it**
- [ ] See it lands where you'd look: the right joint's free body diagram, with the vehicle where it was, and the member or anchor highlighted.
- [ ] For a gap, the road's end, a tilted section or a step, the highlight on the bridge makes the problem obvious.

**"Why this works" and the compare view**
- [ ] The "Why this works" text for each starter level reads well and is correct. The facts make sense next to the highlighted members on the guide.
- [ ] *Revised 2026-11-24 (M8 decisions 14 and 17):* the yellow halo makes the named members stand out on the dashed, material-coloured guide, including ones you've already built, and the guide still doesn't hide a See it highlight.
- [ ] *Added 2026-11-29 (decision 17):* the materials line reads naturally (try one difference, several, and none), the cost difference is right, and the highlighted members are easy to spot in both panes.
- [ ] The split screen makes the difference between your design and the solution clear. Changing the load case or the slider moves both, and panning keeps the same place side by side.

**On the iPad, in landscape (with M12's checks)**
- [ ] Explain, the side panel, See it, the Why section and the compare view all work by touch. The compare view is cramped but usable with panning.

**Piers** (*added 2026-11-29*)
- [ ] On River crossing, buy the pier, build onto it, then select the pier block with the Select tool and press Delete. The pier and its members go, the message says so, and one Undo brings them all back.
- [ ] See it for a gap or a step closes Force Analysis even when it was open before the test.

## Later (not in M9)
- "Ask why" with an LLM (§9.3).
- Cards for passes in which something broke.
- Several cards when several things went wrong.
- Saving the last failed design per level for comparing.
- Fitting M9's panels and the compare view to iPad portrait.
