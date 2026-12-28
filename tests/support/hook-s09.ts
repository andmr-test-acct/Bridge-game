// S9 PR B (AC-S9-07 to 12) test-hook contract (docs/acceptance/S9-rock-fall.md, "Conventions"). No new method: S4's
// getDestroyState() gains one field. The build merges it into the hook's type in src/testing/test-hook.ts.
//
//   getDestroyState(): { ...S4's and S5's fields; rocks: DrawnRocks | null } | null
//
//   `rocks` is null when nothing of rock fall is drawn: before a press, in Edit and Force Analysis, and from 5.5 s after the press.
//   Otherwise it describes the frame on show (live, replay or still):
//     meteor    true after an Extreme call;
//     ring      where the ring is drawn (m): x is the next press's spot, y the road's built height there;
//     warning   whether a shadow or dashed path shows: true from the press until the last body lands (1.6 s or 3.1 s);
//     bodies    one per rock or meteor, in landing order: the drawn centre x, y (m), the drawn size across (m, ROCK_SIZE),
//               whether it is drawn, and seconds since it first touched a piece (null before).
//               The drawn bottom (y - size / 2) is the physics body's bottom (its y - radius); x is the physics x.
export interface DrawnRocks {
  meteor: boolean;
  ring: { x: number; y: number };
  warning: boolean;
  bodies: { x: number; y: number; size: number; shown: boolean; hit: number | null }[];
}
