// Level 2's demo (M23, AC-M23-12 and 13): what it shows at each moment. Worked out from the start each time by an editor of its own, so Mirror,
// Undo and Redo do what they do for you, and nothing of yours is touched. DOM-free; src/ui/demo-panel.ts draws it.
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
  /** Which of WORDS.demo is playing. */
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
  return { part: Math.min(2, Math.floor(seconds / PART)) as 0 | 1 | 2, design: editor.design, mirror: editor.mirror, finger, button, done: seconds >= DEMO_SECONDS };
}

/** The moment that a part ends on: what it waits with, and its still picture with Reduce Motion. */
export const stillOf = (part: number): number => (part + 1) * PART - 0.01;
