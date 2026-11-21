// M8 acceptance: help never changes a run (AC-M8-21).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions):
//   The simulation never reads a design's origin or the level's hints. Two runs of the same members, one with the
//   guide on, every hint revealed and origin 'solution', and one with none of that, give bit-for-bit identical
//   SimResults and M7 replay logs (frameCount, resultFrame and marks).
//   src/game.ts: Game gains revealHint() (reveals the current level's next hint), showSolution() (what confirming
//   Show solution does: the solution panel opens and the guide turns on for this visit) and a read-only
//   `help: { confirmed: boolean; panelOpen: boolean; guideOn: boolean; hintsCollapsed: boolean }`.
//   ResultInfo gains `assisted` and `hintsUsed`. Editor.loadSolution(design) marks the design origin 'solution'.
//   M7 (src/ui/test-session.ts): TestSession(level, design) exposes `replaySource` ({ frameCount, resultFrame, marks }).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign, serializeDesign, type Design } from '../../../src/core/design';
import { Editor, type EditResult } from '../../../src/core/editor';
import { parseLevelSpec, type LevelSpec } from '../../../src/core/level';
import { Game, type ResultInfo } from '../../../src/game';
import { referenceOf } from '../../../src/learning/solution';
import { LEVELS } from '../../../src/levels';
import { Progress } from '../../../src/storage/progress';
import { TestSession } from '../../../src/ui/test-session';
import { REPO_ROOT } from '../../support/repo';

type EditorM8 = Editor & { loadSolution(design: Design): EditResult };
type GameM8 = Game & {
  revealHint(): void;
  showSolution(): void;
  readonly help: { confirmed: boolean; panelOpen: boolean; guideOn: boolean; hintsCollapsed: boolean };
};
type ResultM8 = ResultInfo & { assisted: boolean; hintsUsed: number };
const originOf = (d: Design): unknown => (d as Design & { origin?: unknown }).origin;

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');
const MAX_FRAMES = 63 * 60 + 60;

function memory() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
}

/** The first place two values differ, comparing every number with Object.is; null when identical. */
function difference(a: unknown, b: unknown, at = '$'): string | null {
  if (typeof a === 'number' && typeof b === 'number') return Object.is(a, b) ? null : `${at}: ${a} vs ${b}`;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return a === b ? null : `${at}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`;
  if (Array.isArray(a) !== Array.isArray(b)) return `${at}: array vs object`;
  if (ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) return difference(Array.from(a as ArrayLike<number>), Array.from(b as ArrayLike<number>), at);
  const ka = Object.keys(a).sort();
  const kb = Object.keys(b).sort();
  if (ka.join() !== kb.join()) return `${at}: keys [${ka.join()}] vs [${kb.join()}]`;
  for (const k of ka) {
    const d = difference((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${at}.${k}`);
    if (d) return d;
  }
  return null;
}

/** Play a session to the end of its play-on; return what the run produced. */
function playOut(session: TestSession) {
  while (!session.ended) {
    if (session.sim.frameIndex >= MAX_FRAMES) throw new Error('the run never ended');
    session.advance(0.25);
  }
  const src = session.replaySource;
  const positions = session.sim.nodes.map((id) => session.sim.position(id));
  return { result: session.sim.result(), frameCount: src.frameCount, resultFrame: src.resultFrame, marks: src.marks, positions };
}

describe('AC-M8-21: help never changes a run', () => {
  it('AC-M8-21: the same members with origin "solution" and the level’s hints, or own and without hints, run bit-for-bit the same', () => {
    // Two scenarios: First crossing's reference under its car (a pass), and the 12 m wood Warren under the truck
    // (members break, so the replay has failure and break marks).
    const first = LEVELS[0] as LevelSpec & { hints?: string[] };
    const warrenLevel = parseLevelSpec({ ...JSON.parse(read('levels/balance-12m.json')), vehicles: ['truck'] });
    const warren = parseDesign(read('designs/balance-warren.json'), { anchorIds: ['A1', 'A2'] });
    const scenarios: [string, LevelSpec & { hints?: string[] }, Design][] = [
      ['First crossing', first, referenceOf(first)!],
      ['wood Warren under the truck', { ...warrenLevel, hints: ['One.', 'Two.', 'Three.'] }, warren],
    ];
    expect(first.hints, 'fixture check: First crossing has hints (AC-M8-11)').toHaveLength(3);
    for (const [name, level, design] of scenarios) {
      const { hints: _hints, ...bare } = level;
      void _hints;
      const helped = playOut(new TestSession(level, { ...structuredClone(design), origin: 'solution' } as Design));
      const plain = playOut(new TestSession(bare as LevelSpec, structuredClone(design)));
      expect(difference(helped, plain), name).toBeNull();
      if (name.startsWith('wood')) expect(plain.marks.some((m) => m.kind === 'failure'), 'fixture check: the Warren fails').toBe(true);
      else expect(plain.result.outcome, 'fixture check: the reference passes').toBe('win');
    }
  });

  it('AC-M8-21: a run with the guide on, all hints revealed and the loaded solution equals a run of the same members built as your own', () => {
    const helpedGame = new Game(undefined, new Progress(memory(), LEVELS.map((l) => l.id))) as GameM8;
    helpedGame.openLevel(0);
    for (let i = 0; i < 3; i++) helpedGame.revealHint();
    (helpedGame.editor as EditorM8).loadSolution(referenceOf(helpedGame.level)!);
    helpedGame.showSolution();
    expect(helpedGame.help, 'fixture check: the guide is on').toMatchObject({ panelOpen: true, guideOn: true });
    expect(originOf(helpedGame.editor.design)).toBe('solution');

    const plainGame = new Game(undefined, new Progress(memory(), LEVELS.map((l) => l.id))) as GameM8;
    plainGame.openLevel(0);
    const own = { ...helpedGame.editor.design } as Design & { origin?: unknown };
    delete own.origin;
    plainGame.editor.loadDesign(serializeDesign(own));
    expect(plainGame.help.guideOn).toBe(false);
    expect(originOf(plainGame.editor.design)).toBeUndefined();

    const runs = [helpedGame, plainGame].map((game) => {
      game.startTest();
      const session = game.test!;
      const out = playOut(session);
      game.finishTest();
      return { out, result: game.result as ResultM8 };
    });
    expect(runs[0].result, 'fixture check: the helped run is scored as helped').toMatchObject({ passed: true, assisted: true, hintsUsed: 3 });
    expect(runs[1].result).toMatchObject({ passed: true, assisted: false, hintsUsed: 0 });
    expect(difference(runs[0].out, runs[1].out)).toBeNull();
    const { assisted: _a, hintsUsed: _h, ...helpedRest } = runs[0].result;
    const { assisted: _b, hintsUsed: _i, ...plainRest } = runs[1].result;
    void [_a, _h, _b, _i];
    expect(helpedRest, 'everything else on the result panel is the same').toEqual(plainRest);
  });
});
