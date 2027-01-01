# M36: one view for every vehicle (B-022)

**Approved by the user · 2027-01-01, including the changes to approved criteria below. One slice, one PR.**

**Your decision (2027-01-01):** where you pick the vehicle (Create, Destroy it and Discover), the view is the same for every one, sized for a car. Longer vehicles may start partly off screen and drive in. Campaign levels stay as they are.

## Criteria
- **AC-M36-01** `[Browser]`. **Create.** In Build, Test and the replay, at 1024 × 768 touch and 1366 × 768, every one of the six vehicle choices, after Fit view, gives the same camera (center and zoom) as Car.
- **AC-M36-02** `[Browser]`. **Destroy it.** The same, opening Destroy it with each choice.
  - *Probed 2027-01-01* (starter bridge, Ravine, DejaVu Sans; pixels per meter): Destroy it at 1024 × 768: car 51.3, heavy truck 47.6, two trucks 37.9, train 42.7. Create's Build at 1024 × 768: car 55.3, truck and two trucks 51.2, heavy truck 47.6, monster truck 52.5.
- **AC-M36-03** `[Browser]`. **Picking doesn't move the view.** Choosing another vehicle leaves the camera where it is.
- **AC-M36-04** `[Browser]`. **Fixed vehicles are framed as before:** every campaign level, including the train (AC-M18-58).
- **AC-M36-05** `[Browser]`. **Discover** (added 2027-01-01; you chose it). On each Discover bridge, every choice in its picker, after Fit view, gives the same camera as Car, at both sizes. The bridge opens on that view too, though its vehicle is the heavy truck. AC-M36-03 holds here as well.

## What this changes in approved criteria
- **AC-M13-02:** where you pick the vehicle, the scene of interest uses the car's starting position, whatever you've picked.
- **AC-S8-04:** drop "other choices frame the chosen vehicle", and the train's and two trucks' own rules. "The whole truck stays in view" becomes: its height, any label over it and a fallen truck are in view; its rear may be off screen at the start.
- **AC-S4-05 and AC-S4-09:** "the vehicle fully in view" holds for the car. A longer vehicle's rear may be off screen at the start.

## Tests
A camera change only: no physics, result or cost changes. Run M13, S4 and S8, and the earlier milestones the shared framing touches.
