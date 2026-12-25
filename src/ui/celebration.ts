// Runs a celebration (AC-M23-26) on a canvas of its own over the scene, behind the cards and the result panel. It takes no presses, and
// none is there once it's over, or with Reduce Motion. DOM.
import type { MaterialId } from '../core/materials';
import { drawRain, rain, RAIN_SECONDS } from '../render/celebration';
import { sceneryEnv } from '../render/scenery-env';

/** Gives back what starts one for something earned, or stops it with null. */
export function mountCelebration(root: HTMLElement): (what: 'paper' | 'badge' | MaterialId | null) => void {
  const canvas = document.createElement('canvas');
  canvas.className = canvas.dataset.testid = 'celebration';
  let frame = 0;
  return (what) => {
    cancelAnimationFrame(frame);
    canvas.remove();
    if (!what || sceneryEnv().reducedMotion) return;
    root.append(canvas);
    const began = performance.now();
    const draw = () => {
      const seconds = (performance.now() - began) / 1000;
      if (seconds >= RAIN_SECONDS) return canvas.remove();
      const { innerWidth: w, innerHeight: h, devicePixelRatio: dpr } = window;
      canvas.width = w * dpr; // which also clears it
      canvas.height = h * dpr;
      drawRain(canvas.getContext('2d')!, rain(what, seconds, w, h), dpr);
      frame = requestAnimationFrame(draw);
    };
    draw();
  };
}
