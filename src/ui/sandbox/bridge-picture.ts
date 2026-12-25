import { positionsOf, type Design } from '../../core/design';
import { anchorsWithPiers, type LevelSpec } from '../../core/level';
import { MATERIALS } from '../../core/materials';
import { el } from '../dom';

export function bridgePicture(level: LevelSpec, design: Design): HTMLCanvasElement {
  const canvas = el('canvas', { class: 'bridge-picture', 'aria-hidden': 'true', width: '168', height: '84' });
  const ctx = canvas.getContext('2d')!;
  const positions = positionsOf(design, anchorsWithPiers(level, design.piers));
  const points = [...positions.values()];
  const minX = Math.min(...points.map(p => p.x));
  const maxX = Math.max(...points.map(p => p.x));
  const minY = Math.min(...points.map(p => p.y));
  const maxY = Math.max(...points.map(p => p.y));
  const zoom = Math.min(144 / Math.max(1, maxX - minX), 62 / Math.max(1, maxY - minY));
  ctx.fillStyle = '#99b7c7';
  ctx.fillRect(0, 61, 168, 23);
  ctx.fillStyle = '#987b61';
  ctx.fillRect(0, 44, 26, 40);
  ctx.fillRect(142, 44, 26, 40);
  ctx.lineCap = 'round';
  for (const m of design.members) {
    const a = positions.get(m.a)!;
    const b = positions.get(m.b)!;
    ctx.strokeStyle = MATERIALS[m.material].colour;
    ctx.lineWidth = MATERIALS[m.material].deck ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(84 + (a.x - (minX + maxX) / 2) * zoom, 42 - (a.y - (minY + maxY) / 2) * zoom);
    ctx.lineTo(84 + (b.x - (minX + maxX) / 2) * zoom, 42 - (b.y - (minY + maxY) / 2) * zoom);
    ctx.stroke();
  }
  return canvas;
}
