import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { LEVELS } from '../../../src/levels';
import { budgetFactor, calibrate } from '../../../src/validation/calibrate';
import { buildMesh, strongestMaterial } from '../../../src/validation/mesh';
import { mulberry32 } from '../../../src/validation/random';
import { formatJson, formatReport, summarise } from '../../../src/validation/report';
import type { LevelReport } from '../../../src/validation/validate';
import { loaded, rawFixture } from '../../support/validation';
import { byId } from '../../support/level-ids';

describe('mulberry32', () => {
  it('is deterministic per seed, in [0, 1), and differs between seeds', () => {
    const a = mulberry32(7);
    const b = mulberry32(7);
    const xs = Array.from({ length: 50 }, () => a());
    expect(xs).toEqual(Array.from({ length: 50 }, () => b()));
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
    expect(mulberry32(8)()).not.toBe(mulberry32(7)());
  });
});

describe('calibrate', () => {
  it('runs the factor from 1.5 to 1.3 and rounds the budget up, ★★★ down, ★★ to the nearest $10', () => {
    expect(budgetFactor(1)).toBeCloseTo(1.5, 12);
    expect(budgetFactor(10)).toBeCloseTo(1.3, 12);
    expect(calibrate(1821, 1)).toEqual({ budget: 2750, stars: { two: 2330, three: 1910 } });
    expect(calibrate(1000, 10)).toEqual({ budget: 1300, stars: { two: 1180, three: 1050 } });
  });
  it('never puts ★★★ below the cost, and needs a difficulty', () => {
    expect(calibrate(9, 1).stars.three).toBe(9);
    expect(() => calibrate(100, undefined)).toThrow('difficulty: needed to calibrate the budget');
  });
});

describe('strongestMaterial and buildMesh', () => {
  it('picks the strongest non-road material: steel where allowed, else wood; none for road alone', () => {
    expect(strongestMaterial(['road', 'wood', 'steel'])).toBe('steel');
    expect(strongestMaterial(['road', 'wood'])).toBe('wood');
    expect(strongestMaterial(['road', 'wood', 'cable'])).toBe('wood');
    expect(strongestMaterial(['road'])).toBeNull();
  });

  it('links every grid point to its neighbours, lays road along the road line, and keeps the pairs distinct', () => {
    const level = LEVELS[0] as LevelSpec;
    const mesh = buildMesh(level);
    const pairs = new Set(mesh.members.map((m) => [m.a, m.b].sort().join('|')));
    expect(pairs.size).toBe(mesh.members.length);
    expect(mesh.members.filter((m) => m.material === 'road')).toHaveLength(8);
    expect(mesh.members.filter((m) => m.material !== 'road').every((m) => m.material === 'wood')).toBe(true);
    for (const j of mesh.joints) expect(level.anchors.some((a) => a.x === j.x && a.y === j.y), `${j.id} isn't an anchor`).toBe(false);
  });

  it('with a pier bought, its top is a node of the mesh; materials can be restricted', () => {
    const river = byId(LEVELS, 'river-crossing') as LevelSpec;
    const mesh = buildMesh(river, { piers: ['P1'], materials: ['road', 'wood'] });
    expect(mesh.piers).toEqual(['P1']);
    expect(mesh.members.some((m) => m.a === 'P1' || m.b === 'P1')).toBe(true);
    expect(mesh.members.every((m) => m.material === 'road' || m.material === 'wood')).toBe(true);
  });

  it('a sloped road gets its pieces along the line, and an off-grid anchor links to the grid points within a step', () => {
    const { level } = loaded(rawFixture('fx-medium'));
    const sloped: LevelSpec = { ...level, road: { start: { x: 0, y: 0 }, end: { x: 6, y: 1.5 } }, anchors: [...level.anchors, { id: 'AX', x: 3.4, y: 0.4, type: 'rock', support: 'pin' }] };
    const mesh = buildMesh(sloped);
    const road = mesh.members.filter((m) => m.material === 'road');
    expect(road.length).toBeGreaterThanOrEqual(6);
    expect(mesh.members.some((m) => m.a === 'AX' || m.b === 'AX')).toBe(true);
  });
});

describe('the report', () => {
  const pass: LevelReport = { file: null, index: 1, id: 'a', name: 'A', status: 'pass', checks: [{ name: 'schema', status: 'pass', code: null, message: 'schema' }] };
  const bad: LevelReport = {
    file: 'x/b.json',
    index: 2,
    id: null,
    name: null,
    status: 'fail',
    checks: [
      { name: 'schema', status: 'fail', code: 'schema', message: 'schema: not valid JSON' },
      { name: 'w', status: 'warn', code: 'calibration-drift', message: 'calibration-drift: old' },
      { name: 'i', status: 'info', code: null, message: 'note' },
    ],
  };

  it('counts levels passed and failed and the warnings', () => {
    const s = summarise([pass, bad], 1.5);
    expect([s.passed, s.failed, s.warnings, s.seconds]).toEqual([1, 1, 1, 1.5]);
  });

  it('prints one block per level, ✓ ! ✗ · lines, and the summary line', () => {
    const text = formatReport(summarise([pass, bad], 1.5));
    expect(text.split('\n')).toEqual(['Level 1, A (a)', '  ✓ schema', 'Level 2, x/b.json', '  ✗ schema: not valid JSON', '  ! calibration-drift: old', '  · note', '2 levels: 1 passed, 1 failed, 1 warnings (1.5 s)']);
    expect(formatReport(summarise([pass], 0.2))).toContain('1 level: 1 passed, 0 failed, 0 warnings (0.2 s)');
  });

  it('the JSON has the same figures', () => {
    const j = JSON.parse(formatJson(summarise([pass, bad], 2))) as { levels: unknown[]; passed: number; failed: number; warnings: number; seconds: number };
    expect([j.levels.length, j.passed, j.failed, j.warnings, j.seconds]).toEqual([2, 1, 1, 1, 2]);
  });
});
