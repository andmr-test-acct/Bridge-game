// "Where do you want to build?" (S14): the six sites, each with a picture of your free build there, or of the empty site.
import { positionsOf, type Design } from '../../core/design';
import { anchorsWithPiers, designFits, type LevelSpec } from '../../core/level';
import { MATERIALS } from '../../core/materials';
import type { Game } from '../../game';
import { SITES, siteOf } from '../../sandbox/sites';
import { el } from '../dom';

const W = 440;
const H = 208;
/** Pixels per metre: the same for every site, 30 m across (AC-S14-11). */
const Z = W / 30;

/** A site's picture: banks, water, pier places, supports and your bridge. */
function picture(level: LevelSpec, design: Design) {
  const canvas = el('canvas', { 'aria-hidden': 'true', width: `${W}`, height: `${H}` });
  const c = canvas.getContext?.('2d');
  if (!c) return canvas;
  const end = level.road?.end.x ?? 12;
  // 7 m below the road, or higher up where the supports are high.
  const floor = Math.max(-7, Math.max(...level.anchors.map((a) => a.y)) - 12.5);
  const x = (v: number) => W / 2 + (v - end / 2) * Z;
  const y = (v: number) => H - (v - floor) * Z;
  const soft = level.anchors.some((a) => a.type === 'soil');
  const line = (colour: string, width: number, ...points: number[]) => {
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.stroke();
  };
  const box = (colour: string, left: number, top: number, width: number, height: number) => {
    c.fillStyle = colour;
    c.fillRect(left, top, width, height);
  };
  box('#bcd3ea', 0, 0, W, H);
  for (const { polygon } of level.terrain.banks) {
    // The banks run on past the picture's sides and bottom.
    const points = polygon.map((p) => ({ x: x(p.x <= -6 ? p.x - 20 : p.x >= end + 6 ? p.x + 20 : p.x), y: y(p.y <= -6 ? p.y - 6 : p.y) }));
    c.fillStyle = soft ? '#cbaa70' : '#987b61';
    c.beginPath();
    points.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y));
    c.fill();
    // The first two points are the bank's top.
    line('#6f9a52', 4, points[0].x, points[0].y, points[1].x, points[1].y);
  }
  if (soft) for (let i = 0; i < W; i += 12) for (let j = y(0) + 8; j < H; j += 10) {
    const at = i + (j % 20 < 10 ? 0 : 6);
    if (at < x(0) - 3 || at > x(end) + 3) box('#8d6f40', at, j, 3, 3);
  }
  const slot = level.pierSlots?.[0];
  const water = slot?.water ? y(slot.bottomY + slot.water) : H - 16;
  box('#6c9cbc', x(0), water, x(end) - x(0), H - water);
  c.setLineDash([6, 4]);
  for (const p of level.pierSlots ?? []) {
    const height = Math.min(y(p.bottomY), H - 4) - y(p.y);
    box('#fff9', x(p.x) - 7, y(p.y), 14, height);
    c.strokeStyle = '#211c2e';
    c.lineWidth = 2;
    c.strokeRect(x(p.x) - 7, y(p.y), 14, height);
  }
  c.setLineDash([]);
  const at = positionsOf(design, anchorsWithPiers(level, design.piers));
  for (const m of design.members) {
    const a = at.get(m.a)!, b = at.get(m.b)!;
    line(MATERIALS[m.material].colour, MATERIALS[m.material].deck ? 6 : 4, x(a.x), y(a.y), x(b.x), y(b.y));
  }
  for (const a of level.anchors) {
    const px = x(a.x), py = y(a.y);
    c.fillStyle = '#211c2e';
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px + 9, py + 13);
    c.lineTo(px - 9, py + 13);
    c.fill();
    // Soft ground holds less: a plank on stakes.
    if (a.type === 'soil') {
      line('#5f4327', 4, px - 12, py + 16, px + 12, py + 16);
      for (const s of [-8, 8]) line('#5f4327', 3, px + s, py + 16, px + s, py + 27);
    }
  }
  return canvas;
}

/** What the panel shows below `back`, and the button to focus: the site `last`. */
export function siteChooser(game: Game, back: HTMLElement, last: string | undefined, pick: (id: string) => void) {
  const content = el('div');
  const head = el('div', { class: 'sandbox-heading' });
  head.append(back, el('h2', {}, 'Where do you want to build?'));
  const list = el('div', { class: 'site-list', 'data-testid': 'sandbox-sites' });
  let focus: HTMLElement | undefined;
  for (const { line, level } of SITES) {
    const saved = game.progress.last(level.id);
    const built = !!(saved && (saved.members.length || saved.piers?.length) && designFits(saved, level));
    const button = el('button', { type: 'button', 'data-testid': `sandbox-site-${level.id.split(':').pop()}` });
    button.append(picture(level, built ? saved! : { schemaVersion: 1, joints: [], members: [] }),
      el('strong', {}, level.name), el('span', {}, line), el('span', {}, built ? 'Your bridge is here' : 'Empty'));
    button.onclick = () => pick(level.id);
    if (level === siteOf(last).level) focus = button;
    list.append(button);
  }
  content.append(head, list);
  return { content, focus };
}
