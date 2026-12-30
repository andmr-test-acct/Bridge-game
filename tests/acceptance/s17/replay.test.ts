// S17 PR A (AC-S17-06): replay runs no simulation, so a tornado run's frames carry the tornado, and the replay's window covers
// the whole moment. Window lengths are the criteria's "Probed 2026-12-30" notes. Contract: fixtures.ts.
import { describe, expect, it } from 'vitest';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import { EventHistory } from '../../../src/replay/event-history';
import { frameOf, type ReplayFrame } from '../../../src/replay/frame';
import { SITE, starter as siteStarter, stepFrames, STRENGTHS, plan } from '../s03/support';
import { visit } from '../s05/fixtures';
import { newRun, press, quietEvents, readyBridges, seconds, tornadoCall, tornadoModule, tornadoPlan, type TornadoFrame } from './fixtures';
import { destroyRoom, runOf, twist, type Room } from './room';

const tornadoOf = (frame: ReplayFrame) => (frame.event as { tornado?: TornadoFrame } | undefined)?.tornado;

describe('AC-S17-06: the frames', () => {
  it.each(STRENGTHS)('AC-S17-06: %s frames carry the tornado only while it is there', async (strength) => {
    const { funnelX } = await tornadoModule();
    const events = quietEvents();
    events.traffic.repeat = true;
    const sim = createSimulation(SITE, siteStarter(), { events });
    for (let i = 0; i < 30; i++) {
      sim.step();
      expect(frameOf(sim).event).not.toHaveProperty('tornado');
    }
    events.command(tornadoCall(strength));
    const out: ReplayFrame[] = [];
    for (let i = 0; i < 600; i++) {
      sim.step();
      out.push(frameOf(sim));
    }
    for (const [i, f] of out.slice(0, 478).entries()) {
      const t = tornadoOf(f)!;
      expect(t, `frame ${i} after the call`).toBeDefined();
      expect(t.strength).toBe(strength);
      expect(t.since).toBeCloseTo((i + 1) / 60, 1);
      expect(t.x).toBeCloseTo(funnelX(t.since, 0, 12), 6);
    }
    for (const f of out.slice(481)) expect(f.event).not.toHaveProperty('tornado');
  }, 20000);

  it('AC-S17-06: the first break keeps its cause and its tornado, however old', () => {
    const events = createEvents(tornadoPlan('severe'));
    events.traffic.repeat = true;
    const sim = createSimulation(SITE, siteStarter(), { events });
    const history = new EventHistory(sim);
    for (let i = 0; i < 1900; i++) {
      sim.step();
      history.capture();
    }
    const cause = { kind: 'tornado', strength: 'severe', acting: true };
    expect(history.firstBreak?.cause).toEqual(cause);
    const frame = history.firstBreak!.frame;
    expect(frame.index, 'older than the 20 s window').toBeLessThan(sim.frameIndex - 1200);
    expect(tornadoOf(frame)).toBeDefined();
    expect(history.frames[0]).toEqual(frame);
  }, 20000);

  it('AC-S17-06: runs with no tornado have no tornado key', () => {
    const windy = createSimulation(SITE, siteStarter(), { events: createEvents(tornadoPlan('strong')) });
    stepFrames(windy, 30);
    expect(tornadoOf(frameOf(windy)), 'fixture check: a tornado records it').toBeDefined();
    for (const p of [plan('severe'), visit('severe'), { ...visit('severe'), kind: 'rock' as 'monster' }, { version: 1, kind: 'snow' as 'quake', strength: 'severe', startFrame: 0, seed: 1 } as const]) {
      const sim = createSimulation(SITE, siteStarter(), { events: createEvents(p) });
      for (let i = 0; i < 200; i++) {
        sim.step();
        expect(frameOf(sim).event).not.toHaveProperty('tornado');
      }
    }
  }, 20000);
});

/** Plays a room's tornado until it leaves the live view, and gives its replay: after a held run, by pressing watch. */
function replayOf(at: Room, strength: 'severe' | 'extreme') {
  twist(at, strength);
  at.room.step(4000);
  const run = runOf(at);
  expect(run.ending, 'fixture: the run ended').not.toBeNull();
  if (at.room.view === 'card') at.room.watch();
  expect(at.room.view).toBe('replay');
  const frames = at.room.clip!.frames;
  return { run, from: frames[0].index, to: frames.at(-1)!.index };
}
type Shown = ReturnType<typeof replayOf>;
/** AC-S17-06's window after a fall. */
function window({ run, from, to }: Shown) {
  const first = Math.min(run.firstBreak!.frame, run.cutAt ?? Infinity, ...run.taken.map((t) => t.frame));
  expect(from, 'from 0.8 s before the first of them').toBe(Math.max(0, first - 48));
  const last = Math.max(run.firstBreak!.frame + 120, ...run.taken.map((t) => t.frame + 180));
  const expected = Math.min(last, from + 420, run.frame);
  expect(Math.abs(to - expected), `to ${to}, expected ${expected}`).toBeLessThanOrEqual(1);
  expect(to - from, 'never longer than 7 s').toBeLessThanOrEqual(420);
}

describe('AC-S17-06: the replay window', () => {
  it('AC-S17-06: after a fall on the starter, the whole moment', () => {
    const shown = replayOf(destroyRoom({ site: 'starter' }), 'severe');
    expect(['fell', 'cut']).toContain(shown.run.ending);
    expect(shown.run.taken, 'fixture check: the car was taken').toHaveLength(1);
    window(shown);
  }, 30000);

  // A ready-made bridge isn't one of S13's saves, so this one reads the run's own frames.
  // Revised 2026-12-30 (the user): the built engine first breaks it at 6.08 s, not the throwaway's 6.62 s.
  it('AC-S17-06: Low rider at Severe is the longest: picked up at 2.68 s, nothing breaks until 6.08 s', () => {
    const low = readyBridges().find((b) => b.name === 'Low rider')!;
    const run = press(newRun(low), 'severe');
    expect(Math.abs(seconds(run.taken[0].frame) - 2.68)).toBeLessThanOrEqual(0.03);
    expect(Math.abs(seconds(run.firstBreak!.frame) - 6.08)).toBeLessThanOrEqual(0.05);
    const end = Math.max(run.firstBreak!.frame + 120, run.taken[0].frame + 180);
    const clip = run.clip(run.taken[0].frame - 48, end);
    expect(clip.length, 'every frame of it is kept').toBe(end - run.taken[0].frame + 48 + 1);
    // Revised 2026-12-30 (the user): with the first break at 6.08 s this clip is 6.22 s, so the old 6.6 s bound no longer fits.
    expect(seconds(clip.length)).toBeGreaterThan(6.1);
    expect(seconds(clip.length)).toBeLessThanOrEqual(7);
  }, 30000);

  it.each([['Heavy river', 'heavy', 'severe'], ['Heavy river', 'heavy', 'extreme']] as const)(
    'AC-S17-06: after a held run that lost the car (%s, %s, %s), from 0.8 s before the pick-up to the end of the flight', (_name, site, strength) => {
      const shown = replayOf(destroyRoom({ site }), strength);
      expect(shown.run.ending).toMatch(/^held/);
      expect(shown.run.taken).toHaveLength(1);
      const [{ frame }] = shown.run.taken;
      expect(shown.from).toBe(frame - 48);
      expect(Math.abs(shown.to - (frame + 180))).toBeLessThanOrEqual(1);
    }, 30000);
});
