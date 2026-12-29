import { positionsOf, type Design } from '../../core/design';
import { anchorsWithPiers, type LevelSpec } from '../../core/level';
import { MATERIALS } from '../../core/materials';
import { STARTER } from '../../sandbox/starter';
import { el } from '../dom';

function canvas() {
  return el('canvas', { 'aria-hidden': 'true', width: '160', height: '90', 'data-testid': 'sandbox-row-picture' });
}

function draw(c: HTMLCanvasElement, level: LevelSpec, design: Design, broken = false) {
  const ctx = c.getContext?.('2d');
  if (!ctx) return;
  const points = positionsOf(design, anchorsWithPiers(level, design.piers));
  const { minX, maxX, minY, maxY } = level.buildArea;
  const zoom = Math.min(144 / (maxX - minX + 2), 78 / (maxY - minY + 2));
  const x = (v: number) => 80 + (v - (minX + maxX) / 2) * zoom;
  const y = (v: number) => 45 - (v - (minY + maxY) / 2) * zoom;
  ctx.fillStyle = '#e0e9f3';
  ctx.fillRect(0, 0, 160, 90);
  ctx.fillStyle = '#99b7c7';
  ctx.fillRect(0, y(-2), 160, 90);
  ctx.fillStyle = '#987b61';
  for (const bank of level.terrain.banks) {
    ctx.beginPath();
    bank.polygon.forEach((p, i) => i ? ctx.lineTo(x(p.x), y(p.y)) : ctx.moveTo(x(p.x), y(p.y)));
    ctx.fill();
  }
  for (const m of design.members) {
    const a = points.get(m.a)!, b = points.get(m.b)!;
    ctx.strokeStyle = MATERIALS[m.material].colour;
    ctx.lineWidth = MATERIALS[m.material].deck ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(x(a.x), y(a.y) + (broken && a.x > 3 && a.x < 9 ? 14 : 0));
    ctx.lineTo(x(b.x), y(b.y) + (broken && b.x > 3 && b.x < 9 ? 14 : 0));
    ctx.stroke();
  }
}

/** A picture that isn't a bridge's row: drawn at once. */
export function picture(level: LevelSpec, design: Design, broken = false) {
  const c = canvas();
  delete c.dataset.testid;
  draw(c, level, design, broken);
  return c;
}

export const doorPicture = (broken: boolean) => picture(STARTER.level, STARTER.design, broken);

export const sandboxPictureLog = { drawn: [] as string[], ms: [] as number[], maxPerFrame: 0 };
type Picture = { canvas: HTMLCanvasElement; signature: string; draw: () => void; done: boolean };

export function bridgePictures() {
  const cache = new Map<string, Picture>();
  let pending = 0;
  let queue: Picture[] = [];
  let duplicate: HTMLCanvasElement | undefined;
  let carried: Picture | undefined;
  function get(id: string, level: LevelSpec, design: Design) {
    const signature = JSON.stringify([level.id, design]);
    let p = cache.get(id);
    if (!p || p.signature !== signature) {
      const c = canvas();
      p = { canvas: c, signature, done: false, draw() {
        const start = performance.now();
        draw(c, level, design);
        if (typeof __BRIDGE_TEST_HOOK__ === 'undefined' || __BRIDGE_TEST_HOOK__) {
          sandboxPictureLog.drawn.push(id);
          sandboxPictureLog.ms.push(performance.now() - start);
          sandboxPictureLog.maxPerFrame = 1;
        }
      } };
      cache.set(id, p);
    }
    return p.canvas;
  }
  function copy() {
    if (carried?.done && duplicate) duplicate.getContext('2d')!.drawImage(carried.canvas, 0, 0);
  }
  function carry(id: string) {
    carried = cache.get(id);
    duplicate = canvas();
    copy();
    return duplicate;
  }
  function stop() {
    if (pending) cancelAnimationFrame(pending);
    pending = 0;
  }
  function start(ids: string[]) {
    stop();
    queue = ids.map(id => cache.get(id)!).filter(p => p && !p.done);
    function step() {
      const p = queue.shift()!;
      p.draw();
      p.done = true;
      if (p === carried) copy();
      pending = queue.length ? requestAnimationFrame(step) : 0;
    }
    if (queue.length) pending = requestAnimationFrame(step);
  }
  return { get, carry, start, stop };
}
