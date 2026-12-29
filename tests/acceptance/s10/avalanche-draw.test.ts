// S10 PR B (AC-S10-10, the pure part): the heap by the goal flag. The avalanche is the first thing to cut (AC-S10-13): if it
// goes, this file goes with avalanche.spec.ts. Contract: draw.test.ts; `heap` is 0 to 1.
import { expect, it } from 'vitest';
import { frame, snowDraw } from './draw-module';

const extreme = (since: number | null, front: number) => frame({ since, pile: 2.5, road: 2, front });

it('AC-S10-10: the heap grows once the avalanche has crossed, and is full by 5.5 s', async () => {
  const { snowLook } = await snowDraw();
  for (const [since, front] of [[1, 0], [3, 0.5], [4.4, 0.97]]) expect(snowLook(extreme(since, front), false).heap, `at ${since} s`).toBe(0);
  const growing = snowLook(extreme(5, 1), false).heap;
  expect(growing).toBeGreaterThan(0);
  expect(growing).toBeLessThan(1);
  for (const since of [5.5, 7, null]) expect(snowLook(extreme(since, 1), false).heap, `at ${since} s`).toBe(1);
});

it('AC-S10-10: no heap after Strong or Severe; it stays under a later storm; with Reduce Motion it is the same', async () => {
  const { snowLook } = await snowDraw();
  expect(snowLook(frame({ since: null, pile: 1.5 }), false).heap).toBe(0);
  expect(snowLook(frame({ since: 2, pile: 2.7, laid: 2 }), false).heap).toBe(1);
  expect(snowLook(extreme(5, 1), true).heap).toBe(snowLook(extreme(5, 1), false).heap);
});
