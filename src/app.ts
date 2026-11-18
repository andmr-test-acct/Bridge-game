// Wires the scene, camera, input and renderer together and runs the frame loop.
import { DEMO_SCENE, sceneBounds, type Scene } from './core/scene';
import { Camera } from './render/camera';
import { backingSize } from './render/canvas-size';
import { drawScene } from './render/renderer';
import { CameraInput } from './ui/input';

export interface App {
  scene: Scene;
  camera: Camera;
  dispose(): void;
}

/** Default view: the whole gap plus some of each bank. */
const VIEW_MARGIN_M = { x: 4, y: 2 };

export function startApp(canvas: HTMLCanvasElement): App {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not supported in this browser.');

  const scene = DEMO_SCENE;
  const camera = new Camera({ minZoom: 5, maxZoom: 400 });
  let dirty = true;
  let fitted = false;
  let frame = 0;

  /** Match the canvas backing store to its CSS size × devicePixelRatio. */
  const syncSize = (): boolean => {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const size = backingSize(rect.width, rect.height, dpr);
    const changed = canvas.width !== size.width || canvas.height !== size.height;
    if (changed) {
      canvas.width = size.width;
      canvas.height = size.height;
    }
    const vp = camera.viewport;
    if (changed || vp.width !== rect.width || vp.height !== rect.height) {
      camera.setViewport(rect.width, rect.height);
      if (!fitted && rect.width > 0 && rect.height > 0) {
        fitView(camera, scene);
        fitted = true;
      }
      return true;
    }
    return false;
  };

  const input = new CameraInput(canvas, window, camera, () => (dirty = true));

  const loop = () => {
    if (syncSize()) dirty = true;
    if (dirty) {
      drawScene(ctx, camera, scene, window.devicePixelRatio || 1);
      dirty = false;
    }
    frame = requestAnimationFrame(loop);
  };
  syncSize();
  loop();

  return {
    scene,
    camera,
    dispose() {
      cancelAnimationFrame(frame);
      input.dispose();
    },
  };
}

/** Frame the gap between the first two banks (plus a margin) rather than the whole terrain. */
function fitView(camera: Camera, scene: Scene): void {
  const b = sceneBounds(scene);
  const [left, right] = scene.banks;
  const leftEdge = left && right ? Math.max(...left.polygon.map((v) => v.x)) : b.minX;
  const rightEdge = left && right ? Math.min(...right.polygon.map((v) => v.x)) : b.maxX;
  camera.fitBounds({
    minX: leftEdge - VIEW_MARGIN_M.x,
    maxX: rightEdge + VIEW_MARGIN_M.x,
    minY: b.minY,
    maxY: b.maxY + VIEW_MARGIN_M.y,
  });
}
