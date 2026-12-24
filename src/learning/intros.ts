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
  /** At most 110 characters. */
  text: string;
  /** An SVG without words in it, for a screen reader to skip. */
  picture: string;
  /** The supports or pier places it's about, which get a ring. */
  rings?: string[];
  /** The material it unlocks: "Try it" picks it, and passing the level before says that it's yours. */
  unlock?: MaterialId;
}

const INK = '#1e1b2e';
const picture = (parts: string) => `<svg viewBox="0 0 100 74" aria-hidden=true fill=none stroke=${INK} stroke-width=2.5 stroke-linejoin=round>${parts}</svg>`;
/** A piece: its line in ink, then in its own colour. */
const bar = (d: string, colour: string, width = 5) => `<path d="${d}" stroke-width=${width + 4} /><path d="${d}" stroke=${colour} stroke-width=${width} />`;
const dot = (x: number, y: number) => `<circle cx=${x} cy=${y} r=3.5 fill=#fff />`;
const shape = (d: string, fill: string) => `<path d="${d}" fill=${fill} />`;
const { road, wood, steel, masonry } = MATERIALS;
const WEIGHT = 'v-11h12v11z';

export const INTROS: Intro[] = [
  {
    level: 'stronger-stuff',
    introduces: ['material:steel'],
    unlock: 'steel',
    title: 'Steel',
    text: 'Stronger than wood, but heavier and three times the price. You can mix them in one bridge.',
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
    rings: ['P2'],
    title: 'Piers',
    text: 'A pier is a support you can buy. Tap its price tag, then join your road to its top.',
    picture: picture(shape('M-4 48H104V80H-4z', '#37b6e6') + shape('M42 26H58V80H42z', '#c4c4d0') + bar('M-4 24H104', road.colour) + dot(50, 24)),
  },
  {
    level: 'cable-stays',
    introduces: ['material:cable', 'support:high'],
    rings: ['H1', 'H2'],
    unlock: 'cable',
    title: 'Cable',
    text: "A cable can pull, but it can't push. Use it to hang the road from the high rock.",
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
    title: 'Stone',
    text: "Strong when it's squeezed, weak when it's pulled. Build it so that every stone is pushed together.",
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
  earned: "You've earned a new material. Try it on the next level.",
  discovery: "You're building below the road!",
  pierBought: 'Pier bought. Join your road to its top.',
  soft: { title: 'Soft ground support.', text: `${HOLD}It pulls out if it carries more than {n} kN.` },
  rock: { title: 'Rock support.', text: `${HOLD}It won't pull out.` },
  pier: { title: 'Pier.', text: 'Join your road to its top. To sell it, tap it with Erase.' },
  pierPrice: 'Piers cost more in deeper water.',
  pierSell: 'To sell one, tap it with Erase.',
};

/** "Tap" as it's written, or "click" for a mouse. */
export const forPointer = (text: string, pointerType: string): string => (pointerType === 'mouse' ? text.replace(/\btap\b/g, 'click').replace(/\bTap\b/g, 'Click') : text);
