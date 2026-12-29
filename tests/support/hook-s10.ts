// S10 PR B (AC-S10-07 to 12) test-hook contract (docs/acceptance/S10-snowstorm.md, "Conventions"). No new method: S4's
// getDestroyState() gains one field, `snow`, and getDrawOrder() gains one entry. The build merges it into src/testing/test-hook.ts.
//
//   getDestroyState(): { ...S4's, S5's and S9's fields; snow: DrawnSnow | null } | null
//
//   `snow` is null when no snow is drawn: before the first snow call, once the bridge is whole again, in Edit, in Force Analysis
//   and in See it's moment. Otherwise it is snowLook() of the frame on show (live, replay or still), plus `front`:
//     sky     how grey the sky is, 0 to 1;
//     flakes  how many are drawn, 0 to 300 (0 with Reduce Motion);
//     depth   how deep the caps on a flat piece are (m);
//     heap    how much of the heap by the goal flag is up, 0 to 1 (0 while the road is cut);
//     front   the avalanche's position along the road (m), or null with none on the road. With the road cut, the first gap.
//
//   getDrawOrder() lists 'snow' for the frame's snow that lies in front (the caps and the avalanche), after 'road-members',
//   'vehicles' and 'web-members', and before 'fix-marks' (the first-break outline). It isn't listed when no snow is drawn.
export interface DrawnSnow {
  sky: number;
  flakes: number;
  depth: number;
  heap: number;
  front: number | null;
}
