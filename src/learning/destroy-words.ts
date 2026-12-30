// Every word of Destroy it (S4), in one place. DOM-free. "Stretched", never "pulled", for a piece in tension.
import type { EventKind, EventStrength } from '../core/event-plan';

export const STRENGTHS: readonly EventStrength[] = ['strong', 'severe', 'extreme'];
export const STRENGTH_NAMES: Record<EventStrength, string> = { strong: 'Strong', severe: 'Severe', extreme: 'Extreme' };
export const DISASTER_NAMES: Record<EventKind, string> = { quake: 'Earthquake', monster: 'Monster', rock: 'Rock fall', snow: 'Snowstorm', tornado: 'Tornado' };
/** "Severe earthquake", "Severe monster". */
const what = (s: EventStrength, kind: EventKind) => `${STRENGTH_NAMES[s]} ${kind === 'rock' && s === 'extreme' ? 'meteor' : DISASTER_NAMES[kind].toLowerCase()}`;

// S19: the cards name the disasters since the bridge was whole.
export interface Press { kind: EventKind; strength: EventStrength }
/** "severe earthquake", "extreme avalanche". */
const one = ({ kind, strength }: Press) => (kind === 'snow' && strength === 'extreme' ? 'extreme avalanche' : what(strength, kind).toLowerCase());
const many = (p: Press) => one(p) + (p.kind === 'tornado' ? 'es' : 's');
const a = (p: Press) => (p.strength === 'extreme' ? 'an' : 'a');
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const alike = (p: Press[]) => p.every((b) => one(b) === one(p[0]));
const nth = (n: number) => ['first', 'second', 'third'][n - 1] ?? n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
/** The end card: the last disaster, and what came before it. */
export function story(p: Press[]): string {
  const before = p.length - 1, name = capital(one(p[before]));
  if (!before) return name;
  if (alike(p)) return `${name}, ${p.length} in a row`;
  return `${name}, after ${before === 1 ? `${a(p[0])} ${one(p[0])}` : `${before} other disasters`}`;
}
/** Why did it break?: which disaster broke something first (`i`, from 0), when it wasn't the last. */
export function brokeLine(p: Press[], i: number): string | null {
  const last = p[p.length - 1], name = one(p[i]);
  if (i === p.length - 1) return null;
  if (alike(p)) return `That was in the ${nth(i + 1)} of ${p.length} ${many(last)}.`;
  if (name === one(last)) return `That was in an earlier ${name}.`;
  return `That was in ${p.filter((b) => one(b) === name).length > 1 ? a(p[i]) : 'the'} ${name}, before the ${one(last)}.`;
}
/** Why did it break?: the disasters in order, short. */
export function order(p: Press[]): string {
  const first = capital(one(p[0]));
  if (p.length === 1) return first;
  if (alike(p)) return `${p.length} ${many(p[0])}`;
  return `${first}, then ${p.length === 2 ? one(p[1]) : `${p.length - 1} more disasters`}`;
}

export const DESTROY_WORDS = {
  name: 'Destroy it',
  scene: 'Bridge in the earthquake',
  back: 'Back',
  menu: 'Menu',
  copy: 'Temporary copy',
  leave: (name: string) => 'You changed ' + (name === 'Starter bridge' ? 'the starter bridge' : name) + " and haven't saved it.",
  save: 'Saves as you edit',
  choose: 'Choose a disaster',
  disaster: (kind: EventKind) => `Disaster: ${DISASTER_NAMES[kind]}`,
  monsterScene: 'Bridge and the monster',
  rockScene: 'Bridge and the rock fall',
  tornadoScene: 'Bridge and the tornado',
  tornadoResult: 'Tornado result',
  twist: 'Twist it!',
  twistAgain: 'Twist again',
  took: (vehicle: string) => `The tornado took ${vehicle}`,
  takenEnding: (extreme: boolean, vehicle: string) => `${extreme ? 'It held at Extreme' : 'Your bridge held'}, but ${vehicle} didn't!`,
  watchFlight: 'Watch it fly',
  snowScene: 'Bridge in the snow',
  aim: 'Aim',
  aimLabel: 'Where the monster thumps',
  rockAimLabel: 'Where the rocks fall',
  aimAt: (at: number, of: number) => `${at} of ${of} metres along the road`,
  aiming: 'Aiming',
  random: 'Random',
  randomName: 'Random spot',
  shake: 'Shake it!',
  again: 'Shake again',
  drop: 'Drop the rocks!',
  dropAgain: 'More rocks',
  snow: 'Let it snow!',
  snowAgain: 'More snow',
  snowShort: 'Snow!',
  snowName: 'Snow! Let it snow',
  dropShort: 'Drop it!',
  dropName: 'Drop it! Drop the rocks',
  call: 'Call the monster!',
  callAgain: 'Call it again',
  /** Where the dock or the toolbar has no room for the full words. */
  callShort: 'Call it!',
  callName: 'Call it! Call the monster',
  traffic: 'Traffic',
  edit: 'Edit',
  restore: 'Reset',
  done: 'Back to Destroy it',
  skip: 'Skip',
  nextStill: 'Next still',
  ready: (s: EventStrength, kind: EventKind) => `Ready · ${kind === 'rock' && s === 'extreme' ? 'Extreme rock fall' : what(s, kind)}`,
  shaking: (s: EventStrength, next: EventStrength, kind: EventKind) =>
    s === next ? `${kind === 'rock' && s === 'extreme' ? 'Extreme rock fall' : what(s, kind)} · ${kind === 'tornado' ? 'Here it comes' : kind === 'snow' ? 'Snowing' : kind === 'rock' ? 'Look out above' : kind === 'monster' ? 'Thumping' : 'Shaking'}` : `Now: ${STRENGTH_NAMES[s]} · Next: ${STRENGTH_NAMES[next]}`,
  waiting: (vehicle: string, kind: EventKind) => `${kind === 'tornado' ? 'Tornado gone' : kind === 'snow' ? 'Snow settled' : kind === 'rock' ? 'Rock fall over' : kind === 'monster' ? 'Monster gone' : 'Shaking stopped'} · Waiting for the ${vehicle} to cross`,
  trafficOff: 'Traffic off. A quake does much less to an empty road.',
  /** The monster hits an empty road just as hard. */
  trafficOffMonster: 'Traffic off.',
  firstBreak: (line: string) => `First break: ${line}`,
  replay: (line: string) => `Replay${line && ` · ${line}`}`,
  closest: (piece: string, share: number) => `Closest call: ${piece[0].toLowerCase()}${piece.slice(1)} at ${Math.round(share * 100)}%`,
  still: (n: number) => `Still ${n} of 3`,
  endings: {
    fell: 'Down it came!',
    cut: 'The road is cut',
    damaged: 'Still standing, but damaged',
    held: 'Your bridge held!',
    'held-extreme': 'It held at Extreme!',
  },
  tally: ({ broken, pieces, loose }: { broken: number; pieces: number; loose: number }) =>
    `${broken} of ${pieces} pieces broke. ${loose ? `${loose} support${loose > 1 ? 's' : ''}` : 'No supports'} came loose.`,
  held: (p: Press[]) => `${story(p)} · Road open.`,
  wasOff: 'Traffic was off.',
  watch: 'Watch again',
  watchClosest: 'Watch the closest call',
  why: 'Why did it break?',
  seeIt: 'See it',
  instant: "It broke as the shaking began, so there's no disaster moment to show. See it shows the estimate.",
  /** The first break came before what you called reached the bridge (S13). */
  before: { monster: 'It broke before the monster thumped it.', rock: 'It broke before the first rock landed.', meteor: 'It broke before the meteor landed.', tornado: 'It broke before the tornado reached the bridge.' },
  /** The first break came less than 1 s after the first call, and that was snow (S10). */
  early: 'It broke before much snow had landed.',
  instantCalled: "It broke at once, so there's no disaster moment to show. See it shows the estimate.",
  stronger: (s: EventStrength) => `Try ${STRENGTH_NAMES[s]}`,
  heavier: (vehicle: string) => `Try a ${vehicle.replace('-', ' ')}`,
  smash: 'Now try to smash the starter bridge',
  change: 'Change bridge',
  shelf: 'Choose a bridge',
  cancel: 'Cancel',
  noSaves: 'Bridges you save in the Sandbox appear here.',
  leftOut: (n: number, why: string) => `Not shown: ${n}. ${why}`,
};
