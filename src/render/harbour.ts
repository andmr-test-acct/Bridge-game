// Sydney's backdrop (M26, AC-M26-15), after the photo on the bridge's Wikipedia page, in dusk colors: the harbour, the far shore,
// the Opera House (bigger than life, as you asked) and the stone towers at each end. Scenery only: it's drawn behind the bridge.
// World metres throughout; the road is y = 0 and the span runs from x = 0 to 32.
import type { Camera } from './camera';

const INK = '#1e1b2e';
/** The far shore's waterline. */
const SHORE = -3.6;

type P = [number, number];

function pen(ctx: CanvasRenderingContext2D, camera: Camera) {
  const at = ([x, y]: P) => camera.worldToScreen({ x, y });
  const fill = (colour: string, edge?: number) => {
    ctx.fillStyle = colour;
    ctx.fill();
    if (!edge) return;
    ctx.strokeStyle = INK;
    ctx.lineWidth = edge;
    ctx.stroke();
  };
  const shape = (points: P[], colour: string, edge?: number) => {
    ctx.beginPath();
    points.forEach((p, i) => {
      const s = at(p);
      if (i) ctx.lineTo(s.x, s.y);
      else ctx.moveTo(s.x, s.y);
    });
    ctx.closePath();
    fill(colour, edge);
  };
  const box = (x: number, y: number, w: number, h: number, colour: string, edge?: number) =>
    shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], colour, edge);
  return { at, fill, shape, box };
}

export function drawHarbour(ctx: CanvasRenderingContext2D, camera: Camera): void {
  const { at, fill, shape, box } = pen(ctx, camera);
  const { width, height } = camera.viewport;
  const left = camera.screenToWorld({ x: 0, y: 0 }).x - 1;
  const right = camera.screenToWorld({ x: width, y: 0 }).x + 1;
  const bottom = camera.screenToWorld({ x: 0, y: height }).y - 1;

  // The city: low blocks, a few lit windows, taller to the right and left clear behind the Opera House.
  for (let i = Math.floor(left / 1.3); i * 1.3 < right; i++) {
    const x = i * 1.3;
    const k = Math.abs((i * 7) % 11);
    const h = (x > 12 && x < 24 ? 0.3 : x > 26 ? 0.9 : 0.5) + k * 0.11;
    box(x, SHORE, 0.95, h, k % 2 ? '#6b5a8e' : '#7d6a9c', 1);
    if (k % 3 === 0) box(x + 0.35, SHORE + h - 0.4, 0.18, 0.18, '#ffd98a');
  }
  // The harbour, from the far shore down.
  const top = at([0, SHORE]).y;
  const g = ctx.createLinearGradient(0, top, 0, height);
  g.addColorStop(0, '#8a6aa0');
  g.addColorStop(1, '#34366a');
  ctx.fillStyle = g;
  ctx.fillRect(0, top, width, Math.max(0, height - top));
  box(left, SHORE, right - left, 0.3, '#4a5878', 1.5);
  for (let row = 0, y = SHORE - 0.8; y > bottom; row++, y -= 0.5 + row * 0.12) {
    for (let x = left + ((row * 37) % 23) / 5; x < right; x += 3.1 + (row % 3)) {
      box(x, y, 0.5 + row * 0.08, 0.07, 'rgba(255,210,184,0.45)');
    }
  }

  // The Opera House: a podium and its shells, leaning north (left), with one facing back.
  shape([[14, SHORE + 0.05], [23.4, SHORE + 0.05], [22.9, SHORE + 0.55], [14.5, SHORE + 0.55]], '#b9745f', 2);
  const base = SHORE + 0.55;
  const shell = (x: number, w: number, h: number) => {
    const a = at([x + w, base]);
    const tip = at([x, base + h]);
    const curve = (c1: P, c2: P, to: P) => {
      const [p, q, r] = [c1, c2, to].map(at);
      ctx.bezierCurveTo(p.x, p.y, q.x, q.y, r.x, r.y);
    };
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    curve([x + w * 0.9, base + h * 0.7], [x + w * 0.45, base + h], [x, base + h]);
    curve([x + w * 0.2, base + h * 0.55], [x + w * 0.25, base + h * 0.2], [x + w * 0.2, base]);
    ctx.closePath();
    fill('#ffe9d6', 2);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    curve([x + w * 0.45, base + h * 0.6], [x + w * 0.55, base + h * 0.3], [x + w * 0.55, base]);
    ctx.strokeStyle = '#d9a6a0';
    ctx.stroke();
  };
  shell(19.6, 2.6, 2);
  shell(17.6, 2.9, 2.55);
  shell(16.2, 2.4, 1.95);
  shell(14.8, 2, 1.4);
  shell(22.9, -1.7, 1.3);
}

/** The stone towers: one pair at each end, on the banks, clear of the anchors. */
export function drawTowers(ctx: CanvasRenderingContext2D, camera: Camera): void {
  const { box } = pen(ctx, camera);
  const tower = (x: number, w: number, high: number, stone: string, shade: string) => {
    box(x - 0.15, SHORE, w + 0.3, 0.6, shade, 2);
    box(x, SHORE + 0.6, w, high - SHORE - 1.1, stone, 2);
    box(x + w * 0.68, SHORE + 0.6, w * 0.32, high - SHORE - 1.1, shade);
    box(x + 0.2, high - 0.5, w - 0.4, 0.5, stone, 2);
    box(x + w / 2 - 0.2, high - 1.5, 0.4, 0.7, INK);
  };
  // The one behind first. Both pairs stand close to the ends, so a narrow window still shows them.
  tower(-3.3, 1.5, 2.6, '#b8957c', '#94745f');
  tower(-1.9, 1.8, 3.2, '#d3ad8c', '#ac896e');
  tower(33, 1.5, 2.6, '#b8957c', '#94745f');
  tower(31.9, 1.8, 3.2, '#d3ad8c', '#ac896e');
}
