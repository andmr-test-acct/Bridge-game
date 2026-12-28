import { expect, it } from 'vitest';
import { parseLevelSpec } from '../../src/core/level';
import { Game } from '../../src/game';
import { Camera } from '../../src/render/camera';
import { drawnStructure } from '../../src/render/structure';
import { drawnVehicles } from '../../src/render/vehicle-looks';
import { Progress } from '../../src/storage/progress';
import design from '../fixtures/designs/m4-king-post.json';
import level from '../fixtures/levels/m4-analysis.json';
import { diagnosisFixture } from '../support/diagnosis';

it('keeps the recorded crossing available while switching views and drops it on the first edit', () => {
  const fixture = diagnosisFixture('long-wood-strut');
  const game = new Game();
  game.openCustom({ ...fixture.level, materials: [...fixture.level.materials, 'steel'] });
  game.editor.loadDesign(JSON.stringify(fixture.designJson));
  game.startTest();
  const run = game.test!;
  for (let i = 0; i < 280 && !run.ended; i++) run.advance(0.25);
  expect(run.ended).toBe(true);
  game.finishTest();
  const id = game.result?.failure?.memberId;
  expect(id).toBeDefined();

  const camera = new Camera({ center: { x: 4, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } });
  game.showFix('where');
  const recorded = drawnVehicles(game, camera, 'test').filter((vehicle) => vehicle.look === 'test').map((vehicle) => vehicle.box);
  expect(recorded).toHaveLength(1);
  game.fixMore();
  const view = game.analysis;
  const picked = { kind: 'member', id };
  expect(view.forces()).toMatchObject({ source: 'test', picked, title: 'This piece reached its limit and broke' });
  expect(drawnVehicles(game, camera, 'fa').map((vehicle) => vehicle.box)).toEqual(recorded);
  expect(drawnStructure(game, camera).members.find((member) => member.id === id)?.nearLimit).toMatchObject({ kind: 'stripes' });

  view.setView('all');
  expect(view.forces()?.source).toBe('estimate');
  view.setView('pull');
  expect(view.forces()).toMatchObject({ source: 'test', picked, title: 'This piece is squeezed' });
  game.builder.setMaterial('steel');
  expect(game.editor.design.members.find((member) => member.id === id)?.material).toBe('steel');
  expect(view.forces()).toMatchObject({ source: 'estimate', picked });
  game.editor.undo();
  expect(view.forces()).toMatchObject({ source: 'estimate', picked });
});

it('picks a piece on a touch tap near a joint and preserves the pick during a joint drag', () => {
  const game = new Game(parseLevelSpec(level));
  game.editor.loadDesign(JSON.stringify(design));
  const view = game.analysis;
  const at = (x: number, y: number) => ({ world: { x, y }, pxToWorld: 0.01, pointerType: 'touch' as const });
  view.toggle();
  game.builder.setTool('select');
  game.builder.pointerDown(at(1.84, 1.84));
  expect(game.builder.selection).toEqual({ kind: 'joint', id: 'J2' });
  game.builder.pointerUp(at(1.84, 1.84));
  const picked = { kind: 'member', id: 'M3' };
  expect(view.forces()).toMatchObject({ source: 'estimate', picked });
  const before = view.forces()?.share;

  game.builder.pointerDown(at(2, 2));
  game.builder.pointerMove(at(2, 3));
  game.builder.pointerUp(at(2, 3));
  expect(game.editor.positions().get('J2')).toEqual({ x: 2, y: 3 });
  expect(view.forces()).toMatchObject({ source: 'estimate', picked });
  expect(view.forces()?.share).not.toBe(before);
  expect(game.editor.deleteMember('M3').ok).toBe(true);
  expect(view.forces()).toMatchObject({ moving: true, source: null, share: null, picked: null });
});

it('remembers the view for the session when storage refuses the write', () => {
  const progress = new Progress({
    getItem: () => null,
    setItem: () => { throw new Error('Storage is full'); },
    removeItem: () => {},
  }, [level.id]);
  const game = new Game(parseLevelSpec(level), progress);
  game.analysis.toggle();
  game.analysis.setView('pull');
  game.analysis.toggle();
  game.analysis.toggle();
  expect(game.analysis.forces()).toMatchObject({ view: 'pull' });
  expect(new Game(parseLevelSpec(level), progress).analysis.view).toBe('hard');
});
