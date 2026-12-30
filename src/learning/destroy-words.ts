// Every word of Destroy it (S4), in one place. DOM-free. "Stretched", never "pulled", for a piece in tension.
import type { EventKind, EventStrength } from '../core/event-plan';

export const STRENGTHS: readonly EventStrength[] = ['strong', 'severe', 'extreme'];
export const STRENGTH_NAMES: Record<EventStrength, string> = { strong: 'Strong', severe: 'Severe', extreme: 'Extreme' };
export const DISASTER_NAMES: Record<EventKind, string> = { quake: 'Earthquake', monster: 'Monster', rock: 'Rock fall', snow: 'Snowstorm', tornado: 'Tornado' };
/** "Severe earthquake", "Severe monster". */
const what = (s: EventStrength, kind: EventKind) => `${STRENGTH_NAMES[s]} ${kind === 'rock' && s === 'extreme' ? 'meteor' : DISASTER_NAMES[kind].toLowerCase()}`;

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
    s === next ? `${kind === 'rock' && s === 'extreme' ? 'Extreme rock fall' : what(s, kind)} · ${kind === 'snow' ? 'Snowing' : kind === 'rock' ? 'Look out above' : kind === 'monster' ? 'Thumping' : 'Shaking'}` : `Now: ${STRENGTH_NAMES[s]} · Next: ${STRENGTH_NAMES[next]}`,
  waiting: (vehicle: string, kind: EventKind) => `${kind === 'snow' ? 'Snow settled' : kind === 'rock' ? 'Rock fall over' : kind === 'monster' ? 'Monster gone' : 'Shaking stopped'} · Waiting for the ${vehicle} to cross`,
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
  held: (s: EventStrength, kind: EventKind) => `${kind === 'snow' && s === 'extreme' ? 'Extreme avalanche' : what(s, kind)} · Road open.`,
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
