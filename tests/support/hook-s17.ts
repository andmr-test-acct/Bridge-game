// S17 PR B (AC-S17-07 to 11) test-hook contract (docs/acceptance/S17-tornado.md, "Conventions"). No new method: S4's
// getDestroyState() gains one field, `tornado`, and getDrawOrder() gains two entries. The build merges it into
// src/testing/test-hook.ts.
//
//   getDestroyState(): { ...S4's, S5's, S9's and S10's fields; tornado: DrawnTornado | null } | null
//
//   `tornado` is null when none is drawn: before a call, after the tornado has gone, once the bridge is whole again, in Edit,
//   in Force Analysis and in See it's moment. Otherwise it is tornadoLook() of the frame on show (live, replay or still),
//   plus `x` (the frame's event.tornado.x) and `flying`, the drawn pose of each vehicle being carried (empty with Reduce
//   Motion). A vehicle can still be flying when the tornado itself has gone; `tornado` is then not null, with shown 0.
//
//   getDrawOrder(), ADDED by the test writer (the criteria give no way to check what is in front of what):
//     'tornado-body'  the funnel's body: listed before 'road-members' and 'vehicles';
//     'tornado'       its front bands, arrows, rubbish and dust: after 'road-members', 'vehicles' and 'web-members', and
//                     before 'fix-marks' (the first-break outline).
//   Neither is listed when no tornado is drawn.
export interface DrawnTornado {
  /** The funnel's fade, 0 to 1. */
  shown: number;
  /** How dark the sky is, 0 to 1. */
  sky: number;
  /** Where the bands have turned to; the same number all through with Reduce Motion. */
  turn: number;
  /** How many lift arrows, or whether any: none while the patch is off the road. */
  arrows: number | boolean;
  /** How much rubbish (planks and leaves), or whether any: none with Reduce Motion. */
  rubbish: number | boolean;
  x: number;
  flying: { x: number; y: number; heading: number }[];
}
