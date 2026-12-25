// The two demos (M23): Level 2's (AC-M23-12 and 13) and "Your first bridge" (AC-M23-37). What each shows at each moment is worked out from the
// start each time by an editor of its own, so its buttons do what they do for you, and nothing of yours is touched. DOM-free; src/ui/demo-panel.ts draws it.
import type { Design } from '../core/design';
import { Editor } from '../core/editor';
import type { Vec2 } from '../core/geometry';
import { LEVELS } from '../levels';

/** Level 1's gap. */
export const DEMO_LEVEL = LEVELS[0];
/** Seconds that one of the three parts takes. */
export const PART = 4;
export const DEMO_SECONDS = 3 * PART;
/** How long the finger stays on a button. */
const HOLD = 0.7;

export interface DemoFrame {
  /** Which part is playing: of WORDS.demo, or of WORDS.first. */
  part: 0 | 1 | 2;
  design: Design;
  mirror: boolean;
  /** Where the finger presses the scene, in metres. */
  finger: Vec2 | null;
  /** The button that the finger is pressing. */
  button: string | null;
  done: boolean;
}

/** When, and where on the scene or which button. */
const PRESSES: [number, Vec2 | 'Mirror' | 'Undo' | 'Redo'][] = [
  [0.4, 'Mirror'],
  [1.2, { x: 0, y: 0 }],
  [1.9, { x: 1, y: 1 }],
  [2.6, { x: 2, y: 0 }],
  [3.3, { x: 3, y: 1 }],
  [PART + 1.5, 'Undo'],
  [2 * PART + 1.5, 'Redo'],
];

const partAt = (seconds: number) => Math.min(2, Math.floor(seconds / PART)) as 0 | 1 | 2;

/** "Your first bridge": Lay road, then the triangles one piece at a time, then their tops. Each piece is its two ends. */
const FIRST: [number, 'Lay road' | [Vec2, Vec2]][] = [
  [1, 'Lay road'],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((x): [number, [Vec2, Vec2]] => [PART + 0.4 + x * 0.42, [{ x, y: x % 2 }, { x: x + 1, y: 1 - (x % 2) }]]),
  ...[1, 3, 5].map((x, i): [number, [Vec2, Vec2]] => [2 * PART + 0.6 + i * 0.9, [{ x, y: 1 }, { x: x + 2, y: 1 }]]),
];

export function firstAt(seconds: number): DemoFrame {
  const editor = new Editor(DEMO_LEVEL);
  let finger: Vec2 | null = null;
  let button: string | null = null;
  for (const [at, press] of FIRST) {
    if (seconds < at) break;
    finger = button = null;
    if (typeof press === 'string') {
      editor.layRoad();
      if (seconds < at + HOLD) button = press;
      continue;
    }
    editor.addMember(...press, 'wood');
    if (seconds < at + HOLD) finger = press[1];
  }
  return { part: partAt(seconds), design: editor.design, mirror: false, finger, button, done: seconds >= DEMO_SECONDS };
}

export function demoAt(seconds: number): DemoFrame {
  const editor = new Editor(DEMO_LEVEL);
  editor.layRoad();
  let from: Vec2 | null = null;
  let finger: Vec2 | null = null;
  let button: string | null = null;
  for (const [at, press] of PRESSES) {
    if (seconds < at) break;
    finger = button = null;
    if (typeof press !== 'string') {
      if (from) editor.addMember(from, press, 'wood');
      from = press;
      if (seconds < PART) finger = press;
      continue;
    }
    if (seconds < at + HOLD) button = press;
    if (press === 'Mirror') editor.mirror = true;
    else if (press === 'Undo') editor.undo();
    else editor.redo();
  }
  return { part: partAt(seconds), design: editor.design, mirror: editor.mirror, finger, button, done: seconds >= DEMO_SECONDS };
}

/** The moment that a part ends on: what it waits with, and its still picture with Reduce Motion. */
export const stillOf = (part: number): number => (part + 1) * PART - 0.01;
