// S10 PR A (AC-S10-01): a snow plan is JSON-safe plain data, nothing changes for the other disasters, and the new code keeps S3's rules.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseEventPlan } from '../../../src/core/event-plan';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import { eventRun, plan, SITE, starter, stepFrames, STRENGTHS } from '../s03/support';
import { visit } from '../s05/fixtures';
import { snowAt } from './fixtures';

const snow = { version: 1, kind: 'snow', strength: 'severe', startFrame: 30, seed: 5 };
const code = (file: string) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));

describe('AC-S10-01', () => {
  it.each(STRENGTHS)('AC-S10-01: a %s snow plan is accepted and survives a JSON round trip unchanged', (strength) => {
    const input = { ...snow, strength };
    const parsed = parseEventPlan(JSON.parse(JSON.stringify(input)));
    expect(parsed).toStrictEqual({ ok: true, plan: input });
    if (parsed.ok) expect(parseEventPlan(JSON.parse(JSON.stringify(parsed.plan)))).toStrictEqual(parsed);
  });

  it('AC-S10-01: a snow plan with an aim is refused without throwing', () => {
    expect(parseEventPlan(snow).ok, 'fixture check: without an aim it is accepted').toBe(true);
    for (const aim of [0, 7, null, '7', NaN, undefined]) {
      const parsed = parseEventPlan({ ...snow, aim });
      expect(parsed.ok, String(aim)).toBe(false);
      if (!parsed.ok) expect(parsed.reason.length).toBeGreaterThan(5);
    }
  });

  it('AC-S10-01: the other plans parse as before, and there is no meteor or avalanche kind', () => {
    expect(parseEventPlan(snow).ok, 'fixture check: snow exists').toBe(true);
    for (const input of [plan('strong'), { ...snow, kind: 'monster', aim: 7 }, { ...snow, kind: 'rock', aim: 7 }])
      expect(parseEventPlan(input)).toStrictEqual({ ok: true, plan: input });
    expect(parseEventPlan({ ...plan('strong'), aim: 7 }).ok, 'a quake has no aim').toBe(false);
    for (const kind of ['meteor', 'avalanche']) {
      expect(parseEventPlan({ ...snow, kind }).ok, kind).toBe(false);
      expect(parseEventPlan({ ...snow, kind, aim: 7 }).ok, kind).toBe(false);
    }
  });

  // hashes-world.json is pinned by S9's AC-S9-01, and M18d1 adds to it, so it isn't pinned again here.
  it('AC-S10-01: the frozen checkpoint files of earlier disasters are not regenerated', () => {
    expect(readdirSync('src/physics/events'), 'fixture check: the slice is in').toContain('snow.ts');
    const frozen: Record<string, string> = {
      hashes: '2a7d0a52ee640ba3ce0b7c0429a4cb6b310862c2f3b4687a45a41ab1dd5740f4',
      'hashes-events': 'f511790fbaa009f967366cb33b2556670530804d34c4c3ca6b9f6804f649ddf0',
      'hashes-monster': '54dac3495c583af9f8a4551f6161f29179ada410b8a17a51908b43b6ee4a644b',
      'hashes-rocks': 'ba8b0e4e99b1901fd13ed6f9686e6da5554383c847c06939287ea2bf8acb596b',
    };
    for (const [file, hash] of Object.entries(frozen))
      expect(createHash('sha256').update(readFileSync(`tests/fixtures/determinism/${file}.json`)).digest('hex'), file).toBe(hash);
  });

  it('AC-S10-01: snow.ts and the events code use no DOM, host clock, chance or inexact maths', () => {
    const list = ['src/core/event-plan.ts', ...files('src/physics/events')];
    expect(list).toContain('src/physics/events/snow.ts');
    for (const file of list) expect(code(file), file).not.toMatch(/Math\.(random|hypot|cbrt|sin|cos|pow)|\b(Date|window|document|performance)\b|\*\*/);
  });

  it('AC-S10-01: every snow call of the simulation sits inside if (this.events)', async () => {
    const ts = await import('typescript');
    const path = 'src/physics/dynamic/simulation.ts';
    const file = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
    const guarded: boolean[] = [];
    function walk(node: import('typescript').Node) {
      if (ts.isCallExpression(node) && node.expression.getText(file) === 'this.events.snow') {
        let parent = node.parent;
        while (parent && !(ts.isIfStatement(parent) && parent.expression.getText(file) === 'this.events')) parent = parent.parent;
        guarded.push(Boolean(parent));
      }
      ts.forEachChild(node, walk);
    }
    walk(file);
    expect(guarded, 'at least one call, all guarded').toContain(true);
    expect(guarded).not.toContain(false);
  }, 20000);

  it.each([['quake', plan('severe')], ['monster', visit('severe')], ['rock', { ...visit('severe'), kind: 'rock' as 'monster' }]] as const)(
    'AC-S10-01: in a %s run in which no snow is called, snow(t) stays null and frames have no snow', (_name, p) => {
      const { sim, events } = eventRun(SITE, starter(), p);
      for (let i = 0; i < 60; i++) {
        stepFrames(sim, 5);
        expect(snowAt(events, sim.frameIndex / 60)).toBeNull();
        expect(sim.eventMoment).not.toHaveProperty('snow');
      }
    }, 20000);

  it('AC-S10-01: an ordinary run has no events at all, static analysis never sees snow, and no level or save holds a plan', () => {
    expect(snowAt(createEvents(plan('strong')), 0), 'fixture check: snow exists').toBeNull();
    expect(createSimulation(SITE, starter()).eventMoment).toBeUndefined();
    for (const file of files('src/physics/static')) expect(code(file), file).not.toMatch(/snow|events\//i);
    for (const file of [...files('src/levels'), ...files('src/storage'), ...files('src/sandbox'), 'src/core/level.ts', 'src/core/level-schema.ts'].filter((f) => f.endsWith('.ts')))
      expect(code(file), file).not.toMatch(/EventPlan|parseEventPlan/);
  });
});
