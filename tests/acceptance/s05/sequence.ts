import type { Design } from '../../../src/core/design';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { DisasterRun } from '../../../src/ui/sandbox/disaster-run';
import type { Run } from './contract';
export function sequence(design: Design) {
  const r = new DisasterRun(DEFAULT_LEVEL, design, { vehicle: 'car', traffic: true }) as Run;
  if (!r.choose) return null;
  r.shake('strong');
  for (let i = 0; i < 900 && !r.ending; i++) {
    if (i === 60) { r.choose('monster'); r.call('severe'); }
    if (i === 160) r.call('extreme');
    r.step();
  }
  return { ending: r.ending, frames: JSON.stringify(r.history.frames) };
}
