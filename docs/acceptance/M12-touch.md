# M12: Touch and Tablet Controls, Acceptance Criteria

**Status:** Draft, awaiting approval. **Built after M5.** Milestone numbers are IDs, not build order; see REQUIREMENTS §16.
**Goal:** the game is comfortable to build and play on an iPad with fingers, and on a laptop trackpad. Mouse and keyboard keep working as before.
**Why:** M3 tablet play-testing found three problems: snapping isn't visible until you tap, you can't connect to the middle of a member, and there's no touch panning. This milestone also absorbs the "trackpad-first controls" future item (REQUIREMENTS §11).
**Out of scope:** reworking the mirror tool, which is a separate open item, and phone-sized screens.

**Conventions:**
- **Touch** means pointer events with `pointerType: 'touch'`. Tests use Playwright's iPad emulation (`hasTouch`, DPR 2).
- **Radii are in CSS pixels**, so they're the same at any zoom level.

**Changes to earlier criteria:** when this milestone starts, AC-M2-07 (panning) and AC-M2-08 (zooming) are revised to match AC-M12-08 to AC-M12-11, and their tests are updated first.
- **Panning:** right drag, middle drag and Space + drag still pan.
- **Mouse wheel:** it no longer zooms on its own. Ctrl/⌘ + wheel zooms instead.

## Placing members
- **AC-M12-01** `[Browser]` (§3). **Drag to place.** *Given* the Build tool, *when* the user presses on point A, drags and releases on point B (with a mouse or a finger), *then* exactly one member A–B is placed, the same as clicking A and then B. Click, click (or tap, tap) still works.
- **AC-M12-02** `[Browser]` (§3). **Snapping visible before release.** While dragging to place, the end point snaps live, and the preview line and its tooltip (the length, or the reason it isn't allowed) update before the finger lifts. On touch, the tooltip appears above and to the left of the contact point so the finger doesn't hide it.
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
- **AC-M12-07** `[Browser]` (§3). **Invalid release.** Releasing a drag-to-place on a spot where the member isn't allowed places nothing, shows the reason in the message area, and leaves no placement half done.

## Camera
- **AC-M12-08** `[Browser]`. **Two-finger pan.** On touch, dragging with two fingers pans. The world point under the midpoint of the two fingers stays under that midpoint, to within 2 px.
- **AC-M12-09** `[Browser]`. **Pinch zoom.** On touch, pinching zooms around the midpoint of the two fingers, within the zoom limits. Pan and zoom can happen in the same gesture.
- **AC-M12-10** `[Browser]`. **Trackpad and wheel:**
  - a wheel event without Ctrl pans by its `deltaX` and `deltaY`, which covers trackpad two-finger scrolling and a mouse wheel;
  - a wheel event with Ctrl/⌘ (a trackpad pinch, or Ctrl + mouse wheel) zooms around the cursor, keeping the point under the cursor fixed to within 1 px.
- **AC-M12-11** `[Browser]`. **Keys:**
  - arrow keys pan by 10% of the visible view;
  - `+`/`=` and `-` zoom in and out around the centre of the view.
- **AC-M12-12** `[Browser]`. **Gestures never edit.** If a second finger touches down during a one-finger placement or joint drag, that action is cancelled with nothing placed or moved, and the gesture becomes a pan or zoom.

## Layout and browser behaviour
- **AC-M12-13** `[Browser]`. **iPad layout.** At 1024 × 768 and 768 × 1024 (DPR 2):
  - the toolbar and the cost display don't overlap each other;
  - nothing is cut off;
  - every button's touch target is at least **44 × 44 px**.
- **AC-M12-14** `[Browser]`. **No browser interference.** During presses, drags and two-finger gestures on the canvas:
  - the page doesn't scroll or zoom itself;
  - no text gets selected;
  - no long-press menu or callout appears.
- **AC-M12-15** `[Browser]`. **Hover has a touch equivalent.** Anything shown on mouse hover in M4 and M5, such as a member's force tooltip, is shown on touch by tapping the member, and dismissed by tapping empty space.
- **AC-M12-16** `[Browser]`. **Select tool by touch.** Selecting, dragging joints (with live validity feedback) and deleting with the toolbar button all work by touch, using the touch radii from AC-M12-03.

## Implementation tests expected
- **Unit:**
  - classifying gestures (tap, drag, two-finger) from pointer streams;
  - choosing radii by pointer type;
  - finding the snap point on a member's span, including grid alignment;
  - the member-split command and undoing it;
  - converting wheel deltas into pan and zoom.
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
- [ ] On a real iPad (Safari), building a small truss feels natural: you can see where each member will connect before lifting your finger.
- [ ] Two-finger pan and pinch zoom feel smooth on the iPad.
- [ ] On the laptop trackpad, two-finger scroll pans and pinch zooms as you'd expect.
- [ ] Connecting to the middle of a member feels right on both devices.
