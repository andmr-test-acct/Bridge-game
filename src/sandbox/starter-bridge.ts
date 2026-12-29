// The Starter bridge (S4, AC-S4-03): Destroy it opens with it on the Sandbox's own 12 m site. It stands through ordinary traffic and a
// Strong earthquake, and falls at Severe. tests/fixtures/sandbox/starter-bridge.json is the same bridge written out.
import type { Design } from '../core/design';
import { DEFAULT_LEVEL } from '../core/level';
import { MATERIAL_IDS, type MaterialId } from '../core/materials';

/** Each joint and where it is. */
const JOINTS = 'D1,2,0 T1,2,1 D2,4,0 T2,4,1 D3,6,0 T3,6,3 D4,8,0 T4,8,1 D5,10,0 T5,10,1';
/** The pieces in order, M1 first: a material, then the two joints of each piece. */
const PIECES = 'road:A1D1,D1D2,D2D3,D3D4,D4D5,D5A2 steel:A1T1,A2T5,D1T2,D5T4,T1D2,T5D4 wood:T1T2,T5T4 cable:D2T3,D4T3,T2D3,T4D3 steel:T2T3,T4T3 wood:D1T1,D5T5,D2T2,D4T4';

const design: Design = {
  schemaVersion: 1,
  joints: JOINTS.split(' ').map((j) => {
    const [id, x, y] = j.split(',');
    return { id, x: +x, y: +y };
  }),
  members: PIECES.split(' ')
    .flatMap((g) => {
      const [material, ends] = g.split(':');
      return ends.split(',').map((e) => ({ a: e.slice(0, 2), b: e.slice(2), material: material as MaterialId }));
    })
    .map((m, i) => ({ id: `M${i + 1}`, ...m })),
};

// The first site, Ravine: today's, with every material, Stone included (S14). It's here, not in sites.ts, so that sites.ts can import the starter without
// going through the ready-made registry.
const level = { ...DEFAULT_LEVEL, name: 'Ravine', materials: [...MATERIAL_IDS] };

export const STARTER = { id: 'starter', packId: 'sandbox', name: 'Starter bridge', level, vehicle: 'car' as const, design };
