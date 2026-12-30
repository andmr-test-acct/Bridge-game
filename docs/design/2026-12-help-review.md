# Help review (2026-12-30, card B-098)

**Your decision (2026-12-30):** rework all of it, including Help in the other sections, and add a section on Force Analysis that also covers Help me fix it, pause and replay. No wording, criteria, tests or code are approved yet.

**Checked on:** `main` at 24cd995b, at 1280×720 and 1024×768 in a test browser. Not checked: a real iPad, the two demos, the replay bar on screen (read from the code), and Discover and Destroy it on screen (read from the code).

## What works
Four tabs (How to build, Materials, What the buttons do, Demos). Each fits without scrolling at both sizes. Words change for mouse and touch. Materials and tips you haven't unlocked stay hidden.

## Wrong or untidy
- **H1.** Help calls a button **Speed**. The button reads **Normal**.
- **H2.** At 1280×720, longer text wraps under its picture ("Moving around", "Steel").
- **H3.** Stone's line says only that it's strong when squeezed. It leaves out that it's weak when stretched.

## Missing: the basics
- **H4.** The goal, the budget, stars and the engineer's badge.
- **H5.** Each piece has a maximum length. Level 1's first hint says it; Help doesn't.
- **H6.** Cancel and Levels aren't in "What the buttons do".
- **H7.** No keyboard shortcuts: B build, V select, E erase, M Mirror, G grid, F Force Analysis, T test, Delete, Ctrl+Z and Ctrl+Y, Esc, arrows to move, + and − to zoom, Space and drag to pan.

## Force Analysis (needs its own section)
Help has one line: "Shows which pieces work hardest, before you test".

- **F1.** The three views aren't explained: How hard?, Stretched or squeezed?, All the forces.
- **F2.** Red means different things. In How hard? it's a piece near its limit (striped). In the other two views it's a squeezed piece. During a test and replay it's over 90%.
- **F3.** The badge says **Estimate** or **From your test**, and nothing says what that means. It also opens after a test, not only before.
- **F4.** "This bridge can move": the panel explains it, Help doesn't mention it.
- **F5.** All the forces: nothing on the load cases (Self-weight, Vehicle at position, Worst case), the vehicle slider, Scaled and % of capacity, or the diagram you get by picking a joint.
- **F6.** In the panel itself, not Help: All the forces shows internal names ("member M14") and engineering words, and mentions soil anchors on a level with none.

## During and after a test (none of it is in Help)
- **T1.** Test controls: Pause, Slow-mo, Back to build, and the colour key (under 60%, 60–90%, over 90%). Keys: P, S, Esc.
- **T2.** Replay: play and pause, slow motion, step, marks, jump to the failure, the slider. Keys: P, S, comma, full stop, Esc.
- **T3.** Help me fix it: Try this, Where, Why, Rewatch, the hints and Open Force Analysis.
- **T4.** Help opens only while you build, not during a test or on the result. Decide whether that stays.

## Levels and other sections
- **O1.** Bridges of the world: nothing on the given towers or the ship channel. The level's own text gives the task.
- **O2.** No Help button in Create, Discover or Survive, and none on the opening screen.

## Survive (Destroy it) and Create, from the sandbox coordinator
**No Help by design:** Help, hints and Help me fix it are left out of Create and Survive by approved criteria (AC-M23-33, AC-S4-08, as reported). Adding them needs your yes and a dated revision.

**Force Analysis in Survive**
- **S1 (B-077, open, nothing built):** after See it, the badge starts as "Disaster moment". It turns into "Estimate · leaves out disasters" after any change to the bridge (Undo too), on closing and reopening, and on All the forces (it comes back on How hard?). Nothing says why. One label, "Without the disaster", has been offered and you haven't decided, so Help shouldn't settle this wording yet.
- **S2.** The estimate is an ordinary crossing with no disaster. All the forces can only estimate.
- **S3.** The disaster itself (monster, rocks, snow, tornado) isn't drawn in Force Analysis.
- **S4.** A break on the first frame has no disaster moment. The "Why did it break?" card says so.
- **S5 (B-097, not Help; open, not being fixed yet).** Two things can make a player distrust a disaster:
  1. A harder hit doesn't look harder. "Why did it break?" ends with how loaded the first piece was ("at 100% of its capacity"). A piece snaps as soon as it reaches 100%, so Severe and Extreme read the same.
  2. The order you try things can change the result. One well-propped bridge falls to the monster or earthquake if you go straight to Extreme, but stands if you try Severe first and then Extreme, because the car has moved in between.

B-036 (the monster over a sloping bank, pull request #189) has nothing to do with Force Analysis or Help.

**Controls that need explaining**
- **Survive:** choosing a disaster; Strong, Severe, Extreme; Aim or Random; Traffic on or off (off makes a quake much weaker); Edit; Reset; the button that calls the disaster; choosing which bridge; Save a copy; replay and Skip; the end card (Watch again, Why did it break?, See it, try stronger, Change bridge). In Edit, Test calls the disaster.
- **Create:** Save a copy (a named save keeps saving as you edit), the vehicle picker, the speed button.

## Before building
- Help's words come from approved M23 criteria and `tests/fixtures/m23/words.json`. Changes need your yes and a dated revision.
- The game file has about 14,500 bytes left under 650,000, shared with the sandbox. Longer Help may need a raise.
- Anything in Create or Survive is agreed with the sandbox coordinator.

**Suggested order:** you approve the wording (slice 1: H, F and T items), then Help in the other sections (slice 2: O2 and the Survive and Create controls, with S1 waiting on B-077). Treat F6 as a change to the panel, not to Help.
