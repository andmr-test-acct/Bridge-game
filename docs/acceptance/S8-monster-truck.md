# S8: the monster truck (sandbox only)

**Draft for your approval · 2026-12-26 · one slice, one PR.** Nothing here is approved yet. Your request (2026-12-26): one more vehicle, a monster truck, a bit lighter or a bit heavier than the heavy truck but otherwise working the same, sandbox only, before the play-test. Order: after S7a, before rock fall (S9). Backlog row: REQUIREMENTS.md "More vehicles and loads" ("to be more than 'a heavier truck' each needs its own axle pattern"). Look: the design handoff [docs/design/monster-truck.md](../design/monster-truck.md) on `codex/monster-truck-concepts` `03c87ec`, **the Crusher–Rampage hybrid, chosen by you on 2026-12-26**.

You can pick a **Monster truck** wherever the sandbox lets you pick a vehicle. It's a bit heavier than the heavy truck, on two big wheels close together, so it presses harder on a short stretch of road. Some bridges that carry the heavy truck can't carry it. It never appears on a campaign level.

- **Main lane** (their conditions, 2026-12-26, built in below): it touches a core table (`src/core/vehicles.ts`), so its PR gets the **full CI run** (docs/TESTING.md §7). The label is checked in the new two-row toolbar, so the build sits on `codex/toolbar-build` (`e0606c2`) or on `main` after that merges.
- **Separate from S5's monster** (the disaster). The handoff says so too.

**In:** the vehicle in the table and the sandbox's choice; its weight and axles (probed); never on campaign levels; its look (the chosen hybrid) and colour checks; where you can pick it; the dated revisions of tests that list the exact choices.

**Out:** campaign challenges with it (backlog); a different speed, sound or handling; any change to the existing vehicles.

## Your decisions this rests on

- 2026-12-26: a monster truck, sandbox only, a bit lighter or heavier than the heavy truck, otherwise the same; a size raise decided with the main lane (the truck guessed at about 1,000 bytes).
- 2026-12-26: the look is the **Crusher–Rampage hybrid**: Crusher's pickup (open bed, one lightning bolt on the door) on Rampage's raised suspension (two short angled shocks, crossed links, daylight between them), mint body `#72ffb6`, pale bolt `#f6ffcc`, and the shared ink `#1e1b2e`, windows `#9fe6ff`, trim `#fff4e0`, tyres `#2a2738` and hubs `#e8e6f0`. Drawing reference about **5.5 × 3.65 m**, two equal tyres each about 55% of the height.
- M14's rules (brief §1.4, §1.6 rule C4; AC-M14-09 and 10): one body colour per type; at least ΔE2000 18 from the reserved colours, 15 from building feedback and 20 between types; wheels drawn exactly where the physics puts them.

## Settled in this draft (each with a question at the end)

| Topic | Recommended | Question |
|---|---|---|
| Lighter or heavier | **Heavier: 8,200 kg** (the heavy truck is 7,200) | 1 |
| Axles | **Two, 3.5 m apart, half the weight on each**, to match the chosen look's two wheels | 2 |
| Name and label | "Monster truck", shown as "Monster truck (8.2 t)" | 3 |
| Where you pick it | Free build, your saved bridges in Build, and Destroy it's Edit (its traffic then uses it) | (none; it's wherever the picker is today) |
| Sandbox scenery | The chosen mint is closer to the Sandbox site's green hills than any vehicle is to its scenery today; keep it and check in play-test | 4 |
| Size limit | 1,500 bytes | 5 |

## Conventions (the interfaces the tests rely on)

- **`src/core/vehicles.ts`** (the main lane's conditions a, b and e):
  - `VEHICLE_IDS` gains `'monster-truck'` **at the end**: `car, truck, heavy-truck, locomotive, wagon, monster-truck`.
  - `ROAD_VEHICLE_IDS` **stays** `car, truck, heavy-truck` (AC-M18-22 and the M14 look tests read it).
  - `VEHICLES['monster-truck']` = `{ id: 'monster-truck', name: 'Monster truck', mass: 8200, axles: [{ offset: 0, share: 0.5 }, { offset: 3.5, share: 0.5 }] }`.
  - `VEHICLE_CHOICES` puts `'monster-truck'` **straight after `'heavy-truck'`**, so the train stays last (AC-M18-23): `car, truck, heavy-truck, monster-truck, truck-convoy, train`.
  - The existing vehicles' mass, axles and looks don't change, so every determinism fingerprint stays the same.
- **`src/render/vehicle-looks.ts`:** `VEHICLE_LOOKS['monster-truck']` with `body: '#72ffb6'`, `pattern: { kind: 'bolt', colour: '#f6ffcc' }` (`VehiclePatternKind` gains `'bolt'`), the shared trim, windows, wheel and hub, and `lengthM`, `heightM`, `frontOverhangM` and `wheelRadiusM` from the handoff (about 5.5, 3.65, 1.0 and 1.0; the build's drawing decides the exact figures, and the tests read them from the table).
- **`src/render/vehicle-draw.ts`:** a `monster` drawing beside `heavy`, chosen by `dv.type === 'monster-truck'`.
- **No level changes.** No pack level lists it in `vehicles`. No test ID changes: the picker stays `vehicle-picker`, with the new option's value `monster-truck`.

## Criteria

- **AC-S8-01** `[Logic]` **The vehicle and the choice.**
  - `VEHICLE_IDS`, `ROAD_VEHICLE_IDS`, `VEHICLES['monster-truck']` and `VEHICLE_CHOICES` are exactly as in Conventions. Shares sum to 1; `wheelbase` is 3.5 m.
  - `vehicleChoiceLabel('monster-truck')` is "Monster truck (8.2 t)". `choiceVehicles('monster-truck')` is `['monster-truck']`, and `vehicleChoiceOf(['monster-truck'])` is `'monster-truck'`. `isVehicleChoice` and `isVehicleId` accept it.
  - `vehicleWord('monster-truck')` is "monster truck"; axle labels read "Monster truck, front axle" and "Monster truck, rear axle". So a fall reads "The monster truck fell into the gap." and S3's event words say "while the bridge was carrying the monster truck".
  - The car, truck, heavy truck, locomotive and wagon entries, their labels and every message about them are unchanged (the M5, M9, M13 and M18 text fixtures pass).

- **AC-S8-02** `[Logic]` **Never on a campaign level; campaign results can't change** (condition d).
  - **Guard:** no level in `PACKS` (main and world) lists `'monster-truck'` in `vehicles`, and none has `vehicleChoice: true`. So the picker never shows on a campaign level, and the truck can't reach scoring, stars, badges, hints, the margin check or the optimiser.
  - Every level's hash, every reference's outcome and every determinism fingerprint (`hashes*.json`) is unchanged.
  - A save with `rules.vehicle: 'monster-truck'` round-trips (S1's `scenario.test.ts` loops over `VEHICLE_CHOICES`, so it covers this with no change).
  - *Checked 2026-12-26:* `vehicleChoice: true` is set only on `DEFAULT_LEVEL` (`src/core/level.ts`) and by `SandboxStore.open` for saves (`src/sandbox/store.ts` line 132, S4 build); the campaign's progress storage doesn't store a vehicle (`src/storage/`).

- **AC-S8-03** `[Logic]` **How it loads a bridge** (determinism kept). On the two heavy-truck levels' references, with the level's own vehicle replaced by the monster truck:
  - **The canyon's reference falls** (`vehicle_fell`), where the heavy truck crosses.
  - **Heavy river's reference holds** (`reached_goal`).
  - **The starter falls**, as it does for the truck and heavy truck.
  - Each run twice gives the same result, bit for bit.
  - *Probed 2026-12-26:* `npm run probe -- the-canyon --heavier 1.1` → "win (reached_goal) after 10.52 s"; `--heavier 1.2` → "lose (vehicle_fell) after 2.98 s … first failure: M37 (wood) buckling at 100%". `npm run probe -- heavy-river --heavier 1.2` → "win … after 9.17 s"; `--heavier 1.3` → "lose … first failure: M18 (wood) tension at 100%". `--heavier 0.9` → both win. (This scales the heavy truck, three axles.)
  - *Probed 2026-12-26 (scratch script using the probe's own `createSimulation` and `runUntilDone`, since the probe can't change axles):* two axles 3.5 m apart, half each: the canyon holds at 7.9 t and falls from 8.0 t; Heavy river holds to 8.3 t and falls at 8.4 t. **At 8.2 t:** the canyon "lose vehicle_fell" at 2.87 s, Heavy river "win reached_goal" at 8.5 s, the same on a second run; the starter "lose vehicle_fell".
  - **The margin is narrow:** 8.2 t sits about 0.2 t inside each threshold. Nothing existing changes, so the result holds unless the physics changes; if a later physics change flips it, this test says so and the weight is probed again (with your agreement).
  - *Probed 2026-12-26:* across the 12 main and world references, with the heavy truck in place of each level's vehicle, only the canyon and Heavy river hold it (`--level-file` copies, `--heavier 1.0`). So the monster truck falls on every other reference, as the heavy truck already does.

- **AC-S8-04** `[Browser]` **Picking it in the sandbox.**
  - **Free build** and **your saved bridges in Build:** the picker lists "Monster truck (8.2 t)" after "Heavy truck (7.2 t)". Test drives it; `getSim()` lists `["monster-truck"]`.
  - **Destroy it:** in Edit, the same picker offers it; Shake it! then sends it as traffic. A saved bridge keeps it as its vehicle and reopens with it (AC-S1-17), in Build and in Destroy it, and after a reload.
  - **Not on a campaign level:** the picker isn't shown (as today).
  - **Fits:** the label fits the picker in the new two-row toolbar at 1024 × 768 touch, 1280 × 720 and 1366 × 768, with S1's wide test font, without moving other controls (condition f). *To be measured* on `codex/toolbar-build` `e0606c2`: today's longest label is "Two trucks (convoy)" (19 characters); this is 21.
  - **In view:** in Test, the replay and Destroy it, the whole truck stays in view, and at 3.65 m (a metre taller than the trucks) the framing, any label drawn over it and a truck fallen into the gap are all checked at 1024 × 768 (the main lane's point 3). AC-S4-09's "the vehicle fully in view between the strip and the dock" holds for it on the starter.

- **AC-S8-05** `[Logic]` + `[Browser]` **Its look: the chosen hybrid, drawn in code.**
  - **Shape** (from the handoff): a right-facing pickup with an open bed, a sloped windscreen and one bolt across the door, on raised suspension with two short angled shocks and crossed links, and two equal tyres with a few broad tread blocks and plain round hubs. No tail fin or roll cage. Flat Canvas shapes, outlined in the shared ink; no image file. The bolt has a thin ink edge if it disappears against the mint *(check in play-test)*.
  - **Wheels where the physics puts them:** tyre centres above the two axles, 3.5 m apart, and the body tilts with them (AC-M14-10). Drawn behind the bridge's pieces in today's order, so members stay visible.
  - **Colours, its own test** (AC-M14-09's rules loop over `ROAD_VEHICLE_IDS`, which stays as it is, so S8 adds the same checks for this truck, by the same method):
    - body and bolt at least ΔE2000 **18** from brief §1.1's reserved colours, the material fills and the road's guide dash (Force Analysis ramps sampled as the M14 test does);
    - at least **15** from the building-feedback colours;
    - at least **20** from every colour of the car, truck, heavy truck **and the train** (`#446655`, `#2f483c`);
    - with deuteranopia and protanopia simulated (Machado, full), at least 20 from the other types, or else a different pattern kind and at least 1.5 m difference in length.
    - *Checked 2026-12-26:* the handoff reports, by the M14 test's method at `706284f`: mint 24.70 reserved, 17.11 feedback, 29.12 road vehicles; bolt 19.90, 28.53, 36.10; both clear 20 under both simulations. Against the train (`deltaE2000` from `src/render/looks.ts`): mint 44.3 and 58.2, bolt 46.9 and 60.1.
  - **Readable at game scale:** views are drawn at about 18 to 68 px a metre (AC-M14's framing probes), so the truck is about 100 to 370 px long. At the smallest, the bolt and the gap above the tyres can still be seen *(check in play-test)*.
  - **`[Browser]`:** the hook's `drawnVehicles` reports type `monster-truck`, body `#72ffb6` and its wheel points on the physics' wheels, in the test, ghost, Force Analysis and compare looks.

- **AC-S8-06** `[Build]` **Small.** This slice adds at most **1,500 bytes** to the single file over its merge base (question 5), measured as in AC-S3-10.
  - The file stays within the overall limit in force when it merges.
  - **Evidence:** the table entries are about 200 bytes; the heavy truck's drawing (`heavy()`, 28 lines in `src/render/vehicle-draw.ts`) is the nearest match, and the hybrid adds shocks, links and a bolt; so 900 to 1,300 (*estimate*; not measured).

- **AC-S8-07** `[Manual]` **You play it,** on a laptop and a real iPad in landscape:
  - Pick the monster truck in free build. Does it look like a monster truck, and can you tell it from the other trucks at a glance, also behind a busy truss?
  - Can you see it clearly against the Sandbox site's green hills and grass (question 4)?
  - Drive it over one of your heavy-truck bridges. Does "a bit heavier" feel right?
  - Shake one of your bridges with it in Destroy it. Is the end card's wording right?
  - Check the label in the toolbar on the iPad.

## Approved criteria this touches (each needs your yes, dated)

Each note says "*Revised YYYY-MM-DD (S8: the monster truck; applies from the S8 build, whose tests are in `tests/s8-updates/`; the user agreed)*" (condition c).

| Criterion | Change | Its test |
|---|---|---|
| AC-M5-20 | The sandbox picker offers **six** choices: Car, Truck, Heavy truck, **Monster truck (8.2 t)**, Two trucks, Train. It still starts on the car | `m05/vehicle-picker.spec.ts` lines 32 to 38: the title's "five", and both option lists |
| AC-M18-22 | `VEHICLE_IDS` ends with `monster-truck`; `ROAD_VEHICLE_IDS` unchanged | `m18/train.test.ts` line 51 |
| AC-M18-23 | The sandbox's choices are car, truck, heavy-truck, **monster-truck**, truck-convoy, train; the train is still last | `m18/train.test.ts` line 206 |

- **Unit test** `tests/unit/core/vehicles.test.ts` lines 7 and 15 list every choice and label: updated in the build PR itself (unit tests aren't approved acceptance tests).
- **Not changed:** AC-M14-09 and 10 (they loop over `ROAD_VEHICLE_IDS`); AC-M14's effect colours; every campaign criterion.

## How the earlier tests change without turning `main` red

As S4 did: **`tests/s8-updates/earlier-tests.patch`** in the tests PR, with a README; the build PR applies it in its own commit and deletes the folder.

## Implementation tests expected

- **Logic (Vitest):** AC-S8-01 (the table, labels, words); AC-S8-02 (the guard over `PACKS`, hashes and fingerprints unchanged); AC-S8-03 (three runs, each twice; under 3 s in all); AC-S8-05's colour rules.
- **Browser (Playwright, fake clock):** AC-S8-04 (free build, a saved bridge with reload, Destroy it's Edit and traffic, campaign without the picker, label fit at three sizes, framing at 1024 × 768); AC-S8-05's drawn vehicle.
- **Build:** AC-S8-06.

*CI time budget:* about **3 minutes** of new tests: about 6 browser tests at 15 to 30 s, and logic tests of a few seconds. The full CI run it needs (condition g) is the usual ready run.

## Re-tests

Full CI (a core table). In particular M5 (the picker), M14 (vehicle looks and drawing), M18 (the train), S1 (saves with each vehicle), S4 (Destroy it's traffic and framing), determinism.

## Questions for you

Recommendations first. You can answer in one line, such as "all as recommended".

1. **Heavier, at 8,200 kg** (a seventh more than the heavy truck)? *Recommend yes.* The probes show it gives a new result without felling everything: of the two bridges built for the heavy truck, the canyon's falls under it and Heavy river's holds. **Lighter** gives nothing new: at 6,500 to 6,800 kg it crosses both heavy-truck bridges and even First crossing's car bridge, so it would be "the easier heavy truck", and a lighter monster truck may surprise you. **Only 10% heavier** (7,900 kg) changes nothing visible: every reference is built to carry 10% more than its vehicle.
2. **Two axles, 3.5 m apart, half the weight on each?** *Recommend yes.* The look you chose has two big wheels, and wheels must be drawn where the physics puts them. It also makes it more than "a heavier truck" (the backlog's point): its weight sits on a shorter stretch of road. The other option keeps the heavy truck's three axles (0, 4 and 5.5 m) at about 8,500 kg (the canyon falls from 8,300, Heavy river from 8,800, probed); it then needs a third wheel and a body over 7 m long, unlike the chosen design.
3. **Call it "Monster truck"**, shown as "Monster truck (8.2 t)"? *Recommend yes,* your word. It sits beside S5's monster in Destroy it, but one is a vehicle in the picker and the other a disaster, so they shouldn't be confused. If the label doesn't fit the toolbar on the iPad, the fallback is "Monster (8.2 t)".
4. **Keep the chosen mint, and check it against the Sandbox site's scenery in play-test?** *Recommend yes.* By ΔE2000, the mint is 12.3 from the Sandbox site's nearer hills (`near` `#9fd39a`, its default "meadow-morning" look) and 16.5 from its grass (`cap` `#5ccf3f`); the heavy truck's lowest there is 17.0 (against the horizon trees). There's no rule for vehicles against scenery, and the ink outline carries readability, as it does for members. If it sinks into the hills in play-test, the designer adjusts the mint; I haven't proposed a colour.
5. **This slice's own limit of 1,500 bytes?** *Recommend yes:* about 1,000 expected, with room for the suspension drawing. The other option is 1,000, which may force a simpler drawing.
