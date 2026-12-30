// S17 PR A (AC-S17-01): a tornado plan is JSON-safe plain data, nothing changes for the other disasters, and the new code keeps
// S3's rules. Contract: fixtures.ts.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseEventPlan } from '../../../src/core/event-plan';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import { eventRun, plan, SITE, starter, stepFrames, STRENGTHS } from '../s03/support';
import { visit } from '../s05/fixtures';
import { windAt } from './fixtures';

const tornado = { version: 1, kind: 'tornado', strength: 'severe', startFrame: 30, seed: 5 };
const code = (file: string) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));

describe('AC-S17-01', () => {
  it.each(STRENGTHS)('AC-S17-01: a %s tornado plan is accepted and survives a JSON round trip unchanged', (strength) => {
    const input = { ...tornado, strength };
    const parsed = parseEventPlan(JSON.parse(JSON.stringify(input)));
    expect(parsed).toStrictEqual({ ok: true, plan: input });
    if (parsed.ok) expect(parseEventPlan(JSON.parse(JSON.stringify(parsed.plan)))).toStrictEqual(parsed);
  });

  it('AC-S17-01: a tornado plan with an aim is refused without throwing', () => {
    expect(parseEventPlan(tornado).ok, 'fixture check: without an aim it is accepted').toBe(true);
    for (const aim of [0, 7, null, '7', NaN, undefined]) {
      const parsed = parseEventPlan({ ...tornado, aim });
      expect(parsed.ok, String(aim)).toBe(false);
      if (!parsed.ok) expect(parsed.reason.length).toBeGreaterThan(5);
    }
  });

  it('AC-S17-01: the other plans parse as before', () => {
    expect(parseEventPlan(tornado).ok, 'fixture check: tornado exists').toBe(true);
    for (const input of [plan('strong'), { ...tornado, kind: 'monster', aim: 7 }, { ...tornado, kind: 'rock', aim: 7 }, { ...tornado, kind: 'snow' }])
      expect(parseEventPlan(input)).toStrictEqual({ ok: true, plan: input });
    for (const kind of ['quake', 'snow']) expect(parseEventPlan({ ...tornado, kind, aim: 7 }).ok, `${kind} has no aim`).toBe(false);
    for (const kind of ['wind', 'twister']) expect(parseEventPlan({ ...tornado, kind }).ok, kind).toBe(false);
  });

  // The files as they were on main when these tests were written (2026-12-30). hashes-world.json isn't pinned (M18 adds to it).
  it('AC-S17-01: the frozen checkpoint files of earlier disasters are not regenerated', () => {
    expect(readdirSync('src/physics/events'), 'fixture check: the slice is in').toContain('tornado.ts');
    const frozen: Record<string, string> = {
      hashes: '2a7d0a52ee640ba3ce0b7c0429a4cb6b310862c2f3b4687a45a41ab1dd5740f4',
      'hashes-events': 'f511790fbaa009f967366cb33b2556670530804d34c4c3ca6b9f6804f649ddf0',
      'hashes-monster': '54dac3495c583af9f8a4551f6161f29179ada410b8a17a51908b43b6ee4a644b',
      'hashes-rocks': 'ba8b0e4e99b1901fd13ed6f9686e6da5554383c847c06939287ea2bf8acb596b',
      'hashes-snow': 'bfb3db8490295eb7371b4d7afe3c94d48d372b229a1a81b3893af519d5f0b181',
    };
    for (const [file, hash] of Object.entries(frozen))
      expect(createHash('sha256').update(readFileSync(`tests/fixtures/determinism/${file}.json`)).digest('hex'), file).toBe(hash);
  });

  it('AC-S17-01: tornado.ts and the events code use no DOM, host clock, chance or inexact maths', () => {
    const list = ['src/core/event-plan.ts', ...files('src/physics/events')];
    expect(list).toContain('src/physics/events/tornado.ts');
    for (const file of list) expect(code(file), file).not.toMatch(/Math\.(random|hypot|cbrt|sin|cos|pow)|\b(Date|window|document|performance)\b|\*\*/);
  });

  it('AC-S17-01: every wind call of the simulation sits inside if (this.events)', async () => {
    const ts = await import('typescript');
    const path = 'src/physics/dynamic/simulation.ts';
    const file = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
    const guarded: boolean[] = [];
    function walk(node: import('typescript').Node) {
      if (ts.isCallExpression(node) && /^this\.events!?\??\.wind$/.test(node.expression.getText(file))) {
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
    'AC-S17-01: in a %s run with no tornado, wind(t) stays null and frames have no tornado', (_name, p) => {
      const { sim, events } = eventRun(SITE, starter(), p);
      for (let i = 0; i < 60; i++) {
        stepFrames(sim, 5);
        expect(windAt(events, sim.frameIndex / 60)).toBeNull();
        expect(sim.eventMoment).not.toHaveProperty('tornado');
      }
    }, 20000);

  it('AC-S17-01: an ordinary run has no events, static analysis never sees a tornado, and no level or save holds a plan', () => {
    expect(windAt(createEvents(plan('strong')), 0), 'fixture check: wind exists').toBeNull();
    expect(createSimulation(SITE, starter()).eventMoment).toBeUndefined();
    for (const file of files('src/physics/static')) expect(code(file), file).not.toMatch(/tornado|events\//i);
    for (const file of [...files('src/levels'), ...files('src/storage'), ...files('src/sandbox'), 'src/core/level.ts', 'src/core/level-schema.ts'].filter((f) => f.endsWith('.ts')))
      expect(code(file), file).not.toMatch(/EventPlan|parseEventPlan/);
  });
});
