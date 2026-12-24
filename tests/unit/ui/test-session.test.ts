// Unit: Test mode session: real-time stepping, pause, slow motion and SimInfo.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import { parseLevelSpec } from '../../../src/core/level';
import { STRESS_COLOURS } from '../../../src/render/stress-colours';
import { outcomeText, playOnSeconds, SLOW_MOTION, TestSession } from '../../../src/ui/test-session';
import { REPO_ROOT } from '../../support/repo';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');
const session = () =>
  new TestSession(parseLevelSpec(JSON.parse(read('levels/m4-analysis.json'))), parseDesign(read('designs/m4-king-post.json'), { anchorIds: ['A1', 'A2'] }));

describe('TestSession', () => {
  it('simulates as many 1/60 s frames as real time has passed, carrying the remainder', () => {
    const s = session();
    expect(s.advance(0.01)).toBe(0);
    expect(s.advance(0.01)).toBe(1);
    expect(s.advance(0.2)).toBe(12);
    expect(s.sim.time).toBeCloseTo(13 / 60, 9);
  });

  it('pauses, plays and runs slow motion at a quarter speed', () => {
    const s = session();
    s.pause();
    expect(s.advance(1)).toBe(0);
    s.slowMotion();
    expect(s).toMatchObject({ paused: false, speed: SLOW_MOTION });
    expect(s.advance(0.2)).toBe(3);
    s.togglePause();
    expect(s.paused).toBe(true);
    s.play();
    expect(s).toMatchObject({ paused: false, speed: 1 });
  });

  it('drops real time beyond a quarter second in one frame (e.g. a hidden tab)', () => {
    const s = session();
    expect(s.advance(10)).toBe(15);
  });

  it('reports every member with its band and the band colour', () => {
    const s = session();
    s.advance(0.5);
    const info = s.info();
    expect(info).toMatchObject({ running: true, paused: false, speed: 1, outcome: null });
    expect(info.members.map((m) => m.id)).toEqual(['M1', 'M2', 'M3', 'M4', 'M5']);
    for (const m of info.members) expect(m.colour).toBe(STRESS_COLOURS[m.band]);
  });
});

describe('TestSession: the end of a run (AC-M5-22)', () => {
  const timed = () => new TestSession(parseLevelSpec({ ...JSON.parse(read('levels/m4-analysis.json')), timeLimit: 0.5 }), parseDesign(read('designs/m4-king-post.json'), { anchorIds: ['A1', 'A2'] }));

  it('the clock stops at the result; the scene plays on (2 s after a loss), then the run ends', () => {
    const s = timed();
    while (!s.sim.outcome) s.advance(1 / 60);
    expect(s.time).toBeCloseTo(0.5, 9);
    expect(s.ended).toBe(false);
    for (let i = 0; i < 60; i++) s.advance(1 / 60);
    expect(s.sim.time).toBeCloseTo(1.5, 9);
    expect(s.ended).toBe(false);
    expect(s.info()).toMatchObject({ time: s.time, ended: false });
    for (let i = 0; i < 200; i++) s.advance(1 / 60);
    expect(s.sim.time).toBeCloseTo(0.5 + playOnSeconds('lose'), 9);
    expect(s.info()).toMatchObject({ ended: true, outcome: { outcome: 'lose', reason: 'timeout' } });
    expect(s.advance(1)).toBe(0);
  });

  it('once ended, the speed controls do nothing', () => {
    const s = timed();
    while (!s.ended) s.advance(0.25);
    s.slowMotion();
    s.pause();
    s.togglePause();
    expect(s).toMatchObject({ paused: false, speed: 1 });
  });

  it('starts at the speed it is given, and lists its vehicles', () => {
    const s = new TestSession(parseLevelSpec({ ...JSON.parse(read('levels/m4-analysis.json')), vehicles: ['truck', 'truck'] }), parseDesign(read('designs/m4-king-post.json'), { anchorIds: ['A1', 'A2'] }), SLOW_MOTION);
    expect(s.info()).toMatchObject({ speed: SLOW_MOTION, vehicles: ['truck', 'truck'] });
  });
});

describe('outcomeText', () => {
  it('describes each outcome', () => {
    expect(outcomeText(null)).toBe('');
    expect(outcomeText({ outcome: 'win', reason: 'reached_goal' })).toMatch(/Success/);
    for (const reason of ['vehicle_fell', 'stalled', 'timeout'] as const) expect(outcomeText({ outcome: 'lose', reason })).toMatch(/^Failed/);
  });
});

describe('TestSession.toggleSlow (AC-M20-30)', () => {
  it('changes the speed and nothing else, paused or not, until the run has stopped', () => {
    const s = session();
    s.toggleSlow();
    expect([s.paused, s.speed]).toEqual([false, SLOW_MOTION]);
    s.pause();
    s.toggleSlow();
    expect([s.paused, s.speed]).toEqual([true, 1]);
    s.play();
    for (let i = 0; i < 1000 && !s.ended; i++) s.advance(0.25);
    s.toggleSlow();
    expect(s.speed).toBe(1);
  }, 60_000);
});
