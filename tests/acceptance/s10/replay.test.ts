// S10 PR A (AC-S10-06): replay runs no simulation, so a snowstorm run's frames carry the snow.
import { describe, expect, it } from 'vitest';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import { EventHistory } from '../../../src/replay/event-history';
import { frameOf, type ReplayFrame } from '../../../src/replay/frame';
import { plan, SITE, starter as siteStarter, stepFrames, STRENGTHS } from '../s03/support';
import { visit } from '../s05/fixtures';
import { newRun, press, quietEvents, snowCall, snowPlan, starter, type SnowFrame } from './fixtures';

const snowOf = (frame: ReplayFrame) => (frame.event as { snow?: SnowFrame } | undefined)?.snow;

describe('AC-S10-06: a snowstorm can be replayed', () => {
  it.each(STRENGTHS)('AC-S10-06: %s frames carry the snow from the first call on, and since is null once it stops', (strength) => {
    const events = quietEvents();
    events.traffic.repeat = true;
    const sim = createSimulation(SITE, siteStarter(), { events });
    for (let i = 0; i < 30; i++) {
      sim.step();
      expect(frameOf(sim).event).not.toHaveProperty('snow');
    }
    events.command(snowCall(strength));
    const out: ReplayFrame[] = [];
    for (let i = 0; i < 600; i++) {
      sim.step();
      out.push(frameOf(sim));
    }
    const full = { strong: 0.2, severe: 1.5, extreme: 2.5 }[strength];
    for (const [i, f] of out.entries()) {
      const s = snowOf(f);
      expect(s, `frame ${i} after the call`).toBeDefined();
      for (const v of [s!.pile, s!.laid, s!.road, s!.front]) expect(Number.isFinite(v)).toBe(true);
    }
    // The first frame after the call is one frame into it.
    expect(snowOf(out[179])!.since).toBeCloseTo(3, 1);
    expect(snowOf(out[179])!.pile).toBeCloseTo(full / 2, 1);
    expect(snowOf(out[599])).toMatchObject({ since: null, pile: full });
    expect(snowOf(out[599])!.front).toBe(strength === 'extreme' ? 1 : 0);
  }, 20000);

  it('AC-S10-06: a frame keeps its own copy, so later steps do not move its snow', () => {
    const events = createEvents(snowPlan('severe'));
    const sim = createSimulation(SITE, siteStarter(), { events });
    stepFrames(sim, 30);
    const frame = frameOf(sim);
    expect(snowOf(frame)).toBeDefined();
    const was = JSON.stringify(snowOf(frame));
    stepFrames(sim, 90);
    expect(JSON.stringify(snowOf(frame))).toBe(was);
  });

  it('AC-S10-06: the first break keeps its cause and its snow, however old', () => {
    const events = createEvents(snowPlan('severe'));
    events.traffic.repeat = true;
    const sim = createSimulation(SITE, siteStarter(), { events });
    const history = new EventHistory(sim);
    for (let i = 0; i < 1600; i++) {
      sim.step();
      history.capture();
    }
    const cause = { kind: 'snow', strength: 'severe', acting: true };
    expect(history.firstBreak?.cause).toEqual(cause);
    const frame = history.firstBreak!.frame;
    expect(frame.index, 'older than the 20 s window').toBeLessThan(sim.frameIndex - 1200);
    expect(snowOf(frame)!.pile).toBeGreaterThan(0);
    expect(history.frames[0]).toEqual(frame);
  }, 20000);

  it('AC-S10-06: frames of runs with no snow called have no snow key and are as before', () => {
    const snowed = createSimulation(SITE, siteStarter(), { events: createEvents(snowPlan('strong')) });
    stepFrames(snowed, 30);
    expect(snowOf(frameOf(snowed)), 'fixture check: snow records them').toBeDefined();
    for (const p of [plan('severe'), visit('severe'), { ...visit('severe'), kind: 'rock' as 'monster' }]) {
      const sim = createSimulation(SITE, siteStarter(), { events: createEvents(p) });
      for (let i = 0; i < 200; i++) {
        sim.step();
        expect(frameOf(sim).event).not.toHaveProperty('snow');
      }
    }
    expect(createSimulation(SITE, siteStarter()).eventMoment).toBeUndefined();
  }, 20000);

  it('AC-S10-06: in Destroy it the key is there until the bridge is whole again, also under another disaster', () => {
    const run = press(newRun(starter()), 'strong');
    expect(snowOf(run.history.frames.at(-1)!)).toBeDefined();
    press(run, 'strong', 'quake', 4000);
    expect(run.history.frames.slice(-10).every((f) => snowOf(f)?.since === null)).toBe(true);
    run.putBack();
    expect(run.history.frames.every((f) => snowOf(f) === undefined)).toBe(true);
    press(run, 'strong', 'quake');
    expect(run.history.frames.length).toBeGreaterThan(60);
    expect(run.history.frames.every((f) => snowOf(f) === undefined)).toBe(true);
  }, 30000);
});
