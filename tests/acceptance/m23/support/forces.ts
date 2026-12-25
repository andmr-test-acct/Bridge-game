// Force Analysis's simple view: what its logic tests do in the game, without a page. The words are in forces-words.ts.
//
// CONTRACT for the build (docs/acceptance/M23-force-analysis.md, "Conventions", plus these). Slice B:
//   src/ui/analysis-view.ts   AnalysisView (game.analysis) gains
//     view: 'hard' | 'pull' | 'all'    the view in use, 'hard' the first time;  setView(view)   the strip's buttons
//     forces(): ForcesInfo | null      what the strip says and shows; null while it's closed, and in the compare view
//       view, source ('test' | 'estimate'; null while the bridge can move), picked ({ kind: 'member' | 'anchor', id } | null; what you point at isn't
//       picked), title, text (it may hold <b> round the bold word), share (what the scale points at, 1 at the limit; null without a pointer), moving
//   localStorage 'bridge-game.forces'   the view used last: 'hard', 'pull' or 'all'. Anything else counts as never used
//   window.__bridgeTest.getForces()     the same as forces(), with no <b>
//   window.__bridgeTest.getFixMarks()   also what the first two views outline, on frames that draw it
//   getAnalysis() is still about All the forces: its load case, slider and colours are kept while another view is open
// Slice A (stripes):
//   src/render/structure.ts   DrawnMember gains nearLimit: null | { kind: 'stripes' | 'dashes'; colour; alpha }, and `pattern` is null with it
import { expect } from 'vitest';
import type { LevelSpec } from '../../../../src/core/level';
import type { Vec2 } from '../../../../src/core/geometry';
import type { Game } from '../../../../src/game';
import { ALL_LEVELS } from '../../../../src/levels/packs';
import { Camera } from '../../../../src/render/camera';
import { drawnStructure, type DrawnMember } from '../../../../src/render/structure';
import { wrongAttempt, wrongDesign } from '../../../support/wrong-attempts';
import type { DesignJson } from '../../m17/support/engineer';
import { triangles } from './fix';
import type { FixGame } from './fix-game';
import { openOn, run, type Setup } from './game';
import type { ForcesInfo, ForcesView } from './forces-words';

export * from './forces-words';
export type ForcesGame = Omit<FixGame, 'analysis'> & Game & { analysis: Game['analysis'] & { view: ForcesView; setView(v: ForcesView): void; forces(): ForcesInfo | null } };
export type NearMember = DrawnMember & { nearLimit: null | { kind: 'stripes' | 'dashes'; colour: string; alpha: number } };

export const LEVELS = ALL_LEVELS as readonly LevelSpec[];
export const levelOf = (id: string) => LEVELS.find((l) => l.id === id)!;
export const wrong = (id: string) => wrongDesign(levelOf(id), wrongAttempt(id)) as DesignJson;
export const STEEL = 'stronger-stuff';
/** Level 3 all in wood, at full height: M18 is squeezed until it breaks, with the car on the bridge. */
export const wood = triangles(levelOf(STEEL), 1, 'wood');

export const at = (id = STEEL, setup: Setup = {}) => {
  const g = openOn(id, { ...setup, stored: { 'bridge-game.seen': `demo,discovery,${id}`, ...setup.stored } });
  return { ...g, game: g.game as unknown as ForcesGame };
};
/** The level open with this bridge, and Force Analysis open from the toolbar. */
export function opened(id: string, design: unknown, view: ForcesView = 'hard', setup: Setup = {}) {
  const g = at(id, setup);
  g.game.editor.restore(structuredClone(design) as never);
  g.game.analysis.toggle();
  if (view !== 'hard') g.game.analysis.setView(view);
  return g;
}
/** Test it, then Help me fix it, Where, Open Force Analysis. */
export function openFromTest(game: ForcesGame, design: unknown) {
  const result = run(game, design as DesignJson);
  expect(result.passed, 'fixture check: it fails').toBe(false);
  game.showFix('where');
  game.fixMore();
  expect(game.analysis.open, 'fixture check: Force Analysis is open').toBe(true);
  return result;
}
export const said = (game: ForcesGame) => {
  const f = game.analysis.forces()!;
  return [f.title, f.text.replace(/<\/?b>/g, '')];
};
export const middle = (game: Game, id: string): Vec2 => {
  const m = game.editor.design.members.find((q) => q.id === id)!;
  const pos = game.editor.positions();
  const [a, b] = [pos.get(m.a)!, pos.get(m.b)!];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
};
/** Zoomed in close, so that a short stone isn't all joint. */
const at_ = (game: Game, world: Vec2) => ({ world, pxToWorld: 0.005, pointerType: game.builder.pointerType, onTags: true });
/** Press a piece with Select: its middle, or beside it where another piece crosses there. */
export function pick(game: Game, id: string): void {
  if (game.builder.tool !== 'select') game.builder.setTool('select');
  const m = game.editor.design.members.find((q) => q.id === id)!;
  const pos = game.editor.positions();
  const [a, b] = [pos.get(m.a)!, pos.get(m.b)!];
  const p = [0.5, 0.4, 0.6, 0.3, 0.7].map((t) => at_(game, { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })).find((q) => {
    game.builder.pointerMove(q);
    return game.builder.hoveredMember() === id;
  })!;
  expect(p, `fixture check: ${id} can be pressed`).toBeDefined();
  game.builder.pointerDown(p);
  game.builder.pointerUp(p);
}
export const point = (game: Game, world: Vec2) => game.builder.pointerMove(at_(game, world));
/** Take the mouse off the bridge. */
export const leave = (game: Game) => game.builder.pointerLeave();
export const camera = () => new Camera({ center: { x: 7, y: 0 }, zoom: 50, viewport: { width: 1366, height: 768 } });
export const drawn = (game: Game): NearMember[] => drawnStructure(game, camera()).members as NearMember[];
export const pieceOf = (game: Game, id: string) => drawn(game).find((m) => m.id === id)!;
