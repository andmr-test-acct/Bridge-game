# M12: Touch and Tablet Controls, Acceptance Criteria

**Status:** **Done** on 2026-11-21 (marked done before the manual checks, because no tablet is available yet). All 19 criteria pass in iPad emulation. The manual checks below stay open until they can be done on a real iPad. Approved on 2026-11-21, with changes: the mouse wheel keeps zooming, the Test mode and Force Analysis touch criteria (AC-M12-17 to 19) are added, and the mirror tool rework stays in the backlog. **Built after M5.** Milestone numbers are IDs, not build order; see REQUIREMENTS §16.
**Goal:** the game is comfortable to build and play on an iPad with fingers, and on a laptop trackpad. Mouse and keyboard keep working as before.
**Why:** M3 tablet play-testing found three problems: snapping isn't visible until you tap, you can't connect to the middle of a member, and there's no touch panning. This milestone also absorbs the "trackpad-first controls" future item (REQUIREMENTS §11).
**Out of scope:** reworking the mirror tool, which is in the backlog (REQUIREMENTS §16), and phone-sized screens.

**Conventions:**
- **Touch** means pointer events with `pointerType: 'touch'`. Tests use Playwright's iPad emulation (`hasTouch`, DPR 2).
- **Radii are in CSS pixels**, so they're the same at any zoom level.

**Earlier criteria are unchanged:** AC-M2-07 (right drag, middle drag and Space + drag pan) and AC-M2-08 (the mouse wheel zooms around the cursor) still hold. This milestone adds touch, trackpad and keyboard controls alongside them.

## Placing members
- **AC-M12-01** `[Browser]` (§3). **Drag to place.** *Given* the Build tool, *when* the user presses on point A, drags and releases on point B (with a mouse or a finger), *then* exactly one member A–B is placed, the same as clicking A and then B. Click, click (or tap, tap) still works.
- **AC-M12-02** `[Browser]` (§3). **Snapping visible before release.** While dragging to place, the end point snaps live, and the preview line and its tooltip (the length, or the reason it isn't allowed) update before the finger lifts. On touch, the tooltip appears above and to the left of the contact point so the finger doesn't hide it.
  - *Revised 2026-12-25 (M23, Clear and honest; the user agreed), [M23-clear-and-honest.md](M23-clear-and-honest.md):* the tooltip also has the price, and after a tap a label shows by the start (AC-M23-56).
- **AC-M12-03** `[Logic]` (§3). **Finger-sized snapping.**
  - Joints and anchors capture a press within **28 px** for touch and **12 px** for a mouse.
  - Members can be selected within **20 px** for touch and **8 px** for a mouse.
  - The test confirms that a touch 25 px from a joint snaps to it, and the same press with a mouse doesn't.
- **AC-M12-04** `[Logic]` (§3). **Connect to a member's span.**
  - *Given* a member A–B, *when* a new member starts or ends on its span (within the snap radius, and not within it of either end), *then* A–B is split into A–J and J–B, both in the original material, at the point J on the member closest to the pointer.
  - If a grid point lies exactly on the member within the snap radius, J goes there instead.
  - The new member connects to J.
  - **A single undo reverts the whole change**, both the split and the new member.
- **AC-M12-05** `[Browser]` (§3). **Visible snap target.** While placing, the joint or member span the pointer will connect to is highlighted, so it's clear whether the end will connect or create a separate joint.
- **AC-M12-06** `[Browser]` (§3). **Cancel without a keyboard.** While a click, click placement is in progress, the toolbar shows a **Cancel** button, and tapping the start point again also cancels. After either, nothing is placed.
  - *Revised by AC-M13-03 (2026-11-30):* Cancel has a fixed slot, so the toolbar doesn't move.
- **AC-M12-07** `[Browser]` (§3). **Invalid release.** Releasing a drag-to-place on a spot where the member isn't allowed places nothing, shows the reason in the message area, and leaves no placement half done.
  - *Revised 2026-12-25 (M23, Clear and honest; the user agreed), [M23-clear-and-honest.md](M23-clear-and-honest.md):* the promise stays. For a piece that's too long the message is longer, and it and the reach circle stay until your next press (AC-M23-55).

## Camera
- **AC-M12-08** `[Browser]`. **Two-finger pan.** On touch, dragging with two fingers pans. The world point under the midpoint of the two fingers stays under that midpoint, to within 2 px.
- **AC-M12-09** `[Browser]`. **Pinch zoom.** On touch, pinching zooms around the midpoint of the two fingers, within the zoom limits. Pan and zoom can happen in the same gesture.
- **AC-M12-10** `[Browser]`. **Trackpad and wheel.** The mouse wheel keeps zooming (decided 2026-11-21).
  - The vertical part of a wheel event (`deltaY`) zooms around the cursor, as in AC-M2-08. That covers a mouse wheel and an up/down trackpad scroll.
  - A trackpad pinch (a wheel event with Ctrl/⌘) also zooms around the cursor, keeping the point under the cursor fixed to within 1 px.
  - The horizontal part of a wheel event (`deltaX`, from a sideways two-finger trackpad swipe or a tilting mouse wheel) pans sideways by that many pixels.
  - Browsers can't reliably tell a mouse wheel from a trackpad, which is why up/down scrolling zooms on both. Vertical panning on a laptop uses the arrow keys (AC-M12-11) or Space + drag.
- **AC-M12-11** `[Browser]`. **Keys:**
  - arrow keys pan by 10% of the visible view;
  - `+`/`=` and `-` zoom in and out around the centre of the view.
- **AC-M12-12** `[Browser]`. **Gestures never edit.** If a second finger touches down during a one-finger placement or joint drag, that action is cancelled with nothing placed or moved, and the gesture becomes a pan or zoom.

## Layout and browser behaviour
- **AC-M12-13** `[Browser]`. **iPad layout.** At 1024 × 768 and 768 × 1024 (DPR 2):
  - *Revised 2026-12-27 (from the S8 build; the user agreed):* this is checked on the real Free build. S8's wider vehicle picker doesn't fit beside the Hint button, which only the earlier made-up test level showed together with the picker; Free build hides Hint.
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* the toolbar's buttons and the cost display share a row, so the rule is that no toolbar button overlaps the cost display (AC-M20-19).
  - *Revised by AC-M13-01 and AC-M13-03 (2026-11-30):* the toolbar, HUD and panels now have fixed places.
  - *Revised 2026-12-07 (the user's agreement, from the M13b build; portrait isn't a target, M9 decision 10 and AC-M13-01):* in portrait (768 × 1024) only the overlap check below is dropped; "nothing is cut off" and the 44 × 44 px rule still apply in both orientations. The M13b top bar can't fit the toolbar beside the cost display at 768 px wide within its height cap, so the cost display floats below it under 900 px.
  - the toolbar and the cost display don't overlap each other;
  - nothing is cut off;
  - every button's touch target is at least **44 × 44 px**.
- **AC-M12-14** `[Browser]`. **No browser interference.** During presses, drags and two-finger gestures on the canvas:
  - *Revised by AC-M13-21 (2026-11-30):* text in panels can now be selected; the canvas still can't.
  - the page doesn't scroll or zoom itself;
  - no text gets selected;
  - no long-press menu or callout appears.
- **AC-M12-15** `[Browser]`. **Hover has a touch equivalent.** Anything shown on mouse hover in M4 and M5, such as a member's force tooltip, is shown on touch by tapping the member, and dismissed by tapping empty space.
  - *Revised 2026-12-25 (M23, Force Analysis; the user agreed), [M23-force-analysis.md](M23-force-analysis.md):* in How hard? and Pulled or squeezed? a tap shows the piece in the strip; the tooltip stays in All the forces (AC-M23-65).
  - *Revised 2026-12-22 (M19a Editing, approved by the user; [M19-usability.md](M19-usability.md)):* no change. With the Erase tool, a tap removes the piece (no hover preview on touch); the faded preview shows only during a press and hold on a joint (AC-M19-01).
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* opening Force Analysis by touch switches to Select, so a tap inspects a piece, and closing it returns your tool (AC-M19-13).
  - *Revised 2026-12-24 (M23; the user agreed): tapping a support or a pier with Select also shows its card (AC-M23-08).*
- **AC-M12-16** `[Browser]`. **Select tool by touch.** Selecting, dragging joints (with live validity feedback) and deleting with the toolbar button all work by touch, using the touch radii from AC-M12-03.
  - *Revised 2026-12-22 (M19a Editing, approved by the user; [M19-usability.md](M19-usability.md)):* selecting and dragging joints by touch stay; deleting by touch moves to the Erase tool (AC-M19-01, AC-M19-03), since the toolbar Delete button is gone.

## Test mode and Force Analysis by touch (added 2026-11-21, after M5)
- **AC-M12-17** `[Browser]`. **Test mode by touch.**
  - *Revised 2026-12-27 (from the S8 build; the user agreed):* this is checked on the real Free build. S8's wider vehicle picker doesn't fit beside the Hint button, which only the earlier made-up test level showed together with the picker; Free build hides Hint.
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* the Test bar's buttons are Fit view, Pause or Play, Slow-mo and Back to build. Under 1000 px wide its row wraps (AC-M20-29).
  - In both iPad orientations, the Test button, the Speed toggle, the Vehicle picker and the Test bar's Pause, Play, Slow-mo and Reset buttons meet the 44 × 44 px rule, and none is cut off.
  - During a test, two-finger pan and pinch zoom still work, and taps on the bridge don't edit the design.
- **AC-M12-18** `[Browser]`. **Force Analysis by touch.**
  - The load-case dropdown and the vehicle-position slider can be used with a finger: the slider's thumb is at least 44 px tall, and dragging it moves the vehicle.
  - Tapping a joint with the Select tool opens its free body diagram.
  - In portrait, the free body diagram panel isn't cut off. If it's taller than the space it has, it scrolls.
  - *Revised 2026-12-22 (M19b First steps, approved by the user; [M19-usability.md](M19-usability.md)):* as AC-M12-15; Erase is off while Force Analysis is open (AC-M19-13).
- **AC-M12-19** `[Browser]`. **No keyboard needed.** Every action that has a keyboard shortcut also has an on-screen control:
  - *Revised 2026-12-23 (M20b; the user agreed), from the build of M20b ([M20b-test-and-results.md](M20b-test-and-results.md)):* P's on-screen control is the one Pause/Play button, S's is Slow-mo, and Esc's is Back to build (AC-M20-30).
  - *Revised 2026-12-23 (M20a; the user agreed), from the build of M20a ([M20a-toolbar.md](M20a-toolbar.md)):* G's on-screen control is the grid menu (AC-M20-22).
  - building: B, V, M, G, F, Delete, Esc, Ctrl/⌘+Z and Ctrl/⌘+Y;
  - Test mode: T, P, S and Esc;
  - camera: Space + drag, the arrow keys and `+`/`−`. Two-finger gestures cover these on touch.
  - *Revised 2026-12-22 (M19a Editing, approved by the user; [M19-usability.md](M19-usability.md)):* the building list gains E (Erase, `tool-erase`). Delete's on-screen control is the Erase tool (a tap for a member or pier, a press and hold for a joint).

## Implementation tests expected
- **Unit:**
  - classifying gestures (tap, drag, two-finger) from pointer streams;
  - choosing radii by pointer type;
  - finding the snap point on a member's span, including grid alignment;
  - the member-split command and undoing it;
  - converting wheel deltas into pan (horizontal) and zoom (vertical, or with Ctrl/⌘).
- **Integration:**
  - pointer streams → gesture recogniser → builder or camera;
  - the split command with the mirror tool on and off;
  - the tooltip position for touch.
- **E2E:** **WF-12**, building on a tablet with iPad emulation:
  1. pan and zoom with two fingers;
  2. drag-place a truss, including joining onto a member's span;
  3. delete with the button;
  4. undo and redo;
  5. check that the design and the cost display stay consistent.

## Manual sign-off
Deferred: these are still to be checked on a real iPad (Safari) and the laptop trackpad. If any of them turns up a problem, it will be logged and fixed as a follow-up.
- [ ] On a real iPad (Safari), building a small truss feels natural: you can see where each member will connect before lifting your finger.
- [ ] Two-finger pan and pinch zoom feel smooth on the iPad.
- [ ] On the laptop trackpad, pinch and up/down scroll zoom, sideways swipes pan, and the arrow keys pan.
- [ ] On the iPad, a whole test can be run, watched in slow motion and reset by touch alone.
- [ ] Connecting to the middle of a member feels right on both devices.
