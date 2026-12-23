// The guided First crossing (M19b2, AC-M19-17): which step your bridge is on. Worked out from the design each time, never a
// script, so Undo, Erase and Clear move it back by themselves. DOM-free.
import { designKey, positionsOf, type Design } from '../core/design';
import type { Vec2 } from '../core/geometry';
import { LEVELS } from '../levels';
import { analyseDesign } from '../physics/static/analyse';
import type { PointerType } from '../ui/snap-radii';

export const GUIDE_LEVEL = 'first-crossing';
const level = LEVELS.find((l) => l.id === GUIDE_LEVEL)!;

export type GuideStepId = 'road' | 'test' | 'triangles' | 'tops' | 'forces' | 'retest' | 'done';

/** The last test on this visit; `design` is the bridge that was tested. */
export interface LastResult {
  passed: boolean;
  design: Design;
}

export interface GuideStep {
  id: GuideStepId;
  /** The n of "Step n of 6"; 0 when done. */
  number: number | null;
  text: string;
  /** The test IDs of the controls to press next. */
  outline: string[];
  /** The points to ring on the canvas. */
  rings: Vec2[];
}

const step = (id: GuideStepId, number: number | null, text: string, outline: string[] = [], rings: Vec2[] = []): GuideStep => ({ id, number, text, outline, rings });
const TEST = ['test-start'];
const WOOD = ['material-wood'];
const willItHold = () => step('test', 2, 'Will it hold? Press Test and see.', TEST);

let analysed: [string, boolean, boolean] | null = null;
/** The design's key, whether it's stable, and whether a piece is over its limit: asked for on every frame, so kept. */
function analyse(design: Design, key: string) {
  if (analysed?.[0] !== key) {
    const a = analyseDesign(level, design, { loadCase: 'envelope' });
    analysed = [key, a.stable, Object.values(a.members).some((m) => m.utilisation > 1)]; // none if unstable
  }
  return analysed;
}

export function guideStep(design: Design, lastResult: LastResult | null | undefined, inspected: boolean | undefined, pointer: PointerType = 'mouse'): GuideStep {
  if (lastResult?.passed) return step('done', null, 'You built a bridge! Triangles kept it from folding.');
  const mouse = pointer === 'mouse';
  const pos = positionsOf(design, level.anchors);
  const twiceMid = (m: Design['members'][number]) => pos.get(m.a)!.x + pos.get(m.b)!.x;
  const road = design.members.filter((m) => m.material === 'road').sort((p, q) => twiceMid(p) - twiceMid(q));
  const wood = design.members.filter((m) => m.material === 'wood');
  const across = (id: string, list: Design['members']) => list.flatMap((m) => (m.a === id ? [m.b] : m.b === id ? [m.a] : []));

  const reached = new Set(['A1']);
  for (const id of reached) for (const next of across(id, road)) reached.add(next); // a Set's loop takes in what's added
  if (!reached.has('A2')) return step('road', 1, 'First, a road. Press Lay road.', ['lay-road']);

  const [key, stable, over] = analyse(design, designKey(design));
  if (stable) {
    // "Close!" only while the bridge that just failed is the one in front of you.
    if (lastResult && designKey(lastResult.design) === key) return step('retest', 6, 'Close! Press Explain to see which piece gave way.', ['result-explain', ...TEST]);
    if (!inspected)
      return step('forces', 5, `It won't fold now. Before you test it, if you want to know how much stress there is on the bridge, press Force Analysis, then ${mouse ? 'hover over' : 'tap'} a piece to see how hard it's working. Darker means closer to breaking.`, ['analysis-toggle', ...TEST]);
    return step('retest', 6, over ? "A piece is past its limit (it's drawn thick). Try taller triangles, or press Test and see." : 'Now press Test again.', TEST);
  }

  // The tops of each road piece's triangles: wood from both its ends to one joint off the road (which is at y = 0).
  const tops = road.map((m) => {
    const fromB = new Set(across(m.b, wood));
    return across(m.a, wood).filter((j) => fromB.has(j) && pos.get(j)!.y);
  });
  const missing = road.filter((_, i) => !tops[i].length);
  if (missing.length) {
    if (!wood.length && !lastResult) return willItHold();
    const text = `The road folded, because nothing holds it up. Choose Wood. ${mouse ? 'Click' : 'Tap'} the left support, then the ring above the road, then the next road joint. Carry on to the other side: ${road.length - missing.length} of ${road.length} triangles.`;
    // Each ring is 1.5 m up, over the middle of a road piece, on the 0.5 m grid.
    return step('triangles', 3, text, WOOD, missing.map((m) => ({ x: Math.round(twiceMid(m)) / 2, y: 1.5 })));
  }

  const unjoined = tops.slice(1).flatMap((next, i) => (tops[i].some((t) => next.includes(t) || across(t, wood).some((j) => next.includes(j))) ? [] : [tops[i][0], next[0]]));
  if (unjoined.length) return step('tops', 4, 'Now join the tops of the triangles, from left to right.', WOOD, [...new Set(unjoined)].map((id) => pos.get(id)!));
  // Triangles and joined tops, yet something else can still move: a test and Explain will point at it.
  return willItHold();
}
