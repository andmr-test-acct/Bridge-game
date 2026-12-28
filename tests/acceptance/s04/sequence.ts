import type { Design } from '../../../src/core/design';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { DisasterRun } from '../../../src/ui/sandbox/disaster-run';

// Same driver in Node, Chromium and WebKit. Serialise typed-array values in frame order.
export function sequence(design: Design) {
  const run = new DisasterRun(DEFAULT_LEVEL, design, { vehicle: 'car', traffic: true });
  run.shake('strong');
  for (let i = 0; i < 1000 && !run.ending; i++) {
    if (i === 100) run.shake('severe');
    run.step();
  }
  return { ending: run.ending, frame: run.frame, frames: JSON.stringify(run.history.frames) };
}
