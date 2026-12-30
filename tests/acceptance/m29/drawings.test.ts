// M29 part B, the drawings without a browser (criteria in docs/acceptance/M29-golden-gate.md, AC-M29-09).
// Contract the build must provide:
// - docs/design/b065/golden-gate.svg and golden-gate-towers.svg, copied from origin/codex/m29-art, and the same files in
//   src/render/backdrops/, byte for byte.
// - sceneryOf(the Golden Gate's level).backdrop === 'golden-gate'; drawBackLayer and drawFrontLayer (src/render/scenery-draw.ts)
//   draw the two drawings, as M28's: each an `Image` whose src holds the SVG, with a viewBox that is the area drawn, put on the
//   canvas with drawImage(image, x, y, width, height). (Stretched edges may use the nine-argument form.)
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BRIDGES } from '../../../src/discover/bridges';
import { Camera } from '../../../src/render/camera';
import { sceneryOf } from '../../../src/render/scenery';
import { drawBackLayer, drawFrontLayer } from '../../../src/render/scenery-draw';
import { recordingContext } from '../../support/fake-canvas';

const ART = [
  ['golden-gate.svg', '725b0836139e4e04a5c654a65d0c35b79db25abdc9e31e048120eaa5255a576d'],
  ['golden-gate-towers.svg', '2cd1aad70cb5c2c23d940256e46d2b101ab3667361a805cf4598fc76d43a9333'],
] as const;

afterEach(() => vi.unstubAllGlobals());

/** An image that has already loaded. */
class Loaded {
  complete = true;
  naturalWidth = 4160;
  naturalHeight = 2100;
  onload = () => {};
  src = '';
}

/** Both layers of the Golden Gate's scenery drawn through `camera`, as recorded canvas calls. */
function drawn(camera: Camera) {
  vi.stubGlobal('Image', Loaded);
  const bridge = BRIDGES.find((b) => b.id === 'golden-gate');
  if (!bridge) throw new Error('there is no "golden-gate" bridge in BRIDGES');
  const s = sceneryOf(bridge.level, camera, { look: 'build', clock: 0, reducedMotion: false, gridSize: 0.25, coarsePointer: false });
  expect(s.backdrop).toBe('golden-gate');
  const back = recordingContext();
  const front = recordingContext();
  drawBackLayer(back.ctx, camera, s);
  drawFrontLayer(front.ctx, camera, bridge.level, s);
  return { back: back.calls, front: front.calls };
}

/** The whole-image drawImage calls: the area of the drawing used, and where it goes on screen. */
function images(calls: ReturnType<typeof drawn>['back']) {
  return calls.flatMap((c, at) => {
    if (c.op !== 'drawImage' || c.args.length !== 5) return [];
    const [img, dx, dy, dw, dh] = c.args as [Loaded, number, number, number, number];
    const box = /<svg[^>]*\sviewBox="([^"]+)"/.exec(decodeURIComponent(img.src ?? ''))?.[1].split(/\s+/).map(Number);
    return box ? [{ at, box, dx, dy, dw, dh }] : [];
  });
}

const CAMERAS = [
  new Camera({ zoom: 50, center: { x: 0, y: 0 }, viewport: { width: 1000, height: 800 } }),
  new Camera({ zoom: 12.5, center: { x: 22, y: -4 }, viewport: { width: 1366, height: 768 } }),
];

describe('M29 part B: the drawings', () => {
  it('AC-M29-09: both drawings in the game are the designed files, byte for byte', () => {
    for (const [name, digest] of ART) {
      for (const file of [`docs/design/b065/${name}`, `src/render/backdrops/${name}`]) {
        expect(fs.existsSync(file), file).toBe(true);
        expect(createHash('sha256').update(fs.readFileSync(file)).digest('hex'), file).toBe(digest);
      }
    }
  });

  it('AC-M29-09: the bay and the towers are placed in metres as the Conventions give, within 0.1 m', () => {
    for (const camera of CAMERAS) {
      const calls = drawn(camera);
      // [layer, area of the drawing, the drawing point that is world (0, 0)]
      for (const [layer, area, origin] of [
        [calls.back, [-880, -800, 4160, 2100], [300, 600]],
        [calls.front, [640, 215, 1760, 795], [400, 700]],
      ] as const) {
        const [image, ...more] = images(layer);
        expect(image, `drawn: ${area.join(' ')}`).toBeDefined();
        expect(more).toEqual([]);
        expect(image.box, 'the area drawn').toEqual([...area]);
        const [x, y, w, h] = area;
        for (const [u, v] of [[x, y], [x + w, y + h]]) {
          const want = camera.worldToScreen({ x: (u - origin[0]) / 50, y: (origin[1] - v) / 50 });
          expect(Math.abs(image.dx + (u - x) * image.dw / w - want.x), `x of drawing ${u}`).toBeLessThanOrEqual(0.1 * camera.zoom);
          expect(Math.abs(image.dy + (v - y) * image.dh / h - want.y), `y of drawing ${v}`).toBeLessThanOrEqual(0.1 * camera.zoom);
        }
      }
    }
  });

  it('AC-M29-09: the towers’ drawing goes over the banks and replaces the gray columns', () => {
    const { front } = drawn(CAMERAS[0]);
    const [towers] = images(front);
    expect(towers, 'the towers are drawn').toBeDefined();
    const fills = front.slice(0, towers.at).filter((c) => c.op === 'fill').length;
    expect(fills, 'the banks are filled before it').toBeGreaterThanOrEqual(2);
    // Nothing of the game's concrete gray (given-towers.ts).
    expect(front.filter((c) => c.op === 'set:fillStyle' && ['#a9adb0', '#7f888e'].includes(c.args[0] as string))).toEqual([]);
  });
});
