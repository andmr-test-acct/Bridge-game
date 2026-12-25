// Force Analysis's simple view: its words, for Vitest and Playwright alike (reads files only). To change a sentence: one line in
// tests/fixtures/m23/forces-words.json, and one in the game. The contract is in forces.ts.
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../../support/repo';

export type ForcesView = 'hard' | 'pull' | 'all';
export interface ForcesInfo {
  view: ForcesView;
  source: 'test' | 'estimate' | null;
  picked: { kind: 'member' | 'anchor'; id: string } | null;
  title: string;
  text: string;
  share: number | null;
  moving: boolean;
}
export interface NearLimit {
  nearLimit: null | { kind: 'stripes' | 'dashes'; colour: string; alpha: number };
}

export const FORCES_KEY = 'bridge-game.forces';
export const W = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m23/forces-words.json'), 'utf8')) as {
  strip: { name: string; views: Record<ForcesView, string>; close: string };
  source: { test: string; estimate: string };
  hard: { key: Record<string, string>; none: { title: string; mouse: string; touch: string }; piece: string; estimate: string; over: string; trucks: [string, string]; broke: [string, string]; test: string; testSupport: string; support: [string, string] };
  loose: [string, string];
  pull: { key: Record<string, string>; none: [string, string]; compression: [string, string]; tension: [string, string]; stone: string };
  moving: { title: string; one: string; more: string };
  elsewhere: { guide: { mouse: string; touch: string }; budget: [string, string]; level3: string };
};
export const HOW = { compression: 'squeezed', tension: 'stretched' } as const;
/** A sentence with its places filled in. */
export const fill = (text: string, with_: Readonly<Record<string, string | number>>) => text.replace(/\{(\w+)\}/g, (_, k: string) => String(with_[k]));


// No level's cable gets near its limit (the most, over every level and vehicle, is 77% in the estimate, 59% in a test), so here's one that does: a
// short road hung in the middle from two nearly flat cables, under a heavy truck. In the estimate both are at 122%, and the road carries nothing.
const m9 = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m9-compare-materials.json'), 'utf8')) as Record<string, unknown>;
const bank = (x: number, to: number) => ({ polygon: [{ x, y: 0 }, { x: to, y: 0 }, { x: to, y: -6 }, { x, y: -6 }] });
export const HUNG_LEVEL = {
  ...Object.fromEntries(Object.entries(m9).filter(([k]) => !['reference', 'hints', 'why', 'mirrorAxisX', 'calibration'].includes(k))),
  id: 'm23-hung',
  name: 'Hung from cables',
  gridSpacing: 0.25,
  terrain: { banks: [bank(-6, 0), bank(4, 10)] },
  anchors: [
    { id: 'A1', x: 0, y: 0, type: 'rock', support: 'pin' },
    { id: 'A2', x: 4, y: 0, type: 'rock', support: 'pin' },
    { id: 'H1', x: -3, y: 0.25, type: 'rock', support: 'pin' },
    { id: 'H2', x: 7, y: 0.25, type: 'rock', support: 'pin' },
  ],
  buildArea: { minX: -4, minY: -2, maxX: 8, maxY: 3 },
  road: { start: { x: 0, y: 0 }, end: { x: 4, y: 0 } },
  goal: { x: 5 },
  vehicles: ['heavy-truck'],
};
export const HUNG = {
  schemaVersion: 1,
  joints: [{ id: 'J1', x: 2, y: 0 }],
  members: [
    { id: 'M1', a: 'A1', b: 'J1', material: 'road' },
    { id: 'M2', a: 'J1', b: 'A2', material: 'road' },
    { id: 'M3', a: 'H1', b: 'J1', material: 'cable' },
    { id: 'M4', a: 'H2', b: 'J1', material: 'cable' },
  ],
};
