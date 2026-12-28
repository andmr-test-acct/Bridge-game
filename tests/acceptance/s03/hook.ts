// S3's new part of the test-hook contract (window.__bridgeTest), for AC-S3-09. No player screen reaches a disaster in
// this slice, so the hook opens the replay of one. It goes into tests/support/hook.ts when S3 is built.
//
//   openEventReplay(plan, frames): test the current design on the current level with createEvents(plan), step it
//     `frames` frames at once, and open the replay of those frames, paused on frame 0 (the usual replay bar and
//     getReplay(), getDrawnStructure(), getCamera()).
//   getReplayEvent(): the shown frame's ReplayFrame.event, or null if it has none.
//   getDrawnGround(): what the last frame drew, in CSS px: `shift`, how far the banks and ground were drawn moved from
//     where they stand (0, 0 when still), and `roadEnds`, where the two ends of the approach roads (the level's road
//     start then end) were drawn.
//
// getDrawnStructure().anchors[].at (M14) is where each support was drawn.
import type { Page } from '@playwright/test';
import type { EventPlan } from '../../../src/core/event-plan';
import type { Vec2 } from '../../support/hook';

export interface ReplayEventInfo {
  offset: Vec2;
  acceleration: Vec2;
  acting: boolean;
}

export interface DisasterHook {
  openEventReplay(plan: EventPlan, frames: number): void;
  getReplayEvent(): ReplayEventInfo | null;
  getDrawnGround(): { shift: Vec2; roadEnds: Vec2[] };
}

export const openEventReplay = (page: Page, plan: EventPlan, frames: number): Promise<void> =>
  page.evaluate(([p, n]) => (window.__bridgeTest as unknown as DisasterHook).openEventReplay(p, n), [plan, frames] as const);
export const replayEvent = (page: Page): Promise<ReplayEventInfo | null> => page.evaluate(() => (window.__bridgeTest as unknown as DisasterHook).getReplayEvent());
export const drawnGround = (page: Page) => page.evaluate(() => (window.__bridgeTest as unknown as DisasterHook).getDrawnGround());
