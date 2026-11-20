// Integration: level + design (core) → truss model → solver / envelope → design analysis.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign } from '../../src/core/design';
import { parseLevelSpec } from '../../src/core/level';
import { MATERIALS } from '../../src/core/materials';
import { analyseDesign, deckFromDesign, modelFromDesign } from '../../src/physics/static/analyse';
import { REPO_ROOT } from '../support/repo';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');
const level = parseLevelSpec(JSON.parse(read('levels/m4-analysis.json')));
const design = (name: string) => parseDesign(read(`designs/${name}.json`), { anchorIds: level.anchors.map((a) => a.id) });

describe('modelFromDesign / deckFromDesign', () => {
  it('turns anchors into pinned supports and joints into nodes', () => {
    const m = modelFromDesign(level, design('m4-king-post'));
    expect(m.nodes.map((n) => n.id)).toEqual(['A1', 'A2', 'J1', 'J2']);
    expect(m.supports).toEqual([
      { node: 'A1', x: true, y: true, type: 'rock' },
      { node: 'A2', x: true, y: true, type: 'rock' },
    ]);
    expect(m.members).toHaveLength(5);
    expect(m.loads).toEqual([]);
  });

  it('passes soil anchor capacity through', () => {
    const soil = { ...level, anchors: [level.anchors[0], { ...level.anchors[1], type: 'soil' as const, capacity: 15 }] };
    expect(modelFromDesign(soil, design('m4-king-post')).supports[1]).toEqual({ node: 'A2', x: true, y: true, type: 'soil', capacity: 15 });
  });

  it('the deck is made of the road members', () => {
    const deck = deckFromDesign(level, design('m4-king-post'));
    expect(deck.map((s) => [s.a.id, s.b.id])).toEqual([
      ['A1', 'J1'],
      ['J1', 'A2'],
    ]);
  });
});

describe('analyseDesign', () => {
  it('self-weight: stable king post with forces for every member', () => {
    const a = analyseDesign(level, design('m4-king-post'), { loadCase: 'self-weight' });
    expect(a.stable).toBe(true);
    expect(Object.keys(a.members).sort()).toEqual(['M1', 'M2', 'M3', 'M4', 'M5']);
    expect(a.members.M3.state).toBe('compression');
    expect(a.members.M5.state).toBe('tension');
    expect(a.members.M1.capacity).toBe(MATERIALS.road.tensionCapacity);
    expect(a.vehicleS).toBeNull();
  });

  it('vehicle: more load in the hanger with the car mid-span than under self-weight', () => {
    const sw = analyseDesign(level, design('m4-king-post'), { loadCase: 'self-weight' });
    const v = analyseDesign(level, design('m4-king-post'), { loadCase: 'vehicle', s: 0.5 });
    expect(v.vehicleS).toBe(0.5);
    expect(v.members.M5.force).toBeGreaterThan(sw.members.M5.force);
  });

  it('envelope: governing values bound single positions; FBD state comes from the critical position', () => {
    const env = analyseDesign(level, design('m4-king-post'), { loadCase: 'envelope' });
    expect(env.stable).toBe(true);
    for (const s of [0.2, 0.5, 0.8]) {
      const v = analyseDesign(level, design('m4-king-post'), { loadCase: 'vehicle', s });
      for (const id of Object.keys(v.members)) expect(env.members[id].utilisation).toBeGreaterThanOrEqual(v.members[id].utilisation - 1e-9);
    }
    expect(env.vehicleS).not.toBeNull();
    expect(Object.keys(env.reactions).sort()).toEqual(['A1', 'A2']);
  });

  it('reports a mechanism with its free joints', () => {
    const a = analyseDesign(level, design('m4-square'), { loadCase: 'self-weight' });
    expect(a.stable).toBe(false);
    expect(a.freeJoints).toEqual(['J1', 'J2']);
  });

  it('marks compressed cables slack', () => {
    const a = analyseDesign(level, design('m4-pratt-cables'), { loadCase: 'self-weight' });
    expect(a.stable).toBe(true);
    expect(a.slack.sort()).toEqual(['K1', 'K2']);
  });

  it('an empty design is trivially stable', () => {
    const a = analyseDesign(level, { schemaVersion: 1, joints: [], members: [] }, { loadCase: 'envelope' });
    expect(a.stable).toBe(true);
    expect(a.members).toEqual({});
  });
});

describe('the sandbox level is a friendly place to start', () => {
  it('keeps a 12 m gap, has two anchors per bank and allows every material', async () => {
    const { DEFAULT_LEVEL } = await import('../../src/core/level');
    const xs = DEFAULT_LEVEL.anchors.map((a) => a.x);
    expect(Math.max(...xs) - Math.min(...xs)).toBe(12);
    expect(DEFAULT_LEVEL.anchors.filter((a) => a.x === 0)).toHaveLength(2);
    expect(DEFAULT_LEVEL.anchors.filter((a) => a.x === 12)).toHaveLength(2);
    expect([...DEFAULT_LEVEL.materials].sort()).toEqual(['cable', 'road', 'steel', 'wood']);
  });

  it('a first road segment braced from the lower anchor is immediately stable', async () => {
    const { DEFAULT_LEVEL } = await import('../../src/core/level');
    const { Editor } = await import('../../src/core/editor');
    const ed = new Editor(DEFAULT_LEVEL);
    expect(ed.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road').ok).toBe(true);
    expect(analyseDesign(DEFAULT_LEVEL, ed.design, { loadCase: 'self-weight' }).stable).toBe(false); // a lone plank swings
    expect(ed.addMember({ x: 0, y: -2 }, { x: 2, y: 0 }, 'steel').ok).toBe(true);
    const a = analyseDesign(DEFAULT_LEVEL, ed.design, { loadCase: 'self-weight' });
    expect(a.stable).toBe(true);
    expect(a.members.M1.state).toBe('tension'); // the deck is pulled; the brace pushes
    expect(a.members.M2.state).toBe('compression');
  });
});
