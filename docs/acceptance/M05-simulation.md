# M5: Dynamic Simulation, Acceptance Criteria

**Status:** **Done**, signed off on 2026-11-21. All 27 criteria pass, including AC-M5-20 to AC-M5-27, which were added after play-testing. AC-M5-28 and 29 were added and approved on 2026-11-21, from M7 play-testing.
**Goal:** Test mode. The bridge is simulated deterministically, with members that break, cables that go slack, anchors that can pull out, vehicles, live stress colours and a complete `SimResult` (§5, §13).

**Conventions used by the tests:** these details aren't fixed by the criteria themselves. The full interfaces are in the headers of the test files in `tests/acceptance/m05/`.
- **Simulation:** `new Simulation(model, options)` takes the same truss model as the static solver, and `createSimulation(level, design, options)` builds one from a level and a design. It advances in fixed 1/60 s frames with `step()`, and `runUntilDone()` runs until there is an outcome. Tests can read node positions and velocities, member forces, support reactions and the vehicles' wheels.
- **Gradual loads:** test loads can ramp up over `ramp` seconds, so a load isn't applied all at once. A sudden load would overshoot to roughly twice its value.
- **Supports:**
  - pins and rocks hold;
  - a roller holds only vertically;
  - a support restrained in x only, with no `y`, holds only horizontally, which keeps a test strut upright.
- **Breaking:** a member breaks when its force goes past its capacity. Compression capacity includes buckling, as in M4. A soil anchor comes loose when the size of its reaction goes past its capacity.
- **Vehicles:**
  - each starts with its front axle 1 m before the deck and drives at its set speed (3 m/s by default);
  - it **finishes** when its rearmost wheel is 1 m past the end of the deck;
  - it has **fallen** when it leaves the road, and then hangs off the edge or falls (AC-M5-23);
  - it cannot climb road steeper than 25%;
  - approach roads continue level from each end of the deck;
  - convoy vehicles start 3 m apart.
- **Where the road meets the banks:** for a level, the approach roads end at its leftmost and rightmost anchors (the higher one where two share an x), so a deck that stops short of the far bank drops the vehicle. Levels define their approaches properly in M6.
- **Starting state:** the run starts from the static solution for the loads present at time 0, so a bridge that holds statically doesn't get a "drop" shock from gravity being switched on.
- **Rollers** slide freely, but one that slides more than 0.5 m (which only happens in a collapse) has run off its bearing and stops holding its joint.
- **Load modifiers:** `{ id, forces(nodes, time) }` returns extra node loads. The static solver applies them at time 0, and the simulation applies them every substep. (The AC-M5-07 cable test uses one to push the joint toward the anchor until the cable is just slack, then ramp the pull up. A constant push sent the 8 kg joint tens of metres away, and snapping back would rightly break any cable.)
- **Stress colours:** members are banded `ok` below 60% utilisation, `warn` from 60% to 90%, and `danger` above 90%.
- **UI hooks for tests** (`data-testid`): `test-start`, `sim-pause`, `sim-play`, `sim-slowmo` and `sim-reset`. The test hook adds `getSim()`.

## Core physics
- **AC-M5-01** `[Logic]` (§14.2). Running the same design and seed twice gives exactly identical (bit-for-bit) joint positions at every frame for 30 s of simulated time.
- **AC-M5-02** `[Logic]` (§15). The `warren-6` fixture settles under its own weight within 10 s of simulated time. After that, the force in every member that carries more than 5% of the largest force is within 10% of the static solver's result.
- **AC-M5-03** `[Logic]`. With damping turned off, a joint with no support falls 4.905 m in 1.0 s, within 2%.
- **AC-M5-04** `[Logic]` (§5). A stable fixture left at rest for 60 s of simulated time shows no `NaN` values, and no joint moves faster than 0.01 m/s at the end.

## Breaking and supports
- **AC-M5-05** `[Logic]` (§5). A member loaded in tension to 95% of its capacity holds for 5 s. The same member loaded to 105% breaks, and the time it broke is recorded.
- **AC-M5-06** `[Logic]` (§5). A long strut loaded in compression to 95% of its *buckling* capacity holds, and loaded to 105% it breaks with `mode: 'buckling'`. A short strut that fails by crushing is recorded with `mode: 'compression'`.
- **AC-M5-07** `[Logic]` (§5). A cable under compression goes slack: its force is 0 within 1e-6 kN. It doesn't break and pushes on nothing. Once it's pulled tight again, it carries tension.
- **AC-M5-08** `[Logic]` (§5, §7.1). A soil anchor pulled at 105% of its capacity comes loose and is recorded with `mode: 'anchor_pullout'`. At 95% it holds. A rock anchor never comes loose, whatever the load.

## Vehicles and outcomes
- **AC-M5-19** `[Logic]` (§7.1). **Roller anchors in the simulation.** A roller anchor holds its joint vertically but lets it slide horizontally, with no horizontal force. On a king post set on a pin and a roller, the simulation and the static solver agree, as in AC-M5-02: the deck carries tension, and the roller slides outward a little as the bridge settles.

- **AC-M5-09** `[Logic]` (§7.2). On a flat road deck held up from below at every joint (the `flat-deck` fixture), the car drives from the start to the goal flag at its set speed, within 5%. The result is `outcome: 'win'`.
- **AC-M5-10** `[Logic]` (§6). Wheels only touch road members. A car on a "deck" made only of wood falls through, and the result is `outcome: 'lose', reason: 'vehicle_fell'`.
- **AC-M5-11** `[Logic]` (§5). A vehicle whose position along the road doesn't increase by at least 0.1 m in N seconds (N set by the level, 5 by default) gives `reason: 'stalled'`. Going past the level's time limit gives `reason: 'timeout'`.
- **AC-M5-12** `[Logic]` (§7.2). With a convoy of two vehicles, the result is a win only when both reach the goal. If either one falls, it's a loss.
- **AC-M5-13** `[Logic]` (§13). `SimResult` contains:
  - the outcome and the reason;
  - how long the run took;
  - the peak utilisation of every member;
  - the largest deflection of the deck;
  - every member that broke, with its time and failure mode;
  - `failure` for the *first* thing that broke, with every field listed in REQUIREMENTS §9.1.
- **AC-M5-14** `[Logic]` (§10). A load modifier used only in tests (a constant sideways force) is applied by both the static solver and the dynamic solver. On a fixture, the two agree on which way the reactions point and on their size, within 10%.

## Test mode UI
- **AC-M5-15** `[Browser]` (§5). Pressing **Test** starts the simulation. Members show live stress colours: green below 60% utilisation, yellow from 60% to 90%, and red above 90%. These thresholds can be changed in config. The colour shown for each member matches its utilisation on the current frame.
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* a piece above 90% also has white stripes (AC-M23-66). The colours and limits stay.
- **AC-M5-16** `[Browser]` (§5). **Pause** stops simulated time. **Slow-mo** runs simulated time at 0.25× real time, within 5% over 4 s of real time. **Play** resumes normal speed.
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* Pause and Play are one button, and Play carries on at the speed you had. Slow-mo switches on and off, and doesn't start a paused test (AC-M20-30).
- **AC-M5-17** `[Browser]` (§5). **Reset** returns to Build mode with exactly the same design as before the test (deep equality) and the same camera position.
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* the button reads "Back to build" (AC-M20-28). What it does is unchanged.
- **AC-M5-18** `[Logic]` (§2.2). For a design with 200 members, each 1/60 s frame (including its substeps) takes under 8 ms to compute in Node. This is the median on CI. *Test note 2026-11-21 (M7):* the test bridge is now `standingWarren()`, a 200-member Warren truss that stands under its own weight and a car. `warren(50)` collapsed at the start, so it timed a wreck.

## Choosing the vehicle in the sandbox (added 2026-11-20, from play-testing)
The sandbox lets you choose which vehicle to test with. In real levels (M6 onwards) the level decides. A level turns the picker on with `"vehicleChoice": true`; only the sandbox does so for now. The picker's test ID is `vehicle-picker`, and its options are `car`, `truck`, `heavy-truck` and `truck-convoy` (two trucks).
- **AC-M5-20** `[Browser]` (§7.2). **The picker drives Test mode.**
  - *Revised 2026-12-26 (S8: the monster truck; applies from the S8 build, whose tests are in `tests/s8-updates/`; the user agreed)*: The sandbox picker offers six choices: Car, Truck, Heavy truck, Monster truck (8.2 t), Two trucks, Train. It still starts on the car.
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* "Reset" now reads "Back to build", and the picker isn't shown during a test (AC-M20-28).
  - In the sandbox, a **Vehicle** picker offers Car (1.2 t), Truck (3.6 t), Heavy truck (7.2 t) and Two trucks (a convoy). It starts on the car.
  - **Test** drives the chosen vehicles. `getSim()` lists them in order: `["truck"]`, or `["truck", "truck"]` for the convoy, 3 m apart as in AC-M5-12.
  - On the reference 12 m Warren truss: in wood, the car wins and the truck loses; in steel, the truck wins.
  - The picker can't be changed during a test, and the choice is kept after Reset.
- **AC-M5-21** `[Browser]` (§4, §7.2). **Force Analysis uses the same choice, and real levels lock it.**
  - The "Vehicle at position" and "Worst case" load cases use the chosen vehicle. The vehicle drawn on the bridge is the chosen one, and with the truck the largest member force is bigger than with the car.
  - For the convoy, both trucks load the bridge together, spaced as in Test mode. The drawn vehicles have 4 wheels, and the worst case is at least as severe as one truck alone.
  - Changing the vehicle while Force Analysis is open re-analyses straight away.
  - A level without `vehicleChoice` shows no picker. Test and Force Analysis then always use the level's own vehicles.

## Implementation tests expected
- **Unit:**
  - the Verlet integration step;
  - the distance constraint correction;
  - the breakage checks;
  - the cable slack behaviour;
  - anchor release;
  - the wheel's contact with the deck;
  - the vehicle's drive controller;
  - the rules that decide a win or a loss;
  - building the `SimResult`.
- **Integration:**
  - the design, the simulation, the vehicles and the `SimResult` together;
  - the materials table feeding into breaking;
  - the static solver and the dynamic solver agreeing on the same fixture;
  - the load modifier registry used by both solvers.
- **E2E:** **WF-03** (test a bridge).

## Manual sign-off
- [x] A sensible truss holds when the car crosses. (The sag is real-scale: a few millimetres, too small to see. Decided on 2026-11-20 to leave it as is.)
- [x] Failures look physically believable, with no flying apart or wild jitter. Confirmed after AC-M5-23 (vehicles keep their shape) and AC-M5-25 (nothing passes through rock). The gap still has no floor; that is part of M14 (visual polish, renumbered from M13 on 2026-11-30).
- [x] Slow motion makes it easy to see the moment something fails. Confirmed with AC-M5-24 (starting a test in slow motion).

## End of a run, vehicles that leave the road, and the starting speed (added 2026-11-20, from play-testing)
- **AC-M5-22** `[Browser]` (§5). **A run stops at its result.**
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* once the result panel is up, the Test bar's three buttons aren't shown: the panel's Back to build is the way back (AC-M20-28).
  - *Revised by AC-M13-12 (2026-11-30):* the play-on is 1 simulated second after a win and 2 after a loss, instead of 3.
  - When the run reaches its result (win or loss), the clock stops: `getSim().time` stays at the time of the result, and the Test bar shows that time and the result.
  - The scene plays on for 3 more simulated seconds, so you can see what happens to the bridge and the vehicle. Then the run stops completely: nothing moves (`getSim().ended` is true), and only **Reset** still works.
  - *Since M6 (AC-M6-13):* when the run stops, the result panel appears over it, and leaving the panel is how you get back to Build. The Test bar's other buttons stay disabled underneath.
- **AC-M5-23** `[Logic]` (§5, §7.2). **A vehicle keeps its shape and either hangs off the edge or falls.**
  - **Keeps its shape:** at every frame, the distance between a vehicle's front and rear wheels stays within 5% of its wheelbase. It never stretches.
  - **Leaves the road** when a wheel has no road under it, or when the road under it tilts more than 0.3 (rise over run, about 17°) between its front and rear wheels. That tilt only happens when the deck is collapsing. It then stops driving, and its wheels no longer load the bridge.
  - **Hangs off the edge** if its centre of mass is over the approach road at that moment. It tips nose-down about its rear wheel until its underside rests on the edge, and stays there. Its rear wheel stays on the approach road.
  - **Falls into the gap** in one piece otherwise.
  - **Result:** either way it's a loss with `reason: 'vehicle_fell'`, decided the moment it leaves the road. This replaces the "2 m below the deck" rule.
  - **Reporting:** `vehicles[i].state` is `'driving'`, `'finished'`, `'hanging'` or `'falling'`. `fallen` is true for the last two.
- **AC-M5-24** `[Browser]` (§5). **Choosing the speed before a test.**
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* during a run, only Slow-mo changes the speed (AC-M20-30).
  - A **Speed** toggle next to Test (`test-speed`) switches between Normal and Slow-mo ¼×. The test starts at the chosen speed: `getSim().speed` is 0.25 from the first frame when Slow-mo is chosen.
  - The choice is remembered for the next test. Pause, Play and Slow-mo in the Test bar still change the speed during a run.

## Nothing passes through rock (added 2026-11-20, from play-testing)
- **AC-M5-25** `[Logic]` (§5). **Bridge joints and vehicles can't pass through the terrain.** `createSimulation` gives the simulation the level's terrain banks (`SimOptions.ground`: polygons).
  - **Joints:** a joint that starts outside the rock never moves more than 1 mm into it. It stops against the surface and slides along it with friction. A joint that the design places inside the rock is left as it is, like something built into the ground.
  - **Members:** only their joints are checked, not every point along their length. This is a simplification.
  - **Falling vehicles:** a vehicle falling off the road is a rigid body. None of its wheels goes more than 1 cm into the rock, and no corner of the rock passes through its body. For example, a truck whose rear wheel is over the bank and whose centre of mass is over the gap tips over the edge and falls into the gap. It doesn't sink through the bank.
  - **Hanging vehicles** keep resting on the edge, as in AC-M5-23.
  - **Below the banks:** the gap has no floor yet, so anything falling past the banks keeps falling. A floor such as a canyon bed or a river is part of M14 (visual polish, renumbered from M13 on 2026-11-30).

## Force Analysis follow-ups (added 2026-11-21, from play-testing)
These refine the M4 Force Analysis view, prompted by trying to understand why the wood bridge can't carry the heavy truck.
- **AC-M5-26** `[Browser]` (§4). **The free body diagram splits the applied load into its parts.**
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* the load row is "Weight here", and its parts name what makes it up (AC-M33-04).
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the same content, now under All the forces (AC-M23-72).
  - For the selected joint, the "Applied load" row lists what makes it up, each with its size in kN:
    - **Self-weight:** half the weight of every member meeting at the joint.
    - **Each vehicle wheel pressing on the joint:** named by vehicle and axle, for example "Heavy truck, front axle" or "Truck 2, rear axle" in the convoy. A wheel between two joints shares its load between them by distance, as the solver does, and each joint lists its own share.
  - The parts add up to the applied load (within 0.01 kN), whose arrow and total are shown as before.
  - A joint with no wheel on its deck segments lists only self-weight. The Self-weight load case lists only self-weight.
  - The row's title names only the loads that are actually there: "Applied load (self-weight)" or "Applied load (self-weight + Heavy truck)". This replaces the fixed "(self-weight + vehicle)" title.
  - The test hook's `fbd` gains `loadParts: { kind: 'self-weight' | 'wheel', label: string, fx: number, fy: number }[]`.
- **AC-M5-27** `[Browser]` (§4). **Force Analysis opens on Worst case.**
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* the load cases read Just its own weight, Vehicle in one place and Whole crossing (AC-M33-01).
  - The first time Force Analysis is opened, its load case is **Worst case**, since "will it hold?" is usually the question. After that it keeps whatever load case was last chosen, as before.
  - This changes M4's starting load case (Self-weight). M4 tests that relied on it will choose Self-weight explicitly.

## The worst case includes soil anchors (added 2026-11-21, from M7 play-testing; approved 2026-11-21)
Found on level 2: a steel-heavy bridge pulled out soil anchor A1 in the test, but Force Analysis's worst case pointed elsewhere, because it only looked at members.
- **AC-M5-28** `[Logic]` + `[Browser]` (§4, §7). **The worst case includes the soil anchors.**
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* Whole crossing no longer says the step count, the position or the hardest piece’s name (AC-M33-02).
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the same content, now under All the forces (AC-M23-72).
  - The worst-case sweep also tracks each soil anchor's utilisation (its whole reaction ÷ its pull-out capacity, as in AC-M4-10) at every position. Rock anchors have no capacity and aren't counted.
  - The **critical position** is where the highest utilisation of any member *or* soil anchor occurs. The vehicle is drawn there, and the reactions and free body diagram show that load state (as AC-M4-16 already says).
  - The explainer names what's critical and how loaded it is, for example: "The truck is drawn where the highest load occurs (front wheels 50% across): soil anchor A1 at 103% of its pull-out capacity." For a member: "member M5 at 87% of its capacity".
  - A soil anchor over 100% at the critical position is drawn in the danger colour, like an overloaded member, and the analysis panel's anchor row shows its percentage.
  - **Check (level 2, Soft ground):** its reference design with every wood member changed to steel, under the truck. The worst case is soil anchor A1 at over 100%, at a position within 0.2 m of where A1 is most loaded in a sweep of single positions. The test of the same design fails with A1 pulling out, and the front wheels are within 10% of the span of the worst case's front-wheel position.
  - A design whose members and anchors are all under capacity is unchanged: the critical position is still the most-loaded member's.
  - *Revised 2026-12-16 (M15):* Soft ground's new reference passes in steel (it has struts to the lower anchors), so the steel checks use the old two-anchor reference on today's level.
- **AC-M5-29** `[Browser]` (§4). **"% across" means the same thing everywhere.**
  - *Revised 2026-12-31 (M33; the user agreed), [M33-all-the-forces.md](M33-all-the-forces.md):* Whole crossing no longer says the step count, the position or the hardest piece’s name (AC-M33-02).
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* the same content, now under All the forces (AC-M23-72).
  - Force Analysis, the failure banner (AC-M6-14) and the result describe the vehicle's position the same way: where its **front wheels** are, as a percentage of the gap (0% at the start of the road over the gap, 100% at its end).
  - The front wheels can be past 100% while the rear wheels are still on the bridge. Then the explainer says so: "front wheels past the far bank, rear wheels 80% across".
  - The Vehicle-at-position slider keeps its range (0 = the vehicle just coming on, 1 = just leaving), and its label shows the front wheels' position in the same words.
  - *Revised 2026-12-16 (M15):* its logic check uses the same old two-anchor steel truss as AC-M5-28.
