// Unit: Test mode session: real-time stepping, pause, slow motion and SimInfo.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import { parseLevelSpec } from '../../../src/core/level';
import { STRESS_COLOURS } from '../../../src/render/stress-colours';
import { outcomeText, SLOW_MOTION, TestSession } from '../../../src/ui/test-session';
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

describe('outcomeText', () => {
  it('describes each outcome', () => {
    expect(outcomeText(null)).toBe('');
    expect(outcomeText({ outcome: 'win', reason: 'reached_goal' })).toMatch(/Success/);
    for (const reason of ['vehicle_fell', 'stalled', 'timeout'] as const) expect(outcomeText({ outcome: 'lose', reason })).toMatch(/^Failed/);
  });
});
