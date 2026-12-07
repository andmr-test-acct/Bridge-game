// M14c part of the test-hook contract (docs/acceptance/M14-visual-polish.md, "M14c: moods and scenery", Conventions).
// Kept apart from hook.ts and hook-m14.ts while M14 is planned; the main session merges it in when it builds M14c.
//
// Production modules the M14c tests import (all DOM-free, all new unless said):
//   src/render/moods.ts     MOODS, MOOD_IDS?, moodOf(level), bridgeBand(mood), soilCap(mood), FA_WASH (0.65), types Mood, MoodId, FloorKind.
//                           The tests use `MOODS` (a Record<MoodId, Mood>) and its keys; they don't need MOOD_IDS.
//   src/render/looks.ts     (M14a) gains mix(a, b, t): '#rrggbb' linear in sRGB, channels rounded; next to contrastRatio, deltaE2000.
//   src/render/scenery.ts   groundOf(level), floorOf(level, mood), sceneryOf(level, camera, opts), lineCrossings(frames, nodes, floor,
//                           viewBottomY), types Scenery, Crossing. drawScenery(ctx, camera, scenery, dpr) replaces drawScene.
//   src/testing/test-hook.ts  getScenery(), setSceneryClock(seconds | null); getDrawOrder() (M13) gains layer names.
//   src/core/level.ts / level-schema.ts   LevelSpec gains `mood?: MoodId`; validateLevel checks it (AC-M14-17).
//   tools/validate-levels.ts  prints and returns the scenery note; warns `floor-lowered` (AC-M14-19, 20).
//
// Meanings the tests rely on (the criteria leave them open; see the test-writing report):
//   - `bridgeBand(mood)` returns an object whose own enumerable values are the band's colours as '#rrggbb' strings, under the keys
//     skyTop, skyMid, skyBottom, washedFar, washedNear, farWall, earth, horizonTrees.
//   - `sceneryOf(...).grid.area` is the level's build area in metres (the criterion says "`area` is the build area").
//   - `Crossing.at` is on or near the joint's (or lowest wheel's) place on the crossing frame (within 0.5 m).
//   - `getScenery().floor.lineY` and `.y` are metres, world y (negative below the road); `clipY` is CSS px.
//   - the hook's `getScenery().clouds[i].at` and `sun.at` are CSS px on the canvas.
import type { Page } from '@playwright/test';
import type { Vec2 } from './hook';

export type MoodId =
  | 'meadow-morning'
  | 'meadow-midday'
  | 'quarry-midday'
  | 'farmland-afternoon'
  | 'river-morning'
  | 'alpine-afternoon'
  | 'marsh-overcast'
  | 'river-dusk'
  | 'canyon-midday'
  | 'canyon-sunset';
export type FloorKind = 'stream' | 'scree' | 'ditch' | 'river' | 'white-water' | 'marsh' | 'canyon';
export type Ground = 'rock' | 'soil' | 'high-rock';
export type SceneryLook = 'build' | 'test' | 'replay' | 'fa' | 'compare';
interface BoundsM {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface Crossing {
  frame: number;
  what: { joint: string } | { vehicle: number };
  at: Vec2;
  edge: 'line' | 'frame';
  kind: 'splash' | 'dust';
}

/** A structural copy of the criteria's `Scenery` type, for the browser tests (logic tests import the real one). */
export interface SceneryInfo {
  mood: { id: MoodId; source: 'level' | 'default' };
  look: SceneryLook;
  sky: { stops: [string, string, string]; horizonY: number };
  sun: null | { at: Vec2; radius: number; colour: string; side: 'left' | 'right' };
  clouds: { at: Vec2; fill: string; shade: string }[];
  parallax: { far: number; near: number };
  banks: { index: number; ground: Ground; soilAnchors: string[]; fill: string; cap: string; outline: { colour: string; width: number } }[];
  farWall: null | { box: BoundsM; colour: string };
  floor: {
    y: number;
    lineY: number;
    depth: number;
    kind: FloorKind;
    crossing: 'splash' | 'dust';
    bed: string;
    water: { surface: string; deep: string; foam: string } | null;
    lowered: boolean;
    clipY: number;
  };
  haze: null | { top: number; bottom: number; colour: string; alpha: number };
  props: { kind: string; box: BoundsM; colours: string[] }[];
  wash: number;
  grid: null | {
    step: number;
    minPx: number;
    majorEvery: number;
    area: BoundsM;
    minor: { colour: string; alpha: number };
    major: { colour: string; alpha: number };
    width: number;
  };
  motionClock: number;
  reducedMotion: boolean;
  crossings: Crossing[];
}

export interface SceneryHook {
  getScenery(): SceneryInfo;
  setSceneryClock(seconds: number | null): void;
}

/** What the last frame drawn on the main canvas shows as scenery (AC-M14-19 to 24, in the browser). */
export const scenery = (page: Page): Promise<SceneryInfo> => page.evaluate(() => (window.__bridgeTest as unknown as SceneryHook).getScenery());
/** Fix the motion clock at s seconds, or null to let it run on wall-clock time (decision P1). */
export const setSceneryClock = (page: Page, seconds: number | null): Promise<void> =>
  page.evaluate((s) => (window.__bridgeTest as unknown as SceneryHook).setSceneryClock(s), seconds);
