// The "typical wrong first attempt" fixtures for M11 (AC-M11-13), in tests/fixtures/levels-wrong/<id>.json.
//
// The new levels' geometry is set while they're authored, so a fixture can't name joints and coordinates in advance.
// Each fixture is instead a recipe applied to the level as loaded: start from its reference, then apply each step in
// turn. Once a level exists, its fixture may give an explicit `design` instead (then `steps` is ignored). Either way
// the test first checks that the fixture really fails on the level (AC-M11-13's fixture check); if re-balancing
// changes that, it's the fixture that gets fixed, as in M9.
//
//   { "level": "<id>", "description": "…", "rule": "<RuleId>", "variant": "<variant>" | null (optional),
//     "from": "reference", "steps": Step[] }   or   { "level", "description", "rule", "design": Design }
//
// Steps:
//   road-only                         keep only road members
//   swap-material { from, to }        every `from` member becomes `to`
//   drop-material { material }        remove every member of this material
//   flatten { depth }                 every joint off the road level moves to `depth` m above (or below) it
//   remove-piers                      sell every pier; members on a pier's top join a new free joint there instead
//   add-member { id, a, b, material } add a member between two existing joints or anchors (for levels that exist)
//   struts-to-cable                   members (not road) in compression in Force Analysis's worst case become cable
//   drop-attached { anchors }         remove members on these anchors: "rock" (any rock anchor) or "rock-above-road"
//   reanchor { from, to }             member ends on `from` anchors ("rock-above-road") move to the nearest `to`
//                                     anchor by x ("soil-road": a soil anchor at road level); members left with no
//                                     length go
// After every step, joints left with no member are removed. Node only.
import fs from 'node:fs';
import path from 'node:path';
import { parseDesign, type Design } from '../../src/core/design';
import type { Anchor, LevelSpec } from '../../src/core/level';
import { analyseDesign } from '../../src/physics/static/analyse';
import { REPO_ROOT } from './repo';

export type WrongStep =
  | { op: 'road-only' }
  | { op: 'swap-material'; from: string; to: string }
  | { op: 'drop-material'; material: string }
  | { op: 'flatten'; depth: number }
  | { op: 'remove-piers' }
  | { op: 'add-member'; id: string; a: string; b: string; material: string }
  | { op: 'struts-to-cable' }
  | { op: 'drop-attached'; anchors: 'rock' | 'rock-above-road' }
  | { op: 'reanchor'; from: 'rock-above-road'; to: 'soil-road' };

export interface WrongAttempt {
  level: string;
  description: string;
  rule: string;
  variant?: string | null;
  from?: 'reference';
  steps?: WrongStep[];
  design?: unknown;
}

export const wrongAttemptPath = (id: string) => path.join(REPO_ROOT, 'tests/fixtures/levels-wrong', `${id}.json`);
export const wrongAttempt = (id: string): WrongAttempt => JSON.parse(fs.readFileSync(wrongAttemptPath(id), 'utf8')) as WrongAttempt;

const anchorIdsOf = (level: LevelSpec) => [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
const roadY = (level: LevelSpec) => level.road?.start.y ?? 0;
const EPS = 1e-6;

function anchorsOfKind(level: LevelSpec, kind: 'rock' | 'rock-above-road' | 'soil-road'): Anchor[] {
  const y0 = roadY(level);
  return level.anchors.filter((a) => {
    if (kind === 'rock') return a.type === 'rock';
    if (kind === 'rock-above-road') return a.type === 'rock' && a.y > y0 + EPS;
    return a.type === 'soil' && Math.abs(a.y - y0) <= EPS;
  });
}

function dropOrphans(d: Design): Design {
  const used = new Set(d.members.flatMap((m) => [m.a, m.b]));
  const piers = (d.piers ?? []).filter((p) => used.has(p));
  const out: Design = { ...d, joints: d.joints.filter((j) => used.has(j.id)) };
  if (piers.length) out.piers = piers;
  else delete out.piers;
  return out;
}

function applyStep(level: LevelSpec, d: Design, step: WrongStep): Design {
  const next: Design = structuredClone(d);
  switch (step.op) {
    case 'road-only':
      next.members = next.members.filter((m) => m.material === 'road');
      break;
    case 'swap-material':
      for (const m of next.members) if (m.material === step.from) m.material = step.to as typeof m.material;
      break;
    case 'drop-material':
      next.members = next.members.filter((m) => m.material !== step.material);
      break;
    case 'flatten': {
      const y0 = roadY(level);
      for (const j of next.joints) if (Math.abs(j.y - y0) > EPS) j.y = y0 + Math.sign(j.y - y0) * step.depth;
      break;
    }
    case 'remove-piers': {
      for (const id of next.piers ?? []) {
        const slot = (level.pierSlots ?? []).find((p) => p.id === id)!;
        const jid = `W${id}`;
        next.joints.push({ id: jid, x: slot.x, y: slot.y });
        for (const m of next.members) {
          if (m.a === id) m.a = jid;
          if (m.b === id) m.b = jid;
        }
      }
      delete next.piers;
      break;
    }
    case 'add-member':
      next.members.push({ id: step.id, a: step.a, b: step.b, material: step.material as Design['members'][number]['material'] });
      break;
    case 'struts-to-cable': {
      const env = analyseDesign(level, d, { loadCase: 'envelope' });
      for (const m of next.members) if (m.material !== 'road' && env.members[m.id]?.state === 'compression') m.material = 'cable';
      break;
    }
    case 'drop-attached': {
      const ids = new Set(anchorsOfKind(level, step.anchors).map((a) => a.id));
      next.members = next.members.filter((m) => !ids.has(m.a) && !ids.has(m.b));
      break;
    }
    case 'reanchor': {
      const from = new Set(anchorsOfKind(level, step.from).map((a) => a.id));
      const targets = anchorsOfKind(level, step.to);
      const pos = new Map<string, { x: number; y: number }>([...level.anchors, ...next.joints].map((p) => [p.id, { x: p.x, y: p.y }]));
      for (const slot of level.pierSlots ?? []) pos.set(slot.id, { x: slot.x, y: slot.y });
      const nearest = (x: number) => [...targets].sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0];
      for (const m of next.members) {
        for (const end of ['a', 'b'] as const) {
          if (!from.has(m[end])) continue;
          const t = nearest(pos.get(m[end])!.x);
          if (t) m[end] = t.id;
        }
      }
      next.members = next.members.filter((m) => {
        const [p, q] = [pos.get(m.a)!, pos.get(m.b)!];
        return m.a !== m.b && Math.hypot(p.x - q.x, p.y - q.y) > EPS;
      });
      break;
    }
  }
  return dropOrphans(next);
}

/** The fixture's design on the level as loaded: its explicit design, or its recipe applied to the reference. */
export function wrongDesign(level: LevelSpec, fx: WrongAttempt): Design {
  if (fx.design) return parseDesign(JSON.stringify(fx.design), { anchorIds: anchorIdsOf(level) });
  if (!level.reference) throw new Error(`${level.id} has no reference to start from`);
  let d = parseDesign(JSON.stringify(level.reference), { anchorIds: anchorIdsOf(level) });
  delete d.origin;
  for (const step of fx.steps ?? []) d = applyStep(level, d, step);
  return d;
}
