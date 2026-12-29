// What's new, and what it's for (M23, AC-M23-01 to 03, 05, 07 to 09): each level's card, the materials you earn, and the other words.
// All of it is data, with no DOM: to change a sentence, change it here (and in tests/fixtures/m23/words.json). A card for a new material
// or level is one more entry in INTROS, and no other code. The words say "tap"; `forPointer` makes that "click" for a mouse.
import { MATERIALS, type MaterialId } from '../core/materials';

export interface Intro {
  /** The level whose card it is. */
  level: string;
  /** 'material:steel', 'ground:soil', 'support:lower', 'support:high', 'pier', 'vehicle:heavy-truck' and so on. */
  introduces: string[];
  /** Earlier levels that have it already and don't need it. */
  early?: string[];
  title: string;
  /** At most 140 characters. */
  text: string;
  /** An SVG without words in it, for a screen reader to skip. */
  picture: string;
  /** The supports or pier places it's about, which get a ring. */
  rings?: string[];
  /** The material it unlocks: "Try it" picks it, and passing the level before says that it's yours. */
  unlock?: MaterialId;
  /** What's good about that material, when you earn it. */
  earned?: string;
  /** The demo plays by itself before this card (AC-M23-12). */
  demo?: boolean;
  /** Its steps are shown in the demo's card, in place of this one, with no note about the finer grid (AC-M27-04 and 06). */
  walkthrough?: 'stone';
}

const INK = '#1e1b2e';
const picture = (parts: string) => `<svg viewBox="0 0 100 74" aria-hidden=true fill=none stroke=${INK} stroke-width=2.5 stroke-linejoin=round>${parts}</svg>`;
/** A piece: its line in ink, then in its own colour. */
const bar = (d: string, colour: string, width = 5) => `<path d="${d}" stroke-width=${width + 4} /><path d="${d}" stroke=${colour} stroke-width=${width} />`;
const dot = (x: number, y: number) => `<circle cx=${x} cy=${y} r=3.5 fill=#fff />`;
const shape = (d: string, fill: string) => `<path d="${d}" fill=${fill} />`;
const { road, wood, steel, masonry } = MATERIALS;
const WEIGHT = 'v-11h12v11z';

const TRUSS = 'M10 58L30 24L50 58L70 24L90 58';
const TRIANGLES = picture(bar(`${TRUSS}M30 24H70`, wood.colour) + bar('M-4 58H104', road.colour) + dot(30, 24) + dot(50, 58) + dot(70, 24));

export const INTROS: Intro[] = [
  {
    level: 'wider-gap',
    introduces: [],
    demo: true,
    title: 'Your turn',
    text: 'This gap is longer, so build taller. Lay the road first, then the triangles. Turn on Mirror to do it faster.',
    picture: TRIANGLES,
  },
  {
    level: 'stronger-stuff',
    introduces: ['material:steel'],
    unlock: 'steel',
    title: 'Steel',
    text: "Stronger than wood, but heavier and three times the price. Mix them as you like. It's a long gap, so lay the road first and turn on Mirror.",
    earned: "It's much stronger than wood",
    picture: picture(bar('M8 20Q50 40 92 20', wood.colour) + shape(`M44 25${WEIGHT}`, INK) + bar('M8 58H92', steel.colour) + shape(`M28 53${WEIGHT}M44 53${WEIGHT}M60 53${WEIGHT}`, INK)),
  },
  {
    level: 'soft-ground',
    introduces: ['ground:soil', 'support:lower'],
    early: ['first-crossing', 'wider-gap'], // both have lower supports, and neither needs them
    rings: ['A3', 'A4'],
    title: 'Lower supports',
    text: 'You can build below the road too. These two lower supports can help hold it up.',
    picture: picture(shape('M-2 22H26V80H-2z', '#a9714b') + bar('M27 25L48 42M27 60L70 25', wood.colour) + bar('M24 22H104', road.colour) + dot(48, 42) + shape('M26 53l8 14H18z', INK)),
  },
  {
    level: 'river-crossing',
    introduces: ['pier'],
    rings: ['P1', 'P2', 'P3'],
    title: 'Piers',
    text: 'A pier is a support you can buy: tap its price tag. Buy one or two first, lay the road across them, then build the rest.',
    picture: picture(shape('M-4 48H104V80H-4z', '#37b6e6') + shape('M42 26H58V80H42z', '#c4c4d0') + bar('M-4 24H104', road.colour) + dot(50, 24)),
  },
  {
    level: 'cable-stays',
    introduces: ['material:cable', 'support:high'],
    rings: ['H1', 'H2'],
    unlock: 'cable',
    title: 'Cable',
    text: "A cable can pull, but it can't push. Lay the road, then hang it from the high rock. Mix in other materials to find the best bridge.",
    earned: 'It holds a road up by pulling',
    picture: picture(shape('M-4-4H20V44H28V80H-4z', '#8d8d9b') + bar('M28 50H104', road.colour) + '<path d="M20 8L52 50M20 8L78 50"/>' + dot(20, 8) + dot(52, 50) + dot(78, 50)),
  },
  {
    level: 'heavy-river',
    introduces: ['vehicle:heavy-truck'],
    title: 'The heavy truck',
    text: 'It weighs twice as much as the last one. You can buy as many piers as you can afford.',
    picture: picture(bar('M-4 62H104', road.colour) + shape('M10 14H64V50H10z', '#f5a623') + shape('M66 26H80L90 38V50H66z', '#fff') + [20, 34, 54, 80].map((x) => `<circle cx=${x} cy=51 r=6 fill=${INK} />`).join('')),
  },
  {
    level: 'stone-arch',
    introduces: ['material:masonry'],
    unlock: 'masonry',
    walkthrough: 'stone',
    title: 'Stone',
    text: "Strong when it's squeezed, weak when it's stretched. Build it so that every stone is pushed together.",
    picture: picture(bar('M14 78A36 40 0 0 1 86 78', masonry.colour, 16) + '<path d="M14 78A36 40 0 0 1 86 78" stroke-width=16 stroke-dasharray="2 15"/>' + bar('M-4 20H104', road.colour)),
  },
];

/** Used in a level, and with no introduction yet (AC-M23-01). A test fails if this list is out of date. */
export const WAITING: string[] = ['vehicle:truck', 'vehicle:locomotive', 'vehicle:wagon'];

export const introOf = (levelId: string, intros: readonly Intro[] = INTROS): Intro | null => intros.find((i) => i.level === levelId) ?? null;

/** What passing a level unlocks: the next level's material. `order` is its collection's level IDs. */
export function unlockAfter(levelId: string, order: readonly string[], intros: readonly Intro[] = INTROS): Intro | null {
  const next = introOf(order[order.indexOf(levelId) + 1], intros);
  return next?.unlock ? next : null;
}

/** The level that teaches building below the road: once it's passed, that's no discovery (AC-M23-09). */
export const BELOW_LEVEL = INTROS.find((i) => i.introduces.includes('support:lower'))!.level;

const HOLD = 'Build from here to hold the road up. ';

export const WORDS = {
  unlocked: 'Unlocked',
  tryIt: 'Try it',
  gotIt: 'Got it',
  again: "What's new here?",
  badge: {
    title: "You earned the engineer's badge!",
    first: 'You built it for as little as our engineer did. Every level has a badge: can you match the engineer again?',
    text: 'You matched our engineer: a bridge that holds, for the least money.',
    close: 'Got it',
    next: "See what's new",
  },
  reach: 'Put a joint inside the circle first, then go on from it.',
  discovery: "You're building below the road!",
  pierBought: 'Pier bought. Join your road to its top.',
  soft: { title: 'Soft ground support.', text: `${HOLD}It pulls out if it carries more than {n} kN.` },
  rock: { title: 'Rock support.', text: `${HOLD}It won't pull out.` },
  pier: { title: 'Pier.', text: 'Join your road to its top. To sell it, tap it with Erase.' },
  pierPrice: 'Piers cost more in deeper water.',
  pierSell: 'To sell one, tap it with Erase.',
  /** The Stone arch's three steps (AC-M27-04). The first heading has the "Unlocked" label. */
  stone: [
    { title: '<i>Unlocked</i> Stone', text: "Strong when it's squeezed, weak when it's stretched. Build it so that every stone is pushed together.", control: 'material-masonry' },
    { title: 'Lay road', text: 'Lay road works as before, but some bridges may need shorter road segments than the standard 2 m.', control: 'lay-road' },
    { title: 'Finer grid', text: 'The grid here is finer (0.25 m) to allow more precise placement. You can always switch the grid size.', control: 'grid-size' },
  ],
  demoTitle: 'Three ways to build faster',
  /** `control` is the test ID of the button that a part is about. As by mouse; `demoFor` gives a finger's words. */
  demo: [
    { title: 'Mirror: build both sides at once.', text: 'Press Mirror. Each piece you place appears on the other side too. Press Escape to stop building.', control: 'mirror-toggle' },
    { title: 'Undo: take it back.', text: 'Not what you wanted? Press Undo.', control: 'undo' },
    { title: 'Redo: bring it back.', text: 'Changed your mind? Press Redo.', control: 'redo' },
  ],
  skip: 'Skip',
  back: 'Back',
  playAgain: 'Play again',
  startBuilding: 'Start building',
  next: 'Next',
  offer: { title: 'Want a nudge?', text: 'Press Hint. There are four, and the first two never affect your stars.', close: 'Not now' },
  firstTitle: 'Your first bridge',
  first: [
    { title: 'Lay the road.', text: 'Press Lay road. It goes from bank to bank in one go.', control: 'lay-road' },
    { title: 'Add triangles.', text: 'Pick Wood. Go up from the road and down again, all the way across.', control: 'material-wood' },
    { title: 'Join their tops.', text: 'Now nothing can tip or fold. Press Test to try it.', control: 'test-start' },
  ],
  help: { button: 'Help', build: 'How to build', materials: 'Materials', buttons: 'What the buttons do', demos: 'Demos', play: 'Play', close: 'Close', later: 'Still to come' },
};

/** "What the buttons do", in Help: each button's name, then what it does. */
export const BUTTONS: { title: string; rows: [string, string][] }[] = [
  {
    title: 'Build',
    rows: [
      ['Build', 'Choose where a piece starts, then where it ends'],
      ['Lay road', 'Lays the whole road in one go'],
      ['Mirror', 'Builds both sides at once'],
      ['Select', 'Tap a piece to change its material, or drag a joint to move it'],
    ],
  },
  {
    title: 'Put things right',
    rows: [
      ['Undo', 'Takes back the last thing you did'],
      ['Redo', 'Brings it back again'],
      ['Erase', 'Removes the piece you choose'],
      ['Clear', 'Starts the bridge again. Undo brings it back'],
    ],
  },
  {
    title: 'Check, and get help',
    rows: [
      ['Test', 'Sends the traffic across'],
      ['Force Analysis', 'Shows which pieces work hardest, before you test'],
      ['Hint', 'Four hints. The first two never affect your stars'],
      ['Speed', 'Runs the test in slow motion'],
      ['View', 'Shows the whole scene, or changes the grid'],
    ],
  },
];

/** A line in Help, there once the level that brings it in is open. The picture is that level's card's, unless it has its own. */
export interface HelpTip {
  level: string;
  title: string;
  text: string;
  /** The words for a mouse, where touch's words don't do. */
  mouse?: string;
  picture?: string;
}

const MIRRORED = picture(bar('M8 58L22 26L36 58M64 58L78 26L92 58', wood.colour) + bar('M-4 58H104', road.colour) + dot(22, 26) + dot(78, 26) + '<path d="M50 4V70" stroke-dasharray=5 />');
const ROAD = picture(bar('M-4 44H104', road.colour, 9) + dot(26, 44) + dot(50, 44) + dot(74, 44));

const MOVING = picture('<path d="M20 37H80M50 14V60M29 29L20 37L29 45M71 29L80 37L71 45M41 23L50 14L59 23M41 51L50 60L59 51" />');

/** "How to build", in Help. */
export const BUILD_TIPS: HelpTip[] = [
  { level: 'first-crossing', title: 'Road first', text: 'Lay it from bank to bank, then hold it up', picture: ROAD },
  { level: 'first-crossing', title: 'Triangles', text: "They can't fold. Join their tops too", picture: TRIANGLES },
  { level: 'wider-gap', title: 'Build taller', text: 'Over a longer gap, a taller bridge is stronger', picture: picture(bar('M10 62L30 14L50 62L70 14L90 62M30 14H70', wood.colour) + bar('M-4 62H104', road.colour) + dot(30, 14) + dot(50, 62) + dot(70, 14)) },
  { level: 'wider-gap', title: 'Mirror', text: 'Builds both sides at once', picture: MIRRORED },
  { level: 'stronger-stuff', title: 'Change a piece', text: 'Press Select, tap a piece, then a material. Undo puts it back', picture: picture(bar('M8 60L36 20', wood.colour) + bar('M36 20L64 60', MATERIALS.steel.colour) + bar('M64 60L92 20', wood.colour) + dot(36, 20) + dot(64, 60)) },
  { level: 'soft-ground', title: 'Building below', text: 'Prop the road from lower supports' },
  { level: 'river-crossing', title: 'Piers', text: 'If you want one, tap its price tag. Build up from it. Erase sells it back' },
];
/** It ends How to build, open from the start (M24). Apart from the list above, which is in the order of the levels. */
export const MOVING_TIP: HelpTip = {
  level: 'first-crossing',
  title: 'Moving around',
  text: 'Pinch with two fingers to zoom, and drag them to move. View, then Fit view, shows it all again.',
  mouse: 'Scroll to zoom. Drag with the right button to move. View, then Fit view, shows it all again.',
  picture: MOVING,
};


/** "Materials", in Help. */
export const MATERIAL_TIPS: HelpTip[] = [
  { level: 'first-crossing', title: 'Road', text: 'The only one wheels can roll on', picture: ROAD },
  { level: 'first-crossing', title: 'Wood', text: 'Light and cheap', picture: picture(bar('M8 38H92', wood.colour, 9) + dot(8, 38) + dot(92, 38)) },
  { level: 'stronger-stuff', title: 'Steel', text: 'Much stronger than wood, at three times the price and weight. You can mix them' },
  { level: 'cable-stays', title: 'Cable', text: 'Pulls, but never pushes' },
  { level: 'stone-arch', title: 'Stone', text: "Strong when it's squeezed" },
];

/** "Demos", in Help. */
export type DemoKind = 'first' | 'faster' | 'stone';
export const DEMOS: { kind: DemoKind; title: string; text: string; picture: string }[] = [
  { kind: 'first', title: WORDS.firstTitle, text: 'Road, triangles, and join their tops', picture: TRIANGLES },
  { kind: 'faster', title: WORDS.demoTitle, text: 'Mirror, Undo and Redo', picture: MIRRORED },
];

/** The card for a material you've just earned (AC-M23-25). */
export const earnedWords = ({ title, earned }: Intro) => ({
  title: `Well done! You've unlocked ${title.toLowerCase()}.`,
  text: `${earned ? `${earned}, and it` : 'It'}'s yours from now on. Try it on the next level.`,
});

/** The demo's words by touch: there's no Escape key there. */
export const demoFor = (text: string, pointerType: string): string => (pointerType === 'mouse' ? text : text.replace('Press Escape', 'Tap Cancel').replaceAll('Press', 'Tap'));

/** The words with the buttons and keys they name in bold. */
export const bold = (text: string): string => text.replace(/Mirror|Undo|Redo|Hint|Escape|Cancel|Lay road|Wood|Test/g, '<b>$&</b>');

/** "Tap" as it's written, or "click" for a mouse. */
export const forPointer = (text: string, pointerType: string): string => (pointerType === 'mouse' ? text.replace(/\btap\b/g, 'click').replace(/\bTap\b/g, 'Click') : text);
