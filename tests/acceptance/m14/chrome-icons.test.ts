// M19a revision, 2026-12-22 (the user agreed): AC-M14-33: 'eraser' joins the icons, on tool-erase (AC-M19-01).
// M14e1 acceptance, the icon data (AC-M14-33's [Logic] part). docs/acceptance/M14-visual-polish.md, "Conventions (M14e)".
//
// Contract (src/ui/chrome.ts):
//   IconName = 'menu' | 'close' | 'play' | 'pause' | 'stop' | 'step-back' | 'step-forward' | 'mark-prev' | 'mark-next' | 'warning'
//              | 'replay' | 'arrow-left' | 'arrow-right' | 'chevron-down' | 'chevron-right' | 'chevron-left' | 'lock' | 'star-half' | 'eraser'
//   ICONS: Record<IconName, string>: each icon's SVG paths on a 0 0 24 24 grid, strokes only. The string is either one path's `d`
//     data, or markup holding `d="..."` attributes (<path d="..."/> elements); the test accepts both (an assumption the criteria
//     leave open). No `fill` other than "none" appears in it.
//   CONTROL_ICONS: Record<string, IconName>, keyed by data-testid (the table in AC-M14-33). The two toggles whose icon changes with
//     their state (`left-rail-toggle`) hold their closed / open default; the test accepts either of the two
//     icons the table names for each.
import { describe, expect, it } from 'vitest';
import { CONTROL_ICONS, ICONS } from '../../../src/ui/chrome';

const NAMES = [
  'menu', 'close', 'play', 'pause', 'stop', 'step-back', 'step-forward', 'mark-prev', 'mark-next', 'warning',
  'replay', 'arrow-left', 'arrow-right', 'chevron-down', 'chevron-right', 'chevron-left', 'lock', 'star-half', 'eraser', // M19a revision
  'undo', 'redo', 'fit', // M20a revision
  'pencil', 'cursor', 'help', 'bulb', 'forces', 'gauge', 'road', 'mirror', // M23 revision (AC-M23-78)
];

/** All the path data strings in an ICONS entry. */
function pathData(entry: string): string[] {
  if (!entry.includes('<')) return [entry];
  return [...entry.matchAll(/\sd\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => m[1] ?? m[2]);
}

/** Every absolute point an SVG path's data touches, controls included (arcs: their end points). */
function points(d: string): [number, number][] {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
  const out: [number, number][] = [];
  let cmd = '';
  let i = 0;
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase();
    const up = cmd.toUpperCase();
    const at = (x: number, y: number): [number, number] => (rel ? [cx + x, cy + y] : [x, y]);
    if (up === 'Z') {
      cx = sx;
      cy = sy;
      continue;
    }
    const counts: Record<string, number> = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7 };
    if (!counts[up]) throw new Error(`unsupported path command "${cmd}" in "${d}"`);
    const args = Array.from({ length: counts[up] }, num);
    if (up === 'H') {
      cx = rel ? cx + args[0] : args[0];
      out.push([cx, cy]);
    } else if (up === 'V') {
      cy = rel ? cy + args[0] : args[0];
      out.push([cx, cy]);
    } else if (up === 'A') {
      [cx, cy] = at(args[5], args[6]);
      out.push([cx, cy]);
    } else {
      for (let k = 0; k < args.length; k += 2) out.push(at(args[k], args[k + 1]));
      [cx, cy] = out[out.length - 1];
    }
    if (up === 'M') {
      sx = cx;
      sy = cy;
      cmd = rel ? 'l' : 'L'; // further pairs after a move are line-tos
    }
  }
  return out;
}

describe('AC-M14-33: the icon data', () => {
  it('AC-M14-33: ICONS holds exactly the named icons, each a path inside the 24 x 24 grid, strokes only', () => {
    expect(Object.keys(ICONS).filter((k) => k !== 'tick').sort()).toEqual([...NAMES].sort());
    for (const name of NAMES) {
      const entry = (ICONS as Record<string, string>)[name];
      expect(typeof entry, name).toBe('string');
      const paths = pathData(entry);
      expect(paths.length, `${name} has at least one path`).toBeGreaterThan(0);
      for (const d of paths) {
        expect(d.trim().length, `${name}: path data`).toBeGreaterThan(3);
        const pts = points(d);
        expect(pts.length, `${name}: points parsed from "${d}"`).toBeGreaterThan(1);
        for (const [x, y] of pts) {
          expect(x, `${name} x`).toBeGreaterThanOrEqual(0);
          expect(x, `${name} x`).toBeLessThanOrEqual(24);
          expect(y, `${name} y`).toBeGreaterThanOrEqual(0);
          expect(y, `${name} y`).toBeLessThanOrEqual(24);
        }
      }
      for (const m of entry.matchAll(/fill\s*=\s*["']([^"']*)["']/g)) expect(m[1], `${name}: no fill`).toBe('none');
    }
  });

  it('AC-M14-33: every CONTROL_ICONS value is an IconName, and the table of controls is as the criterion lists it', () => {
    for (const [id, name] of Object.entries(CONTROL_ICONS)) expect(NAMES, `${id} -> ${name}`).toContain(name);
    const table: Record<string, string> = {
      'levels-button': 'chevron-left', // M20a revision: was 'menu'
      undo: 'undo', // M20a revision
      redo: 'redo', // M20a revision
      'fit-view': 'fit', // M20a revision
      'cancel-placement': 'close',
      'compare-close': 'close',
      'fix-close': 'close', // M23 revision: was 'card-close'
      'replay-close': 'close',
      'test-start': 'play',
      'sim-play': 'play',
      'replay-play': 'play',
      'replay-step-forward': 'step-forward',
      'replay-step-back': 'step-back',
      'sim-pause': 'pause', // M20b revision: 'sim-reset' has no icon
      'replay-pause': 'pause',
      'replay-prev-mark': 'mark-prev',
      'replay-next-mark': 'mark-next',
      'replay-jump-failure': 'warning',
      'result-replay': 'replay',
      'result-next': 'arrow-right',
      'level-select-back': 'arrow-left',
      'hint-more': 'chevron-down',
      'level-select-key': 'star-half',
      'tool-erase': 'eraser', // M19a revision
      'tool-build': 'pencil', // M23 revision (AC-M23-78), and the seven below
      'tool-select': 'cursor',
      'help-button': 'help',
      'hint-button': 'bulb',
      'analysis-toggle': 'forces',
      'test-speed': 'gauge',
      'lay-road': 'road',
      'mirror-toggle': 'mirror',
    };
    for (const [id, name] of Object.entries(table)) expect(CONTROL_ICONS[id], id).toBe(name);
    expect(['chevron-left', 'chevron-right'], 'left-rail-toggle').toContain(CONTROL_ICONS['left-rail-toggle']);
  });
});
