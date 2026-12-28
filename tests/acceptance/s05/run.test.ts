// PR B. Card actions (including the special Try button) are exercised in room.spec.
import { expect, it } from 'vitest';
import { DisasterRun } from '../../../src/ui/sandbox/disaster-run';
import { monsterSpot, nextSpot } from '../../../src/sandbox/monster-spot';
import { eventRun, plan } from '../s03/support';
import { damaged, first, heavy, original, road, seeds, wider } from './fixtures';
import type { Run } from './contract';

function make(bridge = original(), traffic = true) {
  const r = new DisasterRun(bridge.level, bridge.design, { vehicle: 'car', traffic }) as Run;
  expect(r.disaster, 'Destroy it opens with Earthquake').toBe('quake');
  r.choose('monster');
  return r;
}
function step(r: Run, n: number) {
  for (let i = 0; i < n; i++) r.step();
}
function finish(r: Run) {
  for (let i = 0; i < 2200 && !r.ending; i++) r.step();
  expect(r.phase).toBe('ended');
}
const hit = (r: Run, aim: number) => {
  r.step();
  expect(r.history.frames.at(-1)?.event).toMatchObject({ monster: { aim } });
};
it('AC-S5-04: a thousand seeds repeat on the inward half metres of the middle 60 percent', () => {
  for (const start of [0, -3]) for (let i = 1; i <= 1000; i++) {
    const span = { start: { x: start }, end: { x: start + 12 } };
    const at = monsterSpot(span, i);
    expect(at).toBe(monsterSpot(span, i));
    expect(Number.isInteger(at * 2)).toBe(true);
    expect(at - start).toBeGreaterThanOrEqual(2.5);
    expect(at - start).toBeLessThanOrEqual(9.5);
  }
});
it('AC-S5-04: fixed starter seeds and First crossing seed 1', () => {
  expect(seeds.map((_, i) => monsterSpot(road, i + 1))).toEqual(seeds);
  expect(monsterSpot({ start: { x: 0 }, end: { x: 8 } }, 1)).toBe(4.5);
});
it('AC-S5-04: nextSpot skips the duplicate half metre at seed 9', () => {
  expect(nextSpot(road, 8)).toEqual({ seed: 10, at: 6 });
});
it('AC-S5-04: surprise at 7, hold, then another surprise hits 8', () => {
  const r = make();
  expect(r.spot).toEqual({ at: 7, moves: false, shown: false, aiming: false, seed: 1 });
  expect(r.look).toBeNull();
  r.call('strong'); hit(r, 7); finish(r);
  expect(r.ending).toBe('held');
  expect(r.spot).toMatchObject({ at: 7, moves: true, shown: false });
  r.call('strong'); hit(r, 8);
  expect(r.spot.seed).toBe(2);
});
it('AC-S5-04: Put it back after a hold reveals 7 and cancels the move', () => {
  const r = make();
  r.call('strong'); finish(r); r.putBack();
  expect(r.spot).toMatchObject({ at: 7, moves: false, shown: true });
  expect(r.frame).toBe(0);
  expect(r.history.frames[0].vehicles).toHaveLength(1);
  r.call('strong'); hit(r, 7);
});
it('AC-S5-04: cut keeps the ring, New spot advances it without calling', () => {
  const r = make();
  r.call('severe'); finish(r);
  expect(r.spot).toMatchObject({ at: 7, moves: false, shown: true });
  r.putBack(); r.call('severe'); hit(r, 7); finish(r);
  r.newSpot();
  expect(r.spot).toMatchObject({ at: 8, moves: false, shown: true, seed: 2 });
  expect(r.phase).toBe('ended');
});
it('AC-S5-04: aim clamps and rounds, survives restore and hides only while Earthquake is chosen', () => {
  const r = make(original(), false);
  for (const [x, at] of [[-2, 0], [14, 12], [7.26, 7.5]]) {
    r.aim(x);
    expect(r.spot).toEqual({ at, moves: false, shown: true, seed: null, aiming: true });
  }
  r.call('severe'); hit(r, 7.5); finish(r); r.putBack();
  expect(r).toMatchObject({ disaster: 'monster', traffic: false, strength: 'severe', tally: { broken: 0, pieces: 24 } });
  r.choose('quake'); expect(r.spot.shown).toBe(false);
  r.choose('monster'); expect(r.spot).toMatchObject({ at: 7.5, shown: true, aiming: true });
  r.aimOff();
  expect(r.spot).toMatchObject({ moves: false, shown: false, aiming: false });
  expect(r.spot.at).not.toBe(7.5);
});
it('AC-S5-05: from frame 0 through 329 neither kind can interrupt a visit or change its fist', () => {
  const r = make();
  r.call('strong');
  for (let f = 0; f < 330; f++) {
    expect(r.ready).toBe(false);
    if ([60, 110, 220, 329].includes(f)) {
      r.aim(3); r.call('extreme'); r.choose('quake'); r.call('severe'); r.choose('monster');
    }
    r.step();
    expect(r.look).toBe('rumble');
    if (f < 329) expect(r.history.frames.at(-1)?.event).toMatchObject({ monster: { aim: 7, look: 'rumble' } });
  }
  expect(r.ready).toBe(true);
  r.call('extreme'); hit(r, 3);
  expect(r.look).toBe('rift');
});
it('AC-S5-05: frame 59 is guarded, frame 60 replaces a quake, visits consume no quake seeds', () => {
  const r = make();
  r.shake('strong'); step(r, 59);
  r.choose('monster'); r.call('extreme');
  expect(r.strength).toBe('strong');
  expect(r.ready).toBe(false);
  r.step(); expect(r.ready).toBe(true);
  r.call('strong'); hit(r, 7);
  expect(r.history.frames.at(-1)?.event?.acceleration).toEqual({ x: 0, y: 0 });
  step(r, 329);
  r.shake('strong');
  const control = eventRun(original().level, original().design, plan('strong', { seed: 2, startFrame: r.frame }));
  control.events.beginFrame(r.frame);
  step(r, 12);
  expect(r.history.frames.at(-1)?.event).toEqual(control.events.moment(r.frame / 60));
});
for (const [name, build, strength, aim] of [
  ['starter', original, 'severe', 7], ['First crossing', first, 'extreme', 4.5], ['Wider gap', wider, 'extreme', 7],
] as const) it(`AC-S5-05: ${name} shows all three thumps after an early cut and ends at departure`, () => {
  const r = make(build());
  r.call(strength);
  for (const f of [105, 165, 225, 329]) {
    step(r, f - r.frame);
    expect(r.ending).toBeNull();
    expect(r.history.frames.at(-1)?.event).toMatchObject({ monster: { aim } });
  }
  expect(r.firstBreak!.frame).toBeLessThan(110);
  finish(r);
  expect(['cut', 'fell']).toContain(r.ending);
  expect(r.frame).toBeGreaterThanOrEqual(330);
  expect(r.frame).toBeLessThanOrEqual(331);
});
for (const traffic of [true, false]) it(`AC-S5-05: Heavy river earns held-extreme, traffic ${traffic}, closest uses acting frames`, () => {
  const r = make(heavy(), traffic);
  r.call('extreme'); finish(r);
  expect(r.ending).toBe('held-extreme');
  expect(r.tally).toMatchObject({ broken: 0, loose: 0 });
  const frames = r.history.frames.filter(f => f.index > 0 && f.index < 330);
  const peak = Math.max(...frames.map(f => Math.max(...f.utilisation)));
  expect(r.closest?.share).toBeCloseTo(peak, 6);
  expect(frames.find(f => f.index === r.closest!.frame)?.utilisation).toContain(peak);
}, 10000);
it('AC-S5-05: Stone viaduct stays open after losing M34 and switching keeps the damage', () => {
  const r = make(damaged());
  r.aim(3); r.call('severe'); finish(r);
  expect(r.ending).toBe('damaged');
  expect(r.firstBreak).toMatchObject({ frame: 104, piece: 'M34' });
  expect(r.tally).toEqual({ broken: 1, pieces: 72, loose: 0 });
  const frame = r.frame;
  r.choose('quake'); r.call('strong'); r.step();
  expect(r.frame).toBe(frame + 1);
  expect(r.tally.broken).toBe(1);
  expect(r.firstBreak?.piece).toBe('M34');
}, 10000);
