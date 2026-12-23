// The guide's texts, word for word from AC-M19-17 (docs/acceptance/M19-usability.md). The criterion's **bold** marks are
// styling, so they're left out: these are the panel's text content.
export type Pointer = 'mouse' | 'touch';

export const ROAD = 'First, a road. Press Lay road.';
export const TEST = 'Will it hold? Press Test and see.';
export const triangles = (n: number, pointer: Pointer = 'mouse') =>
  `The road folded, because nothing holds it up. Choose Wood. ${pointer === 'mouse' ? 'Click' : 'Tap'} the left support, then the ring above the road, then the next road joint. Carry on to the other side: ${n} of 4 triangles.`;
export const TOPS = 'Now join the tops of the triangles, from left to right.';
export const forces = (pointer: Pointer = 'mouse') =>
  `It won't fold now. Before you test it, if you want to know how much stress there is on the bridge, press Force Analysis, then ${pointer === 'mouse' ? 'hover over' : 'tap'} a piece to see how hard it's working. Darker means closer to breaking.`;
export const RETEST = 'Now press Test again.';
export const OVER_LIMIT = "A piece is past its limit (it's drawn thick). Try taller triangles, or press Test and see.";
export const CLOSE = 'Close! Press Explain to see which piece gave way.';
export const DONE = 'You built a bridge! Triangles kept it from folding.';
