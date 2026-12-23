// The guide's texts, word for word from AC-M19-17 (docs/acceptance/M19-usability.md, revised 2026-12-23 after the play-test). The
// criterion's **bold** marks are styling, so they're left out: these are the card's text content.
export type Pointer = 'mouse' | 'touch';

const click = (pointer: Pointer) => (pointer === 'mouse' ? 'click' : 'tap');
const list = (n: number) => `${Array.from({ length: n - 1 }, (_, i) => i + 1).join(', ')} and ${n}`;

export const HEADING = "Let's build your first bridge";
export const WELCOME = "The car has to get across the gap. We'll take it one step at a time.";

export const ROAD = 'Your car needs a road. Press Lay road.';
export const ROAD_GO_ON = 'Keep going: lay road all the way to the other side.';
export const TEST = 'Will it hold? Press Test to find out.';
/** The triangles and tops steps while Wood isn't the material in hand. */
export const WOOD = 'The road needs holding up. Press Wood.';
export const TOPS_WOOD = 'Now join the tops. Press Wood.';
/** The same while Wood is chosen but the Build tool isn't on (revised 2026-12-23). */
export const BUILD = 'The road needs holding up. Press Build.';
export const TOPS_BUILD = 'Now join the tops. Press Build.';
/** Tops `n` and `n + 1` are further apart than a piece of wood can reach (second play-test). */
export const tooFar = (n: number) => `${n} and ${n + 1} are too far apart to join. Press Select and drag them closer.`;
/** `next` is the mark to click now; 1 (or none) gives the whole instruction. `done` of `of` road pieces have a triangle. */
export const triangles = (next: 1 | 2 | 3, done: number, pointer: Pointer = 'mouse', of = 4) =>
  `${next === 1 ? `Make a triangle: ${click(pointer)} 1, 2 and 3.` : `Now ${click(pointer)} ${next}.`} ${done} of ${of} done.`;
export const tops = (next: number, pointer: Pointer = 'mouse', of = 4) => (next === 1 ? `Now join the tops: ${click(pointer)} ${list(of)}.` : `Now ${click(pointer)} ${next}.`);
export const FORCES = 'The triangles are done! Press Force Analysis to see how hard each piece is working, or press Test.';
/** A stable bridge of another shape: there are no triangles to praise. */
export const FORCES_OTHER = 'Press Force Analysis to see how hard each piece is working, or press Test.';
export const inspect = (pointer: Pointer = 'mouse') => `${pointer === 'mouse' ? 'Point at' : 'Tap'} any piece. Darker means closer to breaking.`;
export const RETEST = 'Now press Test.';
export const OVER_LIMIT = 'One piece is working too hard. Try taller triangles, or press Test and see.';
export const GAVE_WAY = 'One piece gave way. Make your triangles taller, then press Test.';
export const TAKE_OUT = 'Take some pieces out, then press Test.';

// Beside a result.
export const FELL = "It didn't hold. That's normal! Press Back to build.";
export const CLOSE = 'Close! Press Explain to see which piece gave way.';
export const TOO_DEAR = 'It held, but it cost too much. Press Back to build and take some pieces out.';
export const DONE = 'You built a bridge! Triangles kept it from folding. Press Next level to carry on.';

/** The second line, while wood is being laid. */
export const stopNote = (pointer: Pointer = 'mouse') => (pointer === 'mouse' ? 'To stop laying wood, press Esc.' : 'To stop laying wood, tap Cancel.');
