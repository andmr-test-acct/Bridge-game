// M18a1 acceptance: the build: sub-folders and compact references (AC-M18-08), the logic half. The size and the shipped
// single file are in size.spec.ts.
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18a1) "Build" and "Compact reference form"):
//   vite.config.ts: the plugin 'bridge:strip-level-calibration' matches src/levels/ and every sub-folder (…/src/levels/world/x.json),
//     drops `calibration` and writes `reference` in the compact form.
//   tools/lib/strip-calibration.ts exports compactLevelJson(text: string): string (an assumption on the module: AC-M18-08 names
//     the function, the Conventions say "the same transform", which lives in this file). It returns the level's JSON text without
//     `calibration` and with `reference` as { j: [x, y][], m: [a, b, k][], J?, M?, p? }:
//       a, b: a joint's index in j (a number), or an anchor or pier-slot ID (a string); k: r road, w wood, s steel, c cable, m masonry;
//       J, M: the joint and member IDs, space-separated, only when they aren't J1, J2, … and M1, M2, … in order; p: the design's piers.
//   src/core/level-schema.ts exports expandReference(raw) (raw: the level's JSON; its `reference` is expanded when it has a `j` key,
//     else returned as it came); loadLevel applies it before validation, so loadLevel accepts both forms.
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import config from '../../../vite.config';
import { loadLevel } from '../../../src/core/level-schema';
import * as schema from '../../../src/core/level-schema';
import { compactLevelJson } from '../../../tools/lib/strip-calibration';
import { clearPackOverrides, withFixturePack } from '../../support/m18-node';
import { fixtureLevels, levelJsonById, type Json } from '../../support/m18-packs';
import { REPO_ROOT } from '../../support/repo';

afterEach(() => clearPackOverrides());

type Design = { schemaVersion?: number; joints: { id: string; x: number; y: number }[]; members: { id: string; a: string; b: string; material: string }[]; piers?: string[] };
const CODE: Record<string, string> = { road: 'r', wood: 'w', steel: 's', cable: 'c' };

const text = (id: string) => `${JSON.stringify(levelJsonById(id), null, 2)}\n`;
const withoutCalibration = <T extends object>(l: T): Omit<T, 'calibration'> => {
  const { calibration: _c, ...rest } = l as T & { calibration?: unknown };
  return rest;
};

// ---- The strip plugin reaches sub-folders ----

type Hook = (this: unknown, code: string, id: string) => { code: string } | null | undefined;
function stripPlugin() {
  const cfg = typeof config === 'function' ? config({ command: 'build', mode: 'production', isSsrBuild: false, isPreview: false }) : config;
  const plugin = (cfg as { plugins: { name?: string; apply?: unknown; transform?: Hook | { handler: Hook } }[] }).plugins.find((p) => p && p.name === 'bridge:strip-level-calibration');
  expect(plugin, 'the plugin bridge:strip-level-calibration exists').toBeDefined();
  const t = plugin!.transform;
  const run: Hook = typeof t === 'function' ? t : t!.handler;
  return { plugin: plugin!, transform: (code: string, id: string) => run.call({}, code, id) };
}

describe('AC-M18-08: the shipped builds strip calibration from every level file in src/levels/ and its sub-folders', () => {
  const level = text('first-crossing');

  it('AC-M18-08: fixture check: the source level has a calibration block', () => {
    expect(JSON.parse(level)).toHaveProperty('calibration');
  });

  for (const id of ['/repo/src/levels/l01.json', '/repo/src/levels/world/stone-arch.json', 'C:\\repo\\src\\levels\\world\\stone-arch.json', '/repo/src/levels/world/deeper/x.json?import']) {
    it(`AC-M18-08: the transform strips calibration from ${id}`, () => {
      const out = stripPlugin().transform(level, id);
      expect(out, 'the file is transformed').toBeTruthy();
      const parsed = JSON.parse(out!.code) as Json;
      expect(parsed).not.toHaveProperty('calibration');
      expect(parsed.id).toBe('first-crossing');
    });
  }

  it('AC-M18-08: the transform leaves other JSON alone, and still skips the test build', () => {
    const { plugin, transform } = stripPlugin();
    for (const id of ['/repo/src/other/x.json', '/repo/src/levelsX/x.json', '/repo/tests/fixtures/levels/x.json', '/repo/src/levels/world/index.ts']) expect(transform(level, id) ?? null, id).toBeNull();
    const apply = plugin.apply as (c: unknown, e: { command: string; mode: string }) => boolean;
    expect(apply({}, { command: 'build', mode: 'production' })).toBe(true);
    expect(apply({}, { command: 'build', mode: 'single' })).toBe(true);
    expect(apply({}, { command: 'build', mode: 'test' }), 'the test build keeps the full form').toBe(false);
    expect(apply({}, { command: 'serve', mode: 'development' })).toBe(false);
  });

  it('AC-M18-08: the same transform writes the reference in the compact form', () => {
    const out = JSON.parse(stripPlugin().transform(level, '/repo/src/levels/world/x.json')!.code) as { reference: Record<string, unknown> };
    expect(out.reference).toHaveProperty('j');
    expect(out.reference).toHaveProperty('m');
    expect(out.reference).not.toHaveProperty('joints');
  });
});

// ---- The compact form ----

describe('AC-M18-08: the compact reference form', () => {
  it('AC-M18-08: a design with sequential IDs: just j and m, with joint indices, anchor IDs and material codes', () => {
    const raw = {
      id: 'x',
      calibration: { bestCost: 1 },
      reference: {
        schemaVersion: 1,
        joints: [
          { id: 'J1', x: 2, y: 0 },
          { id: 'J2', x: 4, y: 0.5 },
        ],
        members: [
          { id: 'M1', a: 'A1', b: 'J1', material: 'road' },
          { id: 'M2', a: 'J1', b: 'J2', material: 'wood' },
          { id: 'M3', a: 'J2', b: 'P1', material: 'steel' },
          { id: 'M4', a: 'J2', b: 'J1', material: 'cable' },
        ],
      },
    };
    const out = JSON.parse(compactLevelJson(JSON.stringify(raw))) as Json;
    expect(out).not.toHaveProperty('calibration');
    expect(out.reference).toEqual({
      j: [
        [2, 0],
        [4, 0.5],
      ],
      m: [
        ['A1', 0, 'r'],
        [0, 1, 'w'],
        [1, 'P1', 's'],
        [1, 0, 'c'],
      ],
    });
  });

  it('AC-M18-08: non-sequential IDs (First crossing’s T1 …) give J and/or M, space-separated; sequential ones give neither', () => {
    const full = levelJsonById('first-crossing').reference as Design;
    const out = (JSON.parse(compactLevelJson(text('first-crossing'))) as { reference: { j: unknown[]; m: [string | number, string | number, string][]; J?: string; M?: string } }).reference;
    expect(full.joints.map((j) => j.id).join(' '), 'fixture check: First crossing has non-sequential joint IDs').not.toBe(full.joints.map((_, i) => `J${i + 1}`).join(' '));
    expect(out.J).toBe(full.joints.map((j) => j.id).join(' '));
    const seqMembers = full.members.every((m, i) => m.id === `M${i + 1}`);
    if (seqMembers) expect(out.M).toBeUndefined();
    else expect(out.M).toBe(full.members.map((m) => m.id).join(' '));
    expect(out.m).toHaveLength(full.members.length);
    full.members.forEach((m, i) => {
      expect(out.m[i][2], `member ${m.id}'s code`).toBe(CODE[m.material]);
      const ends = [m.a, m.b].map((e) => {
        const k = full.joints.findIndex((j) => j.id === e);
        return k >= 0 ? k : e;
      });
      expect([out.m[i][0], out.m[i][1]]).toEqual(ends);
    });
  });

  it('AC-M18-08: a design with piers (Heavy river) keeps them as p', () => {
    const full = levelJsonById('heavy-river').reference as Design;
    expect(full.piers?.length, 'fixture check: Heavy river’s reference buys a pier').toBeGreaterThan(0);
    const out = (JSON.parse(compactLevelJson(text('heavy-river'))) as { reference: { p?: string[] } }).reference;
    expect(out.p).toEqual(full.piers);
  });

  it('AC-M18-08: an empty reference list is { j: [], m: [] } and expands back', () => {
    const raw = { id: 'x', reference: { schemaVersion: 1, joints: [], members: [] } };
    const out = JSON.parse(compactLevelJson(JSON.stringify(raw))) as { reference: unknown };
    expect(out.reference).toEqual({ j: [], m: [] });
    const back = (schema as unknown as { expandReference(r: unknown): { reference: unknown } }).expandReference(out);
    expect(back.reference).toEqual(raw.reference);
  });

  it('AC-M18-08: expandReference gives the full design back for a compact one, and returns a full one as it came', () => {
    const expand = (schema as unknown as { expandReference(r: unknown): { reference: unknown } }).expandReference;
    expect(typeof expand, 'src/core/level-schema.ts exports expandReference').toBe('function');
    const full = JSON.parse(text('first-crossing')) as { reference: Design };
    const compact = JSON.parse(compactLevelJson(text('first-crossing')));
    const back = expand(compact).reference as Design;
    expect(back.joints).toEqual(full.reference.joints);
    expect(back.members).toEqual(full.reference.members);
    expect(expand(full).reference, 'a full-form reference is untouched').toEqual(full.reference);
  });

  it('AC-M18-08: the compact reference is smaller than the full one on every main level', () => {
    for (const p of fs.readdirSync(path.join(REPO_ROOT, 'src/levels')).filter((f) => f.endsWith('.json'))) {
      const t = fs.readFileSync(path.join(REPO_ROOT, 'src/levels', p), 'utf8');
      const full = (JSON.parse(t) as { reference: unknown }).reference;
      const compact = (JSON.parse(compactLevelJson(t)) as { reference: unknown }).reference;
      expect(JSON.stringify(compact).length, p).toBeLessThan(JSON.stringify(full).length);
    }
  });
});

// ---- The round trip ----

describe('AC-M18-08: round trip: loadLevel(compact) equals loadLevel(full) minus calibration', () => {
  it('AC-M18-08: every level of every pack (the shipped packs, and the fixture pack)', async () => {
    const { tools } = await withFixturePack();
    const entries = tools.loadEntries({ allPacks: true });
    expect(entries.length, 'fixture check: ten main levels and the fixture pack').toBeGreaterThanOrEqual(12);
    for (const e of entries) {
      const t = e.text ?? `${JSON.stringify(e.raw, null, 2)}\n`;
      const id = (e.raw as { id: string }).id;
      expect(withoutCalibration(loadLevel(JSON.parse(compactLevelJson(t)))), id).toEqual(withoutCalibration(loadLevel(JSON.parse(t))));
    }
  });

  it('AC-M18-08: the shipped world pack’s files too (whatever it holds: none in M18a1)', () => {
    const dir = path.join(REPO_ROOT, 'src/levels/world');
    const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
    for (const f of files) {
      const t = fs.readFileSync(path.join(dir, f), 'utf8');
      expect(withoutCalibration(loadLevel(JSON.parse(compactLevelJson(t)))), f).toEqual(withoutCalibration(loadLevel(JSON.parse(t))));
    }
  });

  it('AC-M18-08: the cases the criterion names: non-sequential IDs, piers, and every fixture level', () => {
    for (const id of ['first-crossing', 'heavy-river', 'river-crossing']) {
      const t = text(id);
      expect(withoutCalibration(loadLevel(JSON.parse(compactLevelJson(t)))), id).toEqual(withoutCalibration(loadLevel(JSON.parse(t))));
    }
    for (const fx of fixtureLevels()) {
      const t = JSON.stringify(fx);
      expect(withoutCalibration(loadLevel(JSON.parse(compactLevelJson(t)))), String(fx.id)).toEqual(withoutCalibration(loadLevel(JSON.parse(t))));
    }
  });
});

// ---- The full form is still accepted, with the same messages ----

describe('AC-M18-08: loadLevel still accepts the full form; its messages for a bad full-form reference are unchanged', () => {
  const messageOf = (change: (l: { reference: Design }) => void): string => {
    const l = JSON.parse(text('first-crossing')) as { reference: Design };
    change(l);
    try {
      loadLevel(l);
    } catch (e) {
      return (e as Error).message;
    }
    return 'no error';
  };

  it('AC-M18-08: a level in the full form loads', () => {
    expect(loadLevel(JSON.parse(text('first-crossing'))).id).toBe('first-crossing');
    expect(loadLevel(JSON.parse(text('heavy-river'))).id).toBe('heavy-river');
  });

  it('AC-M18-08: the messages are the ones the full form gave before M18 (recorded 2026-12-18)', () => {
    expect(messageOf((l) => (l.reference.members[0].material = 'nope'))).toBe('Invalid level: reference: Member M1 has unknown material "nope"');
    expect(messageOf((l) => (l.reference.members[0].b = 'ZZ'))).toBe('Invalid level: reference: Member M1 references unknown joint "ZZ"');
    expect(messageOf((l) => delete (l.reference as Partial<Design>).members)).toBe('Invalid level: reference: Design must have joints and members arrays');
  });
});
