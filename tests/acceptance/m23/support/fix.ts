// "Help me fix it": its words, the bridges its tests fail with, and the checks on what it says. Reads files only (no DOM, no Playwright, no game), so
// Vitest and Playwright share it. A changed sentence is one line in tests/fixtures/m23/fix-words.json, and one in the game's data.
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../../support/repo';
import type { DesignJson } from '../../m17/support/engineer';

export type Step = 'try' | 'where' | 'why' | 'rewatch';
export const STEPS: readonly Step[] = ['try', 'where', 'why', 'rewatch'];
/** Which row of the table of words a failure is on. */
export type Row = keyof (typeof FIX)['rows'];

interface Words {
  strip: { name: string; steps: Record<Step, string>; back: string; close: string; ok: string };
  more: { where: string; hint: string; nextHint: string; hints: string; forces: string; physics: string; again: string };
  guide: string;
  rows: Record<
    | 'piece' | 'road' | 'support' | 'stonePulled' | 'stoneCrushed' | 'slack' | 'bareRoad' | 'looseTops' | 'folded' | 'gap' | 'roadEnd' | 'notRoad' | 'tilt' | 'slope' | 'step' | 'stuck' | 'timeout' | 'other',
    /** The first fall's title and question, then the tip's title and text. {line} is the result's sentence, {list} what's possible here. */
    [string, string, string, string]
  >;
  /** The tip when no support is left; the list's three things and the words when none is possible. */
  noSupport: string;
  list: { stronger: string; taller: string; support: string; none: string };
  budget: { title: string; cheaper: string; fewer: string };
  where: Record<'piece' | 'slack' | 'support' | 'joints' | 'place' | 'none' | 'budget', [string, string]>;
  /** The new titles, by rule or rule/variant. */
  why: Record<string, string>;
  whyBudget: [string, string];
  /** M23 revision (AC-M23-46): when nothing cheaper would help. */
  whyShape: [string, string];
  rewatch: { broke: string; happened: string; text: string };
}
export const FIX = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m23/fix-words.json'), 'utf8')) as Words;

/** "a stronger material, a taller bridge or more support". */
export const listOf = (...what: (keyof Words['list'])[]): string => {
  const w = what.map((k) => FIX.list[k]);
  return w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} or ${w[w.length - 1]}`;
};

// ---- What it must never say (AC-M23-42) ----

const NUMBER = '(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten|several|both|other)';
/** Each kind of exact answer, and the words that would give it. */
const ANSWERS: Record<string, RegExp> = {
  'how many metres': /\b(\d+([.,]\d+)?|half a|one|two|three)\s*(m|cm|metres?|meters?)\b/i,
  'what to change it to': /\b(swap|switch|replace|change|turn|upgrade|make)\b[^.]*\b(to|into|for|with|in|from)\s+(steel|wood|cable|stone|road)\b/i,
  'which pieces to change': /\b[MJPAH]\d+\b|\b(these|those)\s+pieces?\b|\b(swap|switch|replace|change)\b[^.]*\b(this|that|these|those|the|it|them|piece|pieces)\b/i,
  'how many others work too hard': new RegExp(`\\b${NUMBER}\\s+(other\\s+|more\\s+)?(pieces?|members?)\\b|\\b(pieces?|members?)\\s+(are|is|work|works)\\s+(working\\s+)?(too|over)`, 'i'),
  'a price': /\$\s*\d/,
};
/** The exact answers in a text. `Why`'s own text is today's, so it's compared word for word instead. */
export const answersIn = (text: string): string[] => Object.entries(ANSWERS).flatMap(([name, re]) => (re.test(text) ? [`${name}: "${text}"`] : []));

// ---- Bridges ----

/** A plain row of triangles over a straight road: `height` m high, in one material, with these piers bought. */
export function triangles(level: { road?: { start: { x: number; y: number }; end: { x: number } } | null; anchors: readonly { id: string; x: number; y: number }[]; pierSlots?: readonly { id: string; x: number; y: number }[] }, height: number, material: string, piers: readonly string[] = [], below = false): DesignJson {
  const { start, end } = level.road!;
  const d: DesignJson = { schemaVersion: 1, joints: [], members: [] };
  const given = [...level.anchors, ...(level.pierSlots ?? []).filter((p) => piers.includes(p.id))];
  const at = (x: number, y: number) => {
    const known = [...given, ...d.joints].find((p) => p.x === x && p.y === y);
    if (known) return known.id;
    d.joints.push({ id: `J${d.joints.length + 1}`, x, y });
    return `J${d.joints.length}`;
  };
  const add = (a: string, b: string, m: string) => void d.members.push({ id: `M${d.members.length + 1}`, a, b, material: m });
  const n = (end.x - start.x) / 2;
  const x = (i: number) => start.x + 2 * i;
  for (let i = 0; i < n; i++) add(at(x(i), start.y), at(x(i + 1), start.y), 'road');
  for (const side of below ? [1, -1] : [1])
    for (let i = 0; i < n; i++) {
      const top = at(x(i) + 1, start.y + side * height);
      add(at(x(i), start.y), top, material);
      add(top, at(x(i + 1), start.y), material);
      if (i) add(at(x(i) - 1, start.y + side * height), top, material);
    }
  if (piers.length) d.piers = [...piers];
  return d;
}
/** Level 4 with its triangles under the road, propped on the two lower supports: the lower left one, A3, pulls out, near the bottom of the screen. */
export function onLowerSupports(level: Parameters<typeof triangles>[0]): DesignJson {
  const d = triangles(level, 1, 'wood', [], true);
  const above = new Set(d.joints.filter((j) => j.y > 0).map((j) => j.id));
  const at = (x: number, y: number) => d.joints.find((j) => j.x === x && j.y === y)!.id;
  d.members.push({ id: 'X1', a: 'A3', b: at(1, -1), material: 'wood' }, { id: 'X2', a: 'A4', b: at(7, -1), material: 'wood' });
  return { ...d, joints: d.joints.filter((j) => !above.has(j.id)), members: d.members.filter((m) => !above.has(m.a) && !above.has(m.b)) };
}
