// M14a part of the test-hook contract (docs/acceptance/M14-visual-polish.md, "M14a: the bridge's new look",
// Conventions). Kept apart from hook.ts while M14 is planned; the main session merges it in when it builds M14a.
//
// Production modules the M14a tests import (all DOM-free, all new):
//   src/render/looks.ts      INK, OUTLINE_PX, MEMBER_SCALE, MATERIAL_LOOKS, memberWidthPx(material, zoom),
//                            memberPickPx(material, zoom, pointer), jointRadiusPx(zoom), anchorSizePx(zoom),
//                            guideColour(material), contrastRatio(a, b), deltaE2000(a, b), STRUCTURE_COLOURS.
//                            `MATERIAL_LOOKS[m].details` is a Record<string, string> whose KEYS the tests don't fix: they
//                            read its values (colours). `STRUCTURE_COLOURS` is read the same way, by value, not by key.
//   src/render/structure.ts  drawnStructure(game, camera): DrawnStructure (types below). drawDesign draws from it.
//   src/testing/test-hook.ts getDrawnStructure(): DrawnStructure, for the last frame drawn on the main canvas.
//
// Meanings the tests rely on (the criteria leave them open; see the report of the test-writing session):
//   - `from`/`to`, `at`: screen CSS px (camera.worldToScreen of the joint/anchor/flag-pole base in the frame shown:
//     the live simulation in Test mode, the replay's frame in the replay, the design otherwise).
//   - `joints` lists the design's free (non-anchor) joints. `anchors` lists the level's anchors plus bought piers' anchors.
//   - `goal.at` is the foot of the flag's pole (world: goal.x, road end y), as today's `base`.
//   - `members` holds one entry per design member, plus one with `id: null` while a placement preview is showing.
import type { Page } from '@playwright/test';
import type { Vec2 } from './hook';

export type MaterialId = 'road' | 'wood' | 'steel' | 'cable';
export type MemberLook = 'build' | 'preview' | 'invalid' | 'test' | 'broken' | 'fa';
export type MemberPattern = 'road-dashes' | 'grain' | 'flanges' | 'ticks';

export interface DrawnMember {
  id: string | null;
  material: MaterialId;
  look: MemberLook;
  from: Vec2;
  to: Vec2;
  fill: string;
  width: number;
  outline: { colour: string; width: number } | null;
  pattern: MemberPattern | null;
  detail: { colour: string; alpha: number }[];
  alpha: number;
  dash: number[];
  underlay: string | null;
  dangerHalo: null | { colour: '#e53935'; alpha: 0.35; width: number };
  selected: boolean;
  pieces: { from: Vec2; to: Vec2 }[];
}

export interface DrawnJoint {
  id: string;
  at: Vec2;
  radius: number;
  fill: string;
  ring: { colour: string; width: number };
}

export interface DrawnAnchor {
  id: string;
  at: Vec2;
  symbol: 'pin' | 'roller';
  ground: 'rock' | 'soil' | 'pier';
  size: number;
  tag: string | null;
  loose: boolean;
}

export interface DrawnPier {
  id: string;
  state: 'slot' | 'bought' | 'selected';
  tag: string | null;
  dashed: boolean;
  fill: string;
  alpha: number;
  outline: { colour: string; width: number };
}

export interface DrawnStructure {
  members: DrawnMember[];
  joints: DrawnJoint[];
  anchors: DrawnAnchor[];
  piers: DrawnPier[];
  goal: null | { at: Vec2; colours: string[] };
  buildArea: { colour: string; alpha: number; width: number; dash: number[] };
}

export interface DrawnStructureHook {
  getDrawnStructure(): DrawnStructure;
}

/** What the last frame drawn on the main canvas shows (AC-M14-02 to 07, in the browser). */
export const drawnStructure = (page: Page): Promise<DrawnStructure> =>
  page.evaluate(() => (window.__bridgeTest as unknown as DrawnStructureHook).getDrawnStructure());

export const INK = '#1e1b2e';
