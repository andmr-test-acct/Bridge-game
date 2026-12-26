// M14b part of the test-hook contract (docs/acceptance/M14-visual-polish.md, "M14b: vehicles and effects", Conventions).
// Kept apart from hook.ts, hook-m14.ts and hook-m14c.ts while M14 is planned; the main session merges it in when it builds M14b.
//
// Production modules the M14b tests import (DOM-free, new):
//   src/render/vehicle-looks.ts  VEHICLE_LOOKS: Record<VehicleId, VehicleLook>;
//                                drawnVehicles(game, camera, look): DrawnVehicle[]   (`look` is M14c's SceneryLook: 'build' draws none)
//   src/render/effects.ts        effectsAt(run: EffectRun, frame: number, view: EffectView): Effect[]   (pure)
//                                snapEffects(placements: SnapPlacement[], clock: number, view: EffectView): Effect[]
//   src/testing/test-hook.ts     getDrawnVehicles(): DrawnVehicle[], getEffects(): Effect[], for the last frame drawn on the main
//                                canvas; getDrawOrder() gains `effects` (after joints and anchors, before guide, feedback, labels).
//
// Meanings the tests fix (the criteria leave them open; they are listed in the test-writing report):
//   - `EffectRun` and `EffectView` are the shapes below. The criteria say only what `run` and `view` "hold"; tests build them with
//     tests/acceptance/m14/support/effects-run.ts from the real sim, `sceneryOf`, `floorOf` and `lineCrossings` (M14c). `frames` may run past `frame`;
//     effectsAt reads frames[0..frame] only. `frame` 0 is "before the first step": nothing has happened yet.
//   - An effect is alive while age < duration (so a 0.6 s effect that starts on frame f is gone on frame f + 36). `age` is
//     (frame - startFrame) / 60 s; the snap's is on the clock.
//   - DrawnVehicle.tilt, and every angle, is atan2 in screen coordinates (y down), from the rear wheel's contact to the front wheel's.
//     The front wheel is the one with the larger world x (vehicles drive towards +x). `outline.dash` is [] for a solid outline.
//   - DrawnVehicle.box: rear-bottom, front-bottom, front-top, rear-top, CSS px; its bottom edge runs through the wheel contacts and
//     its front-bottom corner is frontOverhangM x zoom beyond the front contact, along the tilt.
//   - Effect.at is metres (the member's midpoint, the anchor's place, the crossing's `at`, the flag pole's top for the flag, the
//     burst's origin for the confetti, the joint for the snap); Effect.box is CSS px.
//   - Effect.merged lists the merged joints or vehicles ('J1', 'vehicle 0'); the tests accept that it does or doesn't repeat `source`.
//   - Effect.particles is the droplets, blobs, splinters or confetti pieces drawn on that frame (a ripple isn't counted).
//   - SnapPlacement = { source: joint ID; at: metres; clock: scenery-clock seconds when the member was placed }.
import type { Page } from '@playwright/test';
import type { MaterialId } from '../../src/core/materials';
import type { Camera } from '../../src/render/camera';
import type { ReplayFrame } from '../../src/replay/frame';
import type { Vec2 } from './hook';
import type { Rect } from './hook-m13';
import type { Crossing } from './hook-m14c';

// Revised 2026-12-26 (S8: the monster truck and its bolt; the user agreed)
export type VehicleType = 'car' | 'truck' | 'heavy-truck' | 'locomotive' | 'wagon' | 'monster-truck'; // M18b2 revision
export type VehicleDrawLook = 'test' | 'ghost' | 'fa' | 'compare';
export type EffectKind = 'break' | 'anchor-puff' | 'splash' | 'dust' | 'flag' | 'confetti' | 'snap';

export interface DrawnVehicle {
  index: number;
  type: VehicleType;
  number: 1 | 2 | null;
  look: VehicleDrawLook;
  body: string;
  pattern: { kind: 'dots' | 'two-tone' | 'hatch' | 'bolt'; colour: string };
  alpha: number;
  outline: { colour: string; width: number; dash: number[] };
  wheels: { contact: Vec2; centre: Vec2; radius: number }[];
  tilt: number;
  box: [Vec2, Vec2, Vec2, Vec2];
}

export interface EffectBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface Effect {
  kind: EffectKind;
  source: string;
  merged: string[];
  startFrame: number | null;
  age: number;
  duration: number;
  at: Vec2;
  edge: 'line' | 'frame' | null;
  particles: number;
  colours: string[];
  alpha: number;
  box: EffectBox;
  scale: number;
}

/** What effectsAt works from (AC-M14-16): the run's or the replay's frames and the things it reads off them. */
export interface EffectRun {
  frames: ReplayFrame[];
  /** In `ReplayFrame.broken` order; `a` and `b` are joint or anchor IDs (their places are in the frame's joints). */
  members: { id: string; a: string; b: string; material: MaterialId }[];
  /** In `ReplayFrame.joints` order. */
  nodes: string[];
  /** In `ReplayFrame.released` order. `fill` is the bank's fill for a soil anchor, '' otherwise. */
  supports: { id: string; soil: boolean; fill: string }[];
  crossings: Crossing[];
  /** The frame the run was decided as a win, and whether it passed (a win within budget). Null for a loss or no win. */
  win: null | { frame: number; passed: boolean };
  /** The goal flag pole's foot, metres. */
  flag: Vec2 | null;
  /** The mood's colours for the ground effects: the floor's foam (null on a dry floor) and bed. */
  mood: { foam: string | null; bed: string };
}

export interface EffectView {
  camera: Camera;
  freeRect: Rect;
  clipY: number;
  reducedMotion: boolean;
}

export interface SnapPlacement {
  source: string;
  at: Vec2;
  clock: number;
}

export interface VehiclesEffectsHook {
  getDrawnVehicles(): DrawnVehicle[];
  getEffects(): Effect[];
}

/** What the last frame drawn on the main canvas shows as vehicles (AC-M14-10 and 11, in the browser). */
export const drawnVehicles = (page: Page): Promise<DrawnVehicle[]> => page.evaluate(() => (window.__bridgeTest as unknown as VehiclesEffectsHook).getDrawnVehicles());
/** What the last frame drawn on the main canvas shows as effects (AC-M14-12 to 16, in the browser). */
export const effects = (page: Page): Promise<Effect[]> => page.evaluate(() => (window.__bridgeTest as unknown as VehiclesEffectsHook).getEffects());

export const INK = '#1e1b2e';
/** The confetti colours (AC-M14-09). */
export const CONFETTI_COLOURS = ['#ec4899', '#8b5cf6', '#0e9f9a', '#5a2d82', '#fff4e0', '#ffffff'];
export const SPLINTER_COLOUR = '#8d6e63';
export const PUFF_COLOUR = '#fff4e0';
/** The order the list is in (Conventions: Priority). */
export const KIND_ORDER: EffectKind[] = ['break', 'anchor-puff', 'splash', 'dust', 'flag', 'confetti', 'snap'];
