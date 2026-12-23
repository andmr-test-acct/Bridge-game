// The guided First crossing (M19b2, AC-M19-17 and 18): which step your bridge is on, what to press, and the numbered
// points to click. Worked out from the design each time, never a script, so Undo, Erase and Clear move it back by
// themselves. DOM-free.
import { designKey, positionsOf, type Design } from '../core/design';
import type { Vec2 } from '../core/geometry';
import { MATERIALS } from '../core/materials';
import { hypot } from '../core/trig';
import { LEVELS } from '../levels';
import { analyseDesign } from '../physics/static/analyse';
import type { PointerType } from '../ui/snap-radii';

export const GUIDE_LEVEL = 'first-crossing';
const level = LEVELS.find((l) => l.id === GUIDE_LEVEL)!;

export type GuideStepId = 'road' | 'test' | 'triangles' | 'tops' | 'forces' | 'retest' | 'fell' | 'close' | 'over-budget' | 'done';

/** The last test on this visit; `design` is the bridge that was tested, `held` that every vehicle crossed it. */
export interface LastResult {
  passed: boolean;
  held?: boolean;
  /** A vehicle fell, and no piece or anchor broke. */
  fell?: boolean;
  design: Design;
}

/** What's on screen: that test's result panel, Explain, Force Analysis, Wood in hand, a piece being laid. */
export interface GuideNow {
  result?: boolean;
  explain?: boolean;
  analysing?: boolean;
  wood?: boolean;
  /** The Build tool isn't on (Select or Erase). */
  offBuild?: boolean;
  from?: Vec2 | null;
}

export interface GuideMark {
  n: number;
  x: number;
  y: number;
  state: 'next' | 'later' | 'done';
}

export interface GuideStep {
  id: GuideStepId;
  /** The n of "Step n of 6"; null beside a result. */
  number: number | null;
  text: string;
  /** The second line: how to stop laying wood, or how to start again. */
  note: string | null;
  /** The test IDs of the controls to press next. */
  outline: string[];
  marks: GuideMark[];
}

/** The road, and the triangles and joined tops over it. */
function shapeOf(design: Design) {
  const pos = positionsOf(design, level.anchors);
  const x = (id: string) => pos.get(id)!.x;
  const road = design.members.filter((m) => m.material === 'road').sort((p, q) => x(p.a) + x(p.b) - x(q.a) - x(q.b));
  const wood = design.members.filter((m) => m.material === 'wood');
  const across = (id: string, list = wood) => list.flatMap((m) => (m.a === id ? [m.b] : m.b === id ? [m.a] : []));
  const linked = (a: string, b: string) => a === b || across(a).includes(b);

  const reached = new Set(['A1']);
  for (const id of reached) for (const next of across(id, road)) reached.add(next); // a Set's loop takes in what's added
  // The tops of each road piece's triangles: wood from both its ends to one joint off the road (which is at y = 0).
  const tops = road.map((m) => across(m.a).filter((j) => across(m.b).includes(j) && pos.get(j)!.y));
  return {
    pos,
    x,
    road,
    across,
    linked,
    tops,
    wooded: wood.length > 0,
    complete: reached.has('A2'),
    missing: road.filter((_, i) => !tops[i].length),
    joined: tops.slice(1).every((next, i) => tops[i].some((t) => next.some((u) => linked(t, u)))),
  };
}
type Shape = ReturnType<typeof shapeOf>;

/** Every road piece has a triangle and the tops are joined. */
const trussed = (s: Shape) => !s.missing.length && s.joined;

/** A piece just placed finished the road, the last triangle or the last top: the guide ends the wood there (AC-M19-18). */
export function finishes(before: Design, after: Design): boolean {
  const done = (d: Design) => {
    const s = shapeOf(d);
    const triangles = s.complete && !s.missing.length;
    return [s.complete, triangles, triangles && s.joined];
  };
  const was = done(before);
  return done(after).some((is, i) => is && !was[i]);
}

let analysed: [string, boolean, boolean] | null = null;
/** The design's key, whether it's stable, and whether a piece is over its limit: asked for on every frame, so kept. */
function analyse(design: Design, key: string) {
  if (analysed?.[0] !== key) {
    const a = analyseDesign(level, design, { loadCase: 'envelope' });
    analysed = [key, a.stable, Object.values(a.members).some((m) => m.utilisation > 1)]; // none if unstable
  }
  return analysed;
}

const at = (p: Vec2, q: Vec2 | null | undefined) => !!q && Math.abs(p.x - q.x) + Math.abs(p.y - q.y) < 1e-6;

/** The marks, numbered; `next` is the index of the one to click, or -1. */
const numbered = (points: Vec2[], done: (i: number) => boolean, next: number): GuideMark[] =>
  points.map((p, i) => ({ n: i + 1, x: p.x, y: p.y, state: done(i) ? 'done' : i === next ? 'next' : 'later' }));

/** 1, 2 and 3 on a road piece with no triangle: its left end, a top over its middle, its right end. */
function triangleMarks(design: Design, s: Shape, piece: Design['members'][number], from: Vec2 | null | undefined) {
  const [l, r] = s.x(piece.a) < s.x(piece.b) ? [piece.a, piece.b] : [piece.b, piece.a];
  // A leg to a joint of your own takes mark 2 with it, if wood can reach that joint from both ends.
  const reaches = (p: Vec2) => [l, r].every((end) => hypot(p.x - s.x(end), p.y - s.pos.get(end)!.y) <= MATERIALS.wood.maxLength + 1e-9);
  const own = (end: string) => s.across(end).find((j) => design.joints.some((q) => q.id === j) && s.pos.get(j)!.y && s.x(j) >= s.x(l) && s.x(j) <= s.x(r) && reaches(s.pos.get(j)!));
  const top = own(l) ?? own(r);
  const points = [s.pos.get(l)!, top ? s.pos.get(top)! : { x: Math.round(s.x(l) + s.x(r)) / 2, y: 1.5 }, s.pos.get(r)!];
  const [onLeft, onTop, onRight] = points.map((p) => at(p, from));
  const left = !!top && s.linked(l, top);
  const right = !!top && s.linked(r, top);
  // From a corner, the next click is one that lays a new side.
  const next = !from ? +left : onLeft ? (left ? -1 : 1) : onTop ? (left ? (right ? -1 : 2) : 0) : onRight && !right ? 1 : -1;
  return { next, marks: numbered(points, (i) => [left || onLeft, onTop, right || onRight][i], next) };
}

/** 1, 2, 3 … on your own tops from left to right; a top shared by two road pieces has one mark. `far` is the first {n}
 *  whose top and the next one aren't joined and are too far apart for one piece of wood, else 0. */
function topMarks(s: Shape, from: Vec2 | null | undefined) {
  const ids = [...new Set(s.tops.map((t) => t[0]))].sort((a, b) => s.x(a) - s.x(b));
  const points = ids.map((id) => s.pos.get(id)!);
  const open = (i: number) => i >= 0 && i + 1 < ids.length && !s.linked(ids[i], ids[i + 1]);
  const first = ids.findIndex((_, i) => open(i));
  const here = points.findIndex((p) => at(p, from));
  const far = points.findIndex((p, i) => open(i) && hypot(points[i + 1].x - p.x, points[i + 1].y - p.y) > MATERIALS.wood.maxLength + 1e-9) + 1;
  // Laying from a top, the next is a neighbour it isn't joined to yet. The one to drag ({far} + 1) comes before that.
  const next = far || (!from ? first : here < 0 ? -1 : open(here) ? here + 1 : open(here - 1) ? here - 1 : -1);
  return { next, far, marks: numbered(points, (i) => (!far && i === here) || i < first, next) };
}

export function guideStep(design: Design, lastResult: LastResult | null | undefined, inspected: boolean | undefined, pointer: PointerType = 'mouse', now: GuideNow = {}): GuideStep {
  const mouse = pointer === 'mouse';
  const click = mouse ? 'click' : 'tap';
  // Beside a result there's no step number and no mark.
  const beside = (id: GuideStepId, text: string, press: string): GuideStep => ({ id, number: null, text, note: null, outline: [press], marks: [] });
  if (lastResult?.passed) {
    const why = trussed(shapeOf(lastResult.design)) ? ' Triangles kept it from folding.' : '';
    return beside('done', `You built a bridge!${why} Press Next level to carry on.`, 'result-next');
  }

  const laying = !!(now.wood && now.from && !now.result);
  const stop = mouse ? 'press Esc' : 'tap Cancel';
  const note = laying ? `To stop laying wood, ${stop}.` : null;
  const step = (id: GuideStepId, number: number, text: string, outline: string[] = [], marks: GuideMark[] = []): GuideStep => ({
    id,
    number,
    text,
    note,
    outline: laying && !mouse ? [...outline, 'cancel-placement'] : outline,
    marks,
  });

  const s = shapeOf(design);
  const key = designKey(design);
  const [, stable, over] = s.complete ? analyse(design, key) : [key, false, false];
  if (now.result && lastResult) {
    if (lastResult.held) return beside('over-budget', 'It held, but it cost too much. Press Back to build and take some pieces out.', 'result-back');
    if (stable) return beside('close', 'Close! Press Explain to see which piece gave way.', now.explain ? 'result-back' : 'result-explain');
    return beside('fell', "It didn't hold. That's normal! Press Back to build.", 'result-back');
  }
  if (!s.complete)
    return s.road.length ? step('road', 1, 'Keep going: lay road all the way to the other side.') : step('road', 1, 'Your car needs a road. Press Lay road.', ['lay-road']);

  if (stable) {
    const retest = (text: string) => step('retest', 6, text, ['test-start']);
    // What happened to this bridge, only while it's the one in front of you.
    if (lastResult && designKey(lastResult.design) === key)
      return retest(lastResult.held ? 'Take some pieces out, then press Test.' : 'One piece gave way. Make your triangles taller, then press Test.');
    if (inspected) return retest(over ? 'One piece is working too hard. Try taller triangles, or press Test and see.' : 'Now press Test.');
    const praise = trussed(s) ? 'The triangles are done! ' : '';
    const text = now.analysing ? `${mouse ? 'Point at' : 'Tap'} any piece. Darker means closer to breaking.` : `${praise}Press Force Analysis to see how hard each piece is working, or press Test.`;
    return step('forces', 5, text, ['analysis-toggle', 'test-start']);
  }

  const willItHold = step('test', 2, 'Will it hold? Press Test to find out.', ['test-start']);
  if (!s.wooded && !lastResult) return willItHold;
  const wood = ['material-wood'];
  // Wood isn't in hand: press Build first, then Wood. (Wood pressed in Select would change a selected piece.)
  const takeUp = (id: GuideStepId, number: number, why: string) => step(id, number, `${why} Press ${now.offBuild ? 'Build' : 'Wood'}.`, now.offBuild ? ['tool-build'] : wood);
  /** With wood in hand: the mark to click, or `whole` before you've started. A piece started where it doesn't help has
   *  none, so the card says how to stop and names the mark that's next once you do. */
  const laid = (id: GuideStepId, number: number, marksFrom: (from?: Vec2 | null) => { next: number; marks: GuideMark[] }, whole: (list: number[]) => string, count: string) => {
    const { next, marks } = marksFrom(now.from);
    const astray = laying && next < 0;
    let what = next > 0 || (next === 0 && now.from) ? `Now ${click} ${next + 1}.` : whole(marks.map((m) => m.n));
    if (astray) what = `${mouse ? 'Press Esc' : 'Tap Cancel'}, then start at ${marksFrom().next + 1}.`;
    const card = step(id, number, what + count, wood, marks);
    if (astray) card.note = s.wooded ? `Want to start again? ${mouse ? 'Press' : 'Tap'} Clear.` : null;
    return card;
  };
  if (s.missing.length) {
    const folded = lastResult?.fell && shapeOf(lastResult.design).complete;
    if (!now.wood) return takeUp('triangles', 3, folded ? 'The road folded at its joints. Triangles will hold it up.' : 'The road needs holding up.');
    return laid('triangles', 3, (from) => triangleMarks(design, s, s.missing[0], from), () => `Make a triangle: ${click} 1, 2 and 3.`, ` ${s.road.length - s.missing.length} of ${s.road.length} triangles done.`);
  }
  if (!s.joined) {
    const { far, marks } = topMarks(s, now.from);
    // Whatever tool is on: a top has to move before anything else can happen.
    if (far) return step('tops', 4, `${far} and ${far + 1} are too far apart to join. Press Select and drag them closer.`, ['tool-select'], marks);
    const why = "Join the tops so the triangles can't tip over";
    if (!now.wood) return takeUp('tops', 4, `${why}.`);
    return laid('tops', 4, (from) => topMarks(s, from), (list) => `${why}: ${click} ${list.slice(0, -1).join(', ')} and ${list.length}.`, '');
  }
  // Triangles and joined tops, yet something else can still move: a test and Explain will point at it.
  return willItHold;
}
