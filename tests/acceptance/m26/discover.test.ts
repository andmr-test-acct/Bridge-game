// M26, Discover with the Sydney Harbour Bridge: the logic (criteria in docs/acceptance/M26-discover-sydney.md).
import { describe, expect, it } from 'vitest';
import { serializeDesign } from '../../../src/core/design';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { BRIDGES } from '../../../src/discover/bridges';
import { Game } from '../../../src/game';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { VEHICLES } from '../../../src/core/vehicles';
import { overLengthMembers } from '../../../tools/lib/over-length';
import { PROGRESS_KEY, Progress } from '../../../src/storage/progress';
import { memory } from '../m24/support/continue';

const sydney = BRIDGES[0];
const start = (storage = memory()) =>
  ({ storage, game: new Game(DEFAULT_LEVEL, new Progress(storage, ALL_LEVELS.map((l) => l.id)), storage) });
const openSydney = (game: Game) => game.navigate('build', { kind: 'discover', id: sydney.id });
const pieces = (game: Game) => serializeDesign(game.editor.design);

describe('M26 Discover', () => {
  it('AC-M26-05: the built bridge is legal and carries the car, truck and heavy truck at 37, 46 and 60% (with AC-M26-11)', () => {
    const { level, design } = sydney;
    expect(overLengthMembers(level, design)).toEqual([]);
    for (const [id, peak] of [['car', 37], ['truck', 46], ['heavy-truck', 60]] as const) {
      const withVehicle = { ...level, vehicles: [id] };
      const envelope = analyseDesign(withVehicle, design, { loadCase: 'envelope' });
      expect(Math.round(envelope.critical!.utilisation * 100), id).toBe(peak);
      const run = createSimulation(withVehicle, design, { vehicles: [{ vehicle: VEHICLES[id] }] }).runUntilDone();
      expect(run.outcome, id).toBe('win');
    }
  });

  it('AC-M26-13: your changes are kept, and Restore original is one step that Undo takes back', () => {
    const { game, storage } = start();
    openSydney(game);
    const original = pieces(game);
    expect(game.vehicleChoice).toBe('heavy-truck');
    game.editor.deleteMember(game.editor.design.members[20].id);
    const changed = pieces(game);
    expect(changed).not.toBe(original);
    game.navigate('menu');
    openSydney(game);
    expect(pieces(game)).toBe(changed);
    const again = start(storage).game; // after a reload
    openSydney(again);
    expect(pieces(again)).toBe(changed);
    again.famous.restore();
    expect(pieces(again)).toBe(original);
    again.editor.undo();
    expect(pieces(again)).toBe(changed);
  });

  it('AC-M26-14: nothing done in Discover touches level progress or Continue', () => {
    const { game, storage } = start();
    const before = storage.getItem(PROGRESS_KEY);
    openSydney(game);
    game.editor.deleteMember(game.editor.design.members[20].id);
    game.famous.restore();
    expect(storage.getItem(PROGRESS_KEY)).toBe(before);
    expect(game.resume).toBeNull();
  });

  it('AC-M26-19: export saves a named Sandbox copy with your bridge and vehicle, and leaves Discover alone (with AC-M26-20)', () => {
    const { game, storage } = start();
    openSydney(game);
    game.setVehicleChoice('truck');
    game.editor.deleteMember(game.editor.design.members[20].id);
    const mine = pieces(game);
    const saved = game.famous.export('My harbour bridge');
    expect(saved.ok).toBe(true);
    const save = game.sandboxStore!.open((saved as { id: string }).id);
    expect(save.ok && serializeDesign(save.design)).toBe(mine);
    expect(save.ok && save.vehicle).toBe('truck');
    game.navigate('build', { kind: 'sandbox-save', saveId: (saved as { id: string }).id });
    expect(game.level.name).toBe('My harbour bridge');
    game.editor.deleteMember(game.editor.design.members[5].id);
    openSydney(game);
    expect(pieces(game)).toBe(mine);
    expect(storage.getItem(PROGRESS_KEY) ?? '').not.toContain('discover');
  });
});
