// S5 acceptance stub. No loads.
import type { EventStrength } from '../../core/event-plan';
export const MONSTER_SECONDS = 0, THUMP_SECONDS = 0, THUMP_TIMES: number[] = [];
export const THUMP = { strong: 0, severe: 0, extreme: 0 };
export const thumpLoads = (_strength: EventStrength, _aim: number, _t: number): { x: number; fy: number }[] => [];
