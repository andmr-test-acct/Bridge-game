// AC-M18-33. core/level.insideTower(level,p) returns the blocking ID or null.
// validate-levels checks the reference, stored calibration and external known designs.
import fs from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as core from '../../../src/core/level';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import { SandboxStore } from '../../../src/sandbox/store';
import { Memory } from '../s01/fixtures';
import { Editor } from '../../../src/core/editor';
import { ALL_LEVELS } from '../../../src/levels/packs';
import * as statics from '../../../src/physics/static/analyse';
import * as margins from '../../../src/validation/robustness';
import { optimiseLevel } from '../../../src/validation/optimiser';
import { buildMesh } from '../../../src/validation/mesh';
import { templateStarts } from '../../../src/validation/templates';
import { checkFeasibility } from '../../../src/validation/feasibility';
import { npmScript, tempDir, writeLevels } from '../../support/validation';
import draft from '../../fixtures/m18/cable-stayed-draft.json';
import { FIRST_SIX } from './support/m18c';

const level = loadLevel(draft);
const reason = "That's a tower: join to its anchors";
const middle = { x: 9, y: 0 };
const left = { x: 8, y: 0 };
const right = { x: 10, y: 0 };
const bad = structuredClone(draft.reference);
bad.joints[18].x = 9; // Move L8, leaving both road lengths unchanged.
const cal = { design: bad, bestCost: 19239, seed: 1, steps: 50, optimiser: 1 };

it('AC-M18-33: optional scenery, valid widths inclusive, old levels still load without it', () => {
  const old = ALL_LEVELS.filter(l => l.pack !== 'world' || FIRST_SIX.some(id => id === l.id));
  expect(old).toHaveLength(16);
  for (const l of old) expect(l).not.toHaveProperty('towers');
  const towers = draft.towers.map((t, i) => ({ ...t, width: i ? 2 : 0.5 }));
  expect(loadLevel({ ...draft, towers })).toMatchObject({ towers });
  expect(new Editor(level).cost()).toBe(0);
});

for (const [change, error] of [
  [{ width: 0.49 }, 'towers[0].width: must be from 0.5 to 2 m'],
  [{ width: 2.01 }, 'towers[0].width: must be from 0.5 to 2 m'],
  [{ topY: 0 }, 'towers[0]: topY must be above the road'],
  [{ x: 7 }, 'towers[0]: has no anchor on it'],
  [{ x: 0 }, "towers[0]: the road's ends can't be inside a tower"],
  [{ x: 32 }, "towers[0]: the road's ends can't be inside a tower"],
] as const) {
  it(`AC-M18-33: ${JSON.stringify(change)} reports ${error}`, () => {
    const raw = structuredClone(draft);
    Object.assign(raw.towers[0], change);
    expect(validateLevel(raw)).toContain(error);
    expect(() => loadLevel(raw)).toThrow(error);
  });
}

for (const [path, raw] of [
  ['reference', { ...draft, reference: bad }],
  ['calibration.design', { ...draft, calibration: cal }],
] as const) {
  it(`AC-M18-33: validate-levels identifies the tower and joint in ${path}`, () => {
    const dir = tempDir();
    try {
      writeLevels(dir, { 'cable-stayed.json': raw });
      const r = npmScript('validate-levels', ['--dir', dir], 30000);
      const error = path + '.joints[18]: inside tower west';
      expect(r.stdout + r.stderr).toContain(error);
      expect(r.status).toBe(1);
      expect(validateLevel(raw)).toContain(error);
      expect(() => loadLevel(raw)).toThrow(error);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  }, 35000);
}

it('AC-M18-33: strict interior on both axes, even below the build area', () => {
  const inside = Reflect.get(core, 'insideTower') as (l: core.LevelSpec, p: typeof left) => string | null;
  expect(inside).toBeTypeOf('function');
  for (const { x, id } of draft.towers) {
    for (const y of [-9.99, 0, 7.49]) expect(inside(level, { x, y })).toBe(id);
    for (const p of [{ x, y: -10 }, { x, y: 7.5 }, { x: x - 0.25, y: 0 }, { x: x + 0.25, y: 0 }]) expect(inside(level, p)).toBeNull();
  }
});

it('AC-M18-33: a pin, an edge, an outside point and a crossing are legal, both ends checked', () => {
  const e = new Editor(level);
  expect(e.addMember(draft.anchors[2], left, 'cable').ok).toBe(true);
  expect(e.design.members[0].a).toBe('T1');
  expect(e.addMember(left, right, 'road').ok).toBe(true);
  expect(e.addMember(right, { x: 9.25, y: 1 }, 'steel').ok).toBe(true);
  const before = e.design;
  for (const [a, b] of [[left, middle], [middle, right]]) {
    expect(e.validateMember(a, b, 'steel')).toMatchObject({ ok: false, reason });
    expect(e.addMember(a, b, 'steel')).toMatchObject({ ok: false, reason });
    expect(e.design).toEqual(before);
  }
});

it('AC-M18-33: a move into a tower fails without moving the joint', () => {
  const e = new Editor(level);
  expect(e.addMember({ x: 7, y: 1 }, left, 'steel').ok).toBe(true);
  const before = e.design;
  const id = before.joints.find(j => j.x === 8)!.id;
  expect(e.validateMove(id, middle)).toMatchObject({ ok: false, reason });
  expect(e.moveJoint(id, middle)).toMatchObject({ ok: false, reason });
  expect(e.design).toEqual(before);
  expect(e.moveJoint(id, { x: 8.75, y: 0 }).ok).toBe(true);
});

it('AC-M18-33: a split cannot introduce a hidden joint, even if both new endpoints are legal', () => {
  const e = new Editor(level);
  expect(e.addMember(left, right, 'road').ok).toBe(true);
  const before = e.design;
  const split = { member: before.members[0].id, at: middle };
  expect(e.addMember(left, { x: 8, y: 2 }, 'steel', [split])).toMatchObject({ ok: false, reason });
  expect(e.design).toEqual(before);
});

function clear(d: { joints: typeof bad.joints }) {
  for (const t of draft.towers) expect(d.joints.filter(j => Math.abs(j.x - t.x) < t.width / 2 && j.y > t.bottomY && j.y < t.topY), t.id).toEqual([]);
}

it('AC-M18-33: mesh and template starts exclude both footprints', () => {
  const mesh = buildMesh(level);
  expect(mesh.joints.length).toBeGreaterThan(0);
  clear(mesh);
  const starts = templateStarts(level, level.materials, []);
  const { towers: _ignored, ...open } = draft;
  expect(templateStarts(loadLevel(open), level.materials, []).length).toBeGreaterThan(0);
  starts.forEach(clear);
});

it('AC-M18-33: reach cannot use two blocked grid columns as stepping stones', () => {
  const raw = structuredClone(draft);
  raw.buildArea.maxY = 1;
  raw.towers[0].width = 2;
  raw.towers[0].x = 9.5;
  const reach = (l: core.LevelSpec) => checkFeasibility(l).checks.find(c => c.code === 'reach')!.passed;
  const { reference: _r, hints: _h, why: _w, ...site } = raw;
  const { towers: _t, ...open } = site;
  expect(reach(loadLevel(open))).toBe(true);
  expect(reach(loadLevel(site))).toBe(false);
});

it('AC-M18-33: all designs checked during 50 optimiser steps keep the towers clear', () => {
  const staticChecks = vi.spyOn(statics, 'analyseDesign');
  const marginChecks = vi.spyOn(margins, 'checkReference');
  try {
    const r = optimiseLevel(level, { seed: 1, steps: 50, timeLimit: 90 });
    expect(r.stepsRun).toBe(50);
    expect(r.best).not.toBeNull();
    expect(staticChecks.mock.calls.length).toBeGreaterThan(1);
    expect(marginChecks.mock.calls.length).toBeGreaterThan(0);
    for (const [, d] of [...staticChecks.mock.calls, ...marginChecks.mock.calls]) clear(d);
    clear(r.best!.design);
  } finally { vi.restoreAllMocks(); }
}, 100000);

it('AC-M18-33: validate-levels reports an illegal joint in the external known-design file', () => {
  // The known fan has R4 at (4, 0). Omit the reference so only the external file can report it.
  const { reference: _r, hints: _h, why: _w, ...site } = structuredClone(draft);
  site.towers.push({ id: 'extra', x: 4, width: 0.5, bottomY: -10, topY: 7.5 });
  site.anchors.push({ ...site.anchors[2], id: 'T3', x: 4 });
  expect(validateLevel(site)).toEqual([]);
  const dir = tempDir();
  try {
    writeLevels(dir, { 'cable-stayed.json': site });
    const r = npmScript('validate-levels', ['--dir', dir], 45000);
    expect(r.stdout + r.stderr).toMatch(/known[^\n]*joints\[1\]: inside tower extra/i);
    expect(r.status).toBe(1);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}, 50000);

// Revised 2026-12-29: exercise scenarioOf through the real Remix a level store.
it('AC-M18-33: Remix a level keeps Cable-stayed towers and joint restrictions across an edit and reload', () => {
  const memory = new Memory();
  const store = () => new SandboxStore(memory, () => new Date('2026-12-29T00:00:00Z'));
  const first = store();
  const copy = first.create({
    level, packId: 'world', start: 'empty', name: 'Tower copy',
    design: { schemaVersion: 1, joints: [], members: [] },
  });
  if (!copy.ok) throw new Error(copy.reason);
  function reopen(session: SandboxStore, id: string) {
    const saved = session.open(id);
    if (!saved.ok) throw new Error(saved.reason);
    expect(saved.source.levelId).toBe(draft.id);
    expect(saved.level).toMatchObject({ towers: draft.towers });
    const e = new Editor(saved.level);
    e.restore(saved.design);
    for (const { x } of draft.towers) {
      expect(e.addMember({ x: x - 1, y: 2 }, { x, y: 2 }, 'steel')).toMatchObject({ ok: false, reason });
    }
    expect(e.design).toEqual(saved.design);
    return e;
  }
  const e = reopen(first, copy.id);
  expect(e.addMember(draft.anchors[2], left, 'cable').ok).toBe(true);
  expect(e.addMember(left, right, 'road').ok).toBe(true);
  expect(first.edit(copy.id, e.design).ok).toBe(true);
  expect(reopen(store(), copy.id).design).toEqual(e.design);
});
