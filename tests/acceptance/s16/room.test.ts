// S16 logic tests: the vehicle the card's button picks, and that it stays.
// Interface the build must provide:
//   DestroyRoom.heavier(): void   what destroy-heavier calls: the next vehicle in VEHICLE_CHOICES order, Traffic on, the bridge put back
//                                 whole, and the last disaster again at the same strength and spot. (The card's 0.5 s guard is the screen's.)
import { describe, expect, it } from 'vitest';
import type { EventKind, EventStrength } from '../../../src/core/event-plan';
import { choiceVehicles, VEHICLE_CHOICES } from '../../../src/core/vehicles';
import { checkImport } from '../../../src/sandbox/import-check';
import { STARTER } from '../../../src/sandbox/starter';
import { PROGRESS_KEY } from '../../../src/storage/progress';
import { DisasterRun } from '../../../src/ui/sandbox/disaster-run';
import { newGame } from '../m22/support/game';
import { Memory } from '../s01/fixtures';
import { braced, LADDER } from './support';

function setup() {
  const memory = new Memory();
  const game = newGame(memory);
  game.navigate('destroy', { kind: 'sandbox-copy' });
  const room = () => game.destroy!;
  const heavier = () => {
    const next = (room() as unknown as { heavier?: () => void }).heavier;
    expect(typeof next, 'DestroyRoom.heavier() exists').toBe('function');
    next!.call(room());
  };
  /** Calls the chosen disaster and runs it until the bridge has held. */
  const hold = (strength: EventStrength = 'strong') => {
    room().shake(strength);
    room().step(2200);
    expect(room().run.ending, 'fixture check: it held').toMatch(/^held/);
  };
  const openBraced = () => {
    const made = game.sandboxStore!.create({ level: STARTER.level, packId: STARTER.packId, name: 'Braced', start: 'empty', design: braced });
    expect(made).toMatchObject({ ok: true });
    game.navigate('destroy', { kind: 'sandbox-save', saveId: (made as { id: string }).id });
    expect(game.editor.design).toEqual(braced);
  };
  const onRoad = () => room().run.sim.vehicles.map((v) => v.id);
  return { memory, game, room, heavier, hold, openBraced, onRoad };
}

it('AC-S16-01: fixture check: the braced bridge passes the checks and holds a Strong earthquake with all six vehicles on it', () => {
  const rules = { materials: STARTER.level.materials, spending: 'unlimited', vehicles: 'choice' } as const;
  expect(checkImport(braced, STARTER.level, rules, 's1', JSON.stringify(braced))).toMatchObject({ ok: true });
  for (const vehicle of VEHICLE_CHOICES) {
    const run = new DisasterRun(STARTER.level, braced, { vehicle, traffic: true });
    run.shake('strong');
    for (let i = 0; i < 2200 && !run.ending; i++) run.step();
    expect(run.ending, vehicle).toBe('held');
  }
});

describe('AC-S16-02: one call', () => {
  for (const [kind, strength, look] of [
    ['quake', 'strong', null],
    ['monster', 'strong', 'rumble'],
    ['rock', 'extreme', 'meteor'],
  ] as [EventKind, EventStrength, string | null][]) {
    it(`AC-S16-02: ${strength} ${kind} comes again at the same spot, on the bridge put back whole, with the truck`, () => {
      const { game, room, openBraced, hold, heavier, onRoad } = setup();
      openBraced();
      room().run.choose(kind);
      hold(strength);
      const at = room().run.spot.at;
      heavier();
      const { run } = room();
      expect(game.vehicleChoice).toBe('truck');
      expect(onRoad()).toEqual(['truck']);
      expect(run).toMatchObject({ phase: 'shaking', strength, ending: null, firstBreak: null, traffic: true, lastKind: kind, look });
      expect(run.frame).toBe(0);
      expect(run.tally).toMatchObject({ broken: 0, loose: 0 });
      expect(run.spot.at).toBe(at);
      expect(room().view).toBe('live');
    });
  }

  it('AC-S16-02: with Traffic off, it turns Traffic on', () => {
    const { room, hold, heavier, onRoad } = setup();
    room().setTraffic(false);
    hold();
    expect(onRoad(), 'fixture check: the road was empty').toEqual([]);
    heavier();
    expect(room().run.traffic).toBe(true);
    expect(onRoad()).toEqual(['truck']);
  });
});

describe('AC-S16-03: the vehicle stays', () => {
  it('AC-S16-03: all the way to the train, and through Reset, Shake it! and Edit', () => {
    const { game, room, openBraced, hold, heavier, onRoad } = setup();
    openBraced();
    hold();
    for (const { to } of LADDER) {
      heavier();
      expect(game.vehicleChoice).toBe(to);
      room().step(2200);
      expect(room().run.ending, `${to} holds`).toBe('held');
      room().putBack();
      expect(onRoad()).toEqual(choiceVehicles(to));
      room().edit();
      expect(game.vehicleChoice).toBe(to);
      room().leaveEdit();
      expect(onRoad()).toEqual(choiceVehicles(to));
      room().shake('strong');
      expect(onRoad()).toEqual(choiceVehicles(to));
      room().step(2200);
    }
  });

  it('AC-S16-03: it isn’t an edit, saves with a copy, and writes no progress', () => {
    const { game, memory, room, hold, heavier } = setup();
    const before = memory.data.get(PROGRESS_KEY);
    memory.calls.length = 0;
    hold();
    heavier();
    room().step(2200);
    expect(room().edited).toBe(false);
    expect(room().leave('sandbox'), 'no leave question').toBe(false);

    game.navigate('destroy', { kind: 'sandbox-copy' });
    hold();
    heavier();
    const saved = room().save('With a truck');
    expect(saved).toMatchObject({ ok: true });
    expect(game.sandboxStore!.open((saved as { id: string }).id)).toMatchObject({ ok: true, vehicle: 'truck' });
    expect(game.vehicleChoice).toBe('truck');
    expect(memory.data.get(PROGRESS_KEY)).toBe(before);
    expect(memory.calls.filter((c) => c.endsWith(' ' + PROGRESS_KEY))).toEqual([]);
  });

  it('AC-S16-03: your own saved bridge keeps the heavier vehicle when you open it again', () => {
    const { game, room, openBraced, hold, heavier } = setup();
    openBraced();
    const saveId = (game.place as { saveId: string }).saveId;
    hold();
    heavier();
    expect(game.sandboxStore!.open(saveId)).toMatchObject({ ok: true, vehicle: 'truck' });
    game.navigate('destroy', { kind: 'sandbox-copy' });
    expect(game.vehicleChoice, 'fixture check: the starter has its car').toBe('car');
    game.navigate('destroy', { kind: 'sandbox-save', saveId });
    expect(game.vehicleChoice).toBe('truck');
    expect(room().edited).toBe(false);
  });

  it('AC-S16-03: another bridge opens with its own vehicle', () => {
    const { game, room, hold, heavier } = setup();
    hold();
    heavier();
    expect(game.vehicleChoice).toBe('truck');
    room().choose(null, 'towers');
    expect(room().bridge.ready, 'fixture check: the other bridge opened without a question').toBe('towers');
    expect(game.vehicleChoice).toBe('car');
  });
});
