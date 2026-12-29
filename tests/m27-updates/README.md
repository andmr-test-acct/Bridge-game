# M27 slice B: changes to earlier tests

The new opening (four signs) replaces the Play / Choose a level / Sandbox buttons, and Create replaces the Sandbox
screen's two doors and its site chooser panel. Apply when the screen is built:

    git apply --3way tests/m27-updates/sliceB.patch

Changes are marked "Revised 2026-12-29 (M27 slice B)".

The shared helpers are already changed in place, and work before and after the build:
`tests/support/guide-flag.ts` (opens every sign; `keepLocks`), `tests/support/free-build.ts`, `tests/acceptance/s01/ui.ts`,
`s04/room.ts`, `s06/support.ts`, `s14/pages.ts`.

| File (under tests/) | For | What changes |
|---|---|---|
| acceptance/m02/scene-camera.spec.ts | AC-M2-07 | The pressed button that must let go of focus is Ravine's, on Create |
| acceptance/m20/opening-buttons.spec.ts | AC-M20-02 | Four signs; no Play triangle or Play / Choose a level words; Create's heading |
| acceptance/m20/selector-pictures.spec.ts | AC-M20-13 | Focus returns to Ravine, not Build it |
| acceptance/m21/always-opens.spec.ts | AC-M21-02 | "Build", not "Play" |
| acceptance/m24/continue.spec.ts | AC-M24-06, 07 | menu-survive in the lists; "Create · " |
| acceptance/m26/discover.spec.ts | AC-M26-01 | menu-survive in the lists |
| acceptance/s01/finding.spec.ts | AC-S1-30 | Tab goes through the six places |
| acceptance/s01/ui-campaign.spec.ts | AC-S1-21 | "Create · "; Destroy it by the starter row |
| acceptance/s01/ui-create.spec.ts | AC-S1-14 | The opening's buttons |
| acceptance/s01/ui-layout.spec.ts | AC-S1-22 | Ravine instead of Build it under the dialogue |
| acceptance/s02/access.spec.ts | AC-S2-06 | New heading and Tab order; rows reached by scrolling, no doors |
| acceptance/s02/navigation.spec.ts | AC-S2-05 | Destroy it by the starter row |
| acceptance/s02/routes.spec.ts | AC-S2-01, 02, 04 | The opening's buttons; no doors or "unlimited" line |
| acceptance/s02/size.spec.ts, s13/size.spec.ts | AC-S2-08, AC-S13-07 | The strings the build must hold |
| acceptance/s04/routes.spec.ts | AC-S4-01 | No line about the disasters on Create |
| acceptance/s05/room, s06/pictures, s07/refused, s09/cards, s12/failures, s14/copy (.spec.ts) | their own | `sandbox-destroy` becomes `sandbox-starter` |
| acceptance/s06/access.spec.ts | AC-S6-06 | No doors: Back, Carry on, six places, Remix a level, rows; rows reached by scrolling |
| acceptance/s06/carry-on.spec.ts | AC-S6-04 | No Destroy it door |
| acceptance/s06/navigation.spec.ts | AC-S6-05 | Ravine for Build it; the Destroy it door's route is gone |
| acceptance/s06/screen.spec.ts | AC-S6-01 | No doors, their pictures or lines |
| acceptance/s12/flow.spec.ts | AC-S12-04 | Ravine instead of Build it |
| acceptance/s13/door.spec.ts | AC-S13-05 | Rewritten: the Survive sign and its line |
| acceptance/s14/choose.spec.ts | AC-S14-01, 02 | No door or panel; one Back to the opening; the screen may scroll down |
| acceptance/s14/continue.spec.ts | AC-S14-10 | "Create · " |
| e2e/wf13-opening.spec.ts | WF-13 | "Build" and "Levels to solve" |
