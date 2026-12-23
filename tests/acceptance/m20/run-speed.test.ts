// M20b acceptance: slow motion switches on and off, and never starts or pauses a run (AC-M20-30, the logic half).
//
// Contract: `TestSession.toggleSlow()` (src/ui/test-session.ts) switches between normal speed and SLOW_MOTION. `pause`, `play`, `slowMotion`
// and `togglePause` stay as they are.
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { SLOW_MOTION, TestSession } from '../../../src/ui/test-session';

type Session = TestSession & { toggleSlow(): void };
const level = ALL_LEVELS[0];
const start = (speed = 1) => new TestSession(level, (level as unknown as { reference: Design }).reference, speed) as Session;
const state = (s: Session) => [s.paused, s.speed];

describe('AC-M20-30: Slow-mo changes the speed and nothing else', () => {
  it('AC-M20-30: while the test runs: slow, then normal again, and it runs on', () => {
    const s = start();
    s.toggleSlow();
    expect(state(s)).toEqual([false, SLOW_MOTION]);
    expect(s.advance(0.2), 'frames in 0.2 s of slow motion').toBe(3);
    s.toggleSlow();
    expect(state(s)).toEqual([false, 1]);
  });

  it('AC-M20-30: while it’s paused: the speed changes, and nothing moves until Play', () => {
    const s = start();
    s.advance(0.2);
    s.pause();
    const at = s.time;
    s.toggleSlow();
    expect(state(s)).toEqual([true, SLOW_MOTION]);
    expect(s.advance(0.2)).toBe(0);
    expect(s.time).toBe(at);
    s.togglePause();
    expect(state(s), 'it goes on at the speed chosen').toEqual([false, SLOW_MOTION]);
    s.pause();
    s.toggleSlow();
    expect(state(s), 'and back to normal, still paused').toEqual([true, 1]);
  });

  it('AC-M20-30: a test that starts in slow motion can go on at normal speed', () => {
    const s = start(SLOW_MOTION);
    s.toggleSlow();
    expect(state(s)).toEqual([false, 1]);
  });

  it('AC-M20-30: once the run has stopped, nothing changes', () => {
    const s = start();
    for (let i = 0; i < 1000 && !s.ended; i++) s.advance(0.25);
    expect(s.ended, 'fixture check: it stopped').toBe(true);
    s.toggleSlow();
    expect(state(s)).toEqual([false, 1]);
  });
});
