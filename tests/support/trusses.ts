// Helpers for static-solver tests: fixtures, a Warren truss generator and an
// independent equilibrium check computed from the solver's member forces.
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from './repo';

/**
 * The solver's input, as the M4 contract defines it (see tests/acceptance/m04/solver.test.ts).
 * Kept here rather than imported so shared helpers type-check before the solver exists;
 * the M4 tests pass these models to solveTruss, which checks the two agree.
 */
export interface TrussModel {
  nodes: { id: string; x: number; y: number }[];
  members: { id: string; a: string; b: string; material: 'road' | 'wood' | 'steel' | 'cable' }[];
  supports: { node: string; x: boolean; y: boolean; type?: 'rock' | 'soil'; capacity?: number }[];
  loads: { node: string; fx: number; fy: number }[];
}

export interface TrussFixture {
  description: string;
  model: TrussModel;
  expected: {
    members?: Record<string, number>;
    reactions?: Record<string, { fx: number; fy: number }>;
    freeNodes?: string[];
    slack?: string[];
  };
}

export function loadTruss(name: string): TrussFixture {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/trusses', `${name}.json`), 'utf8')) as TrussFixture;
}

/** n-panel Warren truss: bottom B0..Bn at (panel·i, 0), top T1..Tn at panel midpoints, height h. Pin B0, roller Bn. */
export function warren(n: number, opts: { panel?: number; h?: number; load?: number } = {}): TrussModel {
  const panel = opts.panel ?? 2;
  const h = opts.h ?? 2;
  const nodes = [];
  for (let i = 0; i <= n; i++) nodes.push({ id: `B${i}`, x: panel * i, y: 0 });
  for (let i = 1; i <= n; i++) nodes.push({ id: `T${i}`, x: panel * (i - 0.5), y: h });
  const members: TrussModel['members'] = [];
  for (let i = 0; i < n; i++) members.push({ id: `b${i}`, a: `B${i}`, b: `B${i + 1}`, material: 'road' });
  for (let i = 1; i < n; i++) members.push({ id: `t${i}`, a: `T${i}`, b: `T${i + 1}`, material: 'steel' });
  for (let i = 1; i <= n; i++) {
    members.push({ id: `r${i}`, a: `B${i - 1}`, b: `T${i}`, material: 'steel' });
    members.push({ id: `f${i}`, a: `T${i}`, b: `B${i}`, material: 'steel' });
  }
  const loads = [];
  for (let i = 1; i < n; i++) loads.push({ node: `B${i}`, fx: 0, fy: -(opts.load ?? 10) });
  return {
    nodes,
    members,
    supports: [
      { node: 'B0', x: true, y: true },
      { node: `B${n}`, x: false, y: true },
    ],
    loads,
  };
}

/**
 * A 200-member bridge that stands: warren(50) (101 joints, 199 members, a 100 m span) with an extra vertical support
 * under every `every`-th bottom joint, so each span is short enough to carry its own weight and a car. (warren(50) on
 * its own collapses under its own weight at the start.) No applied loads.
 */
export function standingWarren(n = 50, every = 5): TrussModel {
  const model = warren(n);
  const piers = [];
  for (let i = every; i < n; i += every) piers.push({ node: `B${i}`, x: false, y: true });
  return { ...model, supports: [...model.supports, ...piers], loads: [] };
}

/** Deck segments along the bottom chord of a model built by warren(). */
export function warrenDeck(model: TrussModel) {
  const pos = new Map(model.nodes.map((n) => [n.id, n]));
  return model.members.filter((m) => m.id.startsWith('b')).map((m) => ({ a: pos.get(m.a)!, b: pos.get(m.b)! }));
}

/**
 * Net force at every node from member forces (+ tension pulls the node toward the
 * other end), applied loads and reactions. Independent of the solver's internals.
 */
export function nodeResiduals(
  model: TrussModel,
  forces: Record<string, number>,
  applied: Record<string, { fx: number; fy: number }>,
  reactions: Record<string, { fx: number; fy: number }>,
): Map<string, { fx: number; fy: number }> {
  const pos = new Map(model.nodes.map((n) => [n.id, n]));
  const net = new Map(model.nodes.map((n) => [n.id, { fx: 0, fy: 0 }]));
  for (const m of model.members) {
    const a = pos.get(m.a)!;
    const b = pos.get(m.b)!;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const ux = (b.x - a.x) / len;
    const uy = (b.y - a.y) / len;
    const f = forces[m.id] ?? 0;
    net.get(m.a)!.fx += f * ux;
    net.get(m.a)!.fy += f * uy;
    net.get(m.b)!.fx -= f * ux;
    net.get(m.b)!.fy -= f * uy;
  }
  for (const [id, l] of Object.entries(applied)) {
    net.get(id)!.fx += l.fx;
    net.get(id)!.fy += l.fy;
  }
  for (const [id, r] of Object.entries(reactions)) {
    net.get(id)!.fx += r.fx;
    net.get(id)!.fy += r.fy;
  }
  return net;
}

export function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}
