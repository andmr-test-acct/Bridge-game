// AC-S3-03 (Node half): the same plan, seed and commands give the same run. The Chromium half is determinism-browser.spec.ts.
// The stored fixture does not exist until the build records it, so the fixture test fails clearly until then.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../../support/repo';
import { eventCases } from './event-cases';
import { fingerprint, fingerprintAll } from './fingerprint';
import { eventRun, NEVER, plan, positions, SITE, starter, stepFrames } from './support';

const HASHES = path.join(REPO_ROOT, 'tests/fixtures/determinism/hashes-events.json');

describe('AC-S3-03', () => {
  it('AC-S3-03: hashes-events.json holds checkpoints for the starter and First crossing at each strength, and Node matches them', () => {
    expect(fs.existsSync(HASHES), 'tests/fixtures/determinism/hashes-events.json exists (the build records it)').toBe(true);
    const stored = JSON.parse(fs.readFileSync(HASHES, 'utf8')) as { runs: Record<string, { frames: number; checkpoints: string[] }> };
    const cases = eventCases();
    expect(Object.keys(stored.runs).sort()).toEqual(cases.map((c) => c.name).sort());
    for (const run of Object.values(stored.runs)) expect(run.checkpoints.length, 'fixture check: not empty').toBeGreaterThanOrEqual(5);
    expect(fingerprintAll(cases)).toEqual(stored.runs);
  });

  it('AC-S3-03: the same plan twice gives the same checkpoints, and a different seed gives a different shake', () => {
    const base = { name: 'starter', level: SITE, design: starter() };
    const once = fingerprint({ ...base, plan: plan('severe', { seed: 7 }) });
    expect(fingerprint({ ...base, plan: plan('severe', { seed: 7 }) })).toEqual(once);
    expect(fingerprint({ ...base, plan: plan('severe', { seed: 8 }) }).checkpoints.at(-1)).not.toBe(once.checkpoints.at(-1));
  });

  it('AC-S3-03: a press of Shake it takes effect at the start of the next frame and is recorded with that frame', () => {
    const quiet = plan('severe', { startFrame: NEVER });
    const pressed = eventRun(SITE, starter(), quiet);
    const control = eventRun(SITE, starter(), quiet);
    stepFrames(pressed.sim, 30);
    stepFrames(control.sim, 30);
    pressed.events.command({ type: 'shake', strength: 'severe' });
    expect(pressed.events.commands, 'queued, not yet applied').toEqual([]);
    expect(positions(pressed.sim)).toEqual(positions(control.sim));
    pressed.sim.step();
    control.sim.step();
    expect(pressed.events.commands).toEqual([{ frame: 30, command: { type: 'shake', strength: 'severe' } }]);
    stepFrames(pressed.sim, 90);
    stepFrames(control.sim, 90);
    expect(positions(pressed.sim), 'the press shook the ground').not.toEqual(positions(control.sim));
  });

  it('AC-S3-03: the same commands at the same frames give the same run', () => {
    const run = () => {
      const r = eventRun(SITE, starter(), plan('severe', { startFrame: NEVER }));
      stepFrames(r.sim, 45);
      r.events.command({ type: 'shake', strength: 'extreme' });
      stepFrames(r.sim, 200);
      return r;
    };
    const a = run();
    expect(a.events.commands, 'fixture check: the press was recorded').toHaveLength(1);
    const b = run();
    expect(positions(b.sim)).toEqual(positions(a.sim));
    expect(b.events.commands).toEqual(a.events.commands);
  });

  it('AC-S3-03: the engine uses no Math.random, Date, Math.hypot, ** or platform trigonometry, and shakes with core/trig', () => {
    const dir = path.join(REPO_ROOT, 'src/physics/events');
    const files = [...fs.readdirSync(dir).map((f) => path.join(dir, f)), path.join(REPO_ROOT, 'src/core/event-plan.ts')];
    const code = files.map((f) => fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''));
    for (const [i, text] of code.entries()) expect(text, files[i]).not.toMatch(/Math\.(random|hypot|sin|cos|tan|asin|acos|atan2?|exp|pow|log\w*)\b|\bDate\b|\bperformance\b|\*\*/);
    expect(code.join('\n'), 'shapes use src/core/trig.ts').toMatch(/core\/trig['"]/);
  });
});
