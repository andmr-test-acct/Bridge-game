// M7 part of the test-hook contract (docs/acceptance/M07-replay.md, "Test hook"). Kept apart from hook.ts while M7 is
// planned; the main session merges it into hook.ts (and BridgeTestHook) when it builds M7.
//
//   getSim() gains `frame` (the live run's frame index: it keeps counting through the 1 s or 2 s play-on while `time` stops
//   at the result) and `joints` (every anchor and joint on that frame, in metres). While the replay is open, getSim()
//   still describes the stopped run, unchanged.
//   getReplay() is null unless the replay is open. `members` (same shape as SimInfo.members), `joints` and `vehicles`
//   describe the frame shown.
import type { Page } from '@playwright/test';
import type { SimInfo, Vec2 } from './hook';

export type VehicleState = 'driving' | 'finished' | 'hanging' | 'falling';

export interface JointPosition {
  id: string;
  x: number;
  y: number;
}

/** getSim() in M7: SimInfo plus the frame index and the joint positions. */
export interface SimInfoM7 extends SimInfo {
  /** Frame index k of the live run: the state after k calls to sim.step(). */
  frame: number;
  /** Every anchor and joint on that frame (m). */
  joints: JointPosition[];
}

export interface ReplayMarkInfo {
  kind: 'failure' | 'break' | 'result';
  frame: number;
  member: string | null;
  anchor: string | null;
}

export interface ReplayHighlight {
  /** The member that broke first, or null for an anchor pull-out. */
  member: string | null;
  /** The anchor that pulled out first, or null for a member. */
  anchor: string | null;
  /** The ringed joints: the member's two end joints, or the anchor. */
  joints: string[];
  /** See-through outline of each vehicle as it was at the moment of failure. */
  ghost: { id: string; wheels: Vec2[] }[];
}

export interface ReplayInfo {
  /** The frame shown (the scrubber's value). */
  frame: number;
  frameCount: number;
  /** Simulated time of the frame shown: frame / 60. */
  time: number;
  resultFrame: number;
  playing: boolean;
  /** 1 or 0.25. */
  speed: number;
  marks: ReplayMarkInfo[];
  members: SimInfo['members'];
  joints: JointPosition[];
  vehicles: { id: string; wheels: Vec2[]; state: VehicleState }[];
  highlight: ReplayHighlight | null;
  /** The failure banner's text, or null after a win. */
  banner: string | null;
}

export interface ReplayHook {
  getSim(): SimInfoM7 | null;
  getReplay(): ReplayInfo | null;
}

export const replay = (page: Page): Promise<ReplayInfo | null> => page.evaluate(() => (window.__bridgeTest as unknown as ReplayHook).getReplay());
export const simM7 = (page: Page): Promise<SimInfoM7 | null> => page.evaluate(() => (window.__bridgeTest as unknown as ReplayHook).getSim());
