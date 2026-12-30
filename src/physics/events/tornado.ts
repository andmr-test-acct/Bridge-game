// Moving, parabolic patch of lift, in kN per metre of horizontal span (S17).
import type { EventStrength } from '../../core/event-plan';
import type { VehicleId } from '../../core/vehicles';

export const TORNADO = { strong: 0.5, severe: 6, extreme: 17, other: 0.15, half: 3, pull: 0.5, limit: 12 };
export const TAKES: Record<EventStrength, readonly VehicleId[]> = {
  strong: [], severe: ['car', 'truck'], extreme: ['car', 'truck', 'heavy-truck', 'monster-truck'],
};
export const REACH = 2.2;
export const LETS_GO = 0.5;
export const TORNADO_SECONDS = 8;
export const PATH = { at: 1.5, seconds: 5.5 };

export function funnelX(since: number, start: number, end: number): number {
  return end + TORNADO.half - (since - PATH.at) * (end - start + 2 * TORNADO.half) / PATH.seconds;
}

/** Integral of the parabola across the part of a piece inside the patch. */
export function liftShare(a: number, b: number, x: number) {
  const half = TORNADO.half;
  const left = Math.max(Math.min(a, b), x - half);
  const right = Math.min(Math.max(a, b), x + half);
  if (right <= left) return null;
  const low = (left - x) / half, high = (right - x) / half;
  const d = (low + high) / 2;
  return { t: ((left + right) / 2 - a) / (b - a), d, span: (right - left) * (1 - (low * low + low * high + high * high) / 3) };
}
