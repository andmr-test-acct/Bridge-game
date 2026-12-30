// Force Analysis's strip and the descriptions it gives for individual pieces (M23, AC-M23-64 to 70).
import type { Vec2 } from '../core/geometry';
import type { MemberState } from '../physics/static/solver';

export type ForcesView = 'hard' | 'pull' | 'all';
export const FORCES_VIEWS: readonly ForcesView[] = ['hard', 'pull', 'all'];
export const FORCES_WORDS = {
  name: 'Force Analysis',
  views: ['How hard?', 'Stretched or squeezed?', 'All the forces'],
  close: 'Close',
  test: 'From your test',
  disaster: 'Disaster moment',
  estimate: 'Estimate',
  /** In Destroy it's Edit, where no disaster moment shows (S4, S18): the tag, and how it's read out. */
  leavesOut: ['Without the disaster', 'Estimate, without the disaster.'],
  hardKey: [['near', 'Near its limit', 'var(--near) #e53935'], ['warn', 'Working hard', '#fbc02d'], ['ok', 'Far from its limit', '#43a047']],
  pullKey: [['compression', 'Squeezed', '#c5362f'], ['tension', 'Stretched', '#3f78bb'], ['slack', 'Loose', 'repeating-linear-gradient(90deg,#9e9e9e 0 5px,#0000 0 9px)'], ['near', 'Near its limit', 'var(--near) #a50f15', 'var(--near) #084594']],
};

export interface PieceForce {
  utilisation: number;
  state: MemberState;
}
/** The moment the test recorded, just before the first break. */
export interface Moment {
  members: ReadonlyMap<string, PieceForce>;
  vehicles: { id: string; wheels: Vec2[] }[];
  /** What gave way: a piece or a support. */
  broke: string;
  /** "car": the leading vehicle. */
  vehicle: string;
  /** It's from an earthquake in Destroy it (S4). */
  disaster?: true;
}
export interface ForcePick {
  kind: 'member' | 'anchor';
  id: string;
}
export interface ForcesInfo {
  view: ForcesView;
  source: 'test' | 'disaster' | 'estimate' | null;
  picked: ForcePick | null;
  title: string;
  text: string;
  /** The share the scale points at, or null. */
  share: number | null;
  moving: boolean;
}

export function forcesWords(view: ForcesView, id: string | undefined, piece: PieceForce | null, options: { moment: Moment | null; mouse: boolean; crossing: string; stone: boolean }): [string, string] {
  const { moment, mouse, crossing, stone } = options;
  if (piece?.state === 'slack') return LOOSE;
  if (!piece && id && moment?.broke === id) return ['This support reached its limit', there(moment)];
  if (view === 'pull') {
    if (!piece) return ['Red is squeezed, blue is stretched', 'Neither is a problem in itself. Stripes mean near its limit.'];
    return piece.state === 'compression'
      ? ['This piece is squeezed', 'Its ends are pushed together. Too much, and a long piece bends.']
      : ['This piece is stretched', `Its ends are pulled apart. Too much, and it snaps.${stone ? ' Stone can take only a little of this.' : ''}`];
  }
  if (!piece) return ['How hard is each piece working?', `${mouse ? 'Point at' : 'Tap'} a piece to see.`];
  const how = `<b>${piece.state === 'compression' ? 'squeezed' : 'stretched'}</b>`;
  if (moment && moment.broke === id) return ['This piece reached its limit and broke', `It was being ${how}. ${there(moment)}`];
  const title = `This piece: ${Math.round(piece.utilisation * 100)}% of its limit`;
  if (moment) return [title, `It was being ${how} when the ${moment.members.has(moment.broke) ? 'first piece broke' : 'support gave way'}.`];
  return [title, `It's ${how}. That's ${piece.utilisation > 1 ? 'more than it can take' : 'the most it has to take'} as the ${crossing} across.`];
}
const LOOSE: [string, string] = ['This piece is loose', "It isn't carrying anything here."];
const there = (m: Moment) => (m.vehicles.length ? `The ${m.vehicle} is where it was at that moment.` : 'There was no traffic at that moment.');

/** No joint can be named when slack cables are the reason: they never settle, or the bridge folds only under the vehicle (M24). */
export const SLACK_CABLES = "Some cables go slack, so it can't hold its shape. A cable can only pull: add pieces that can push.";

export const movingWords = (n: number): [string, string] => [
  'This bridge can move, so nothing can be measured yet',
  n === 0 ? SLACK_CABLES : `The ${n === 1 ? 'ringed joint is' : `${n} ringed joints are`} free to swing. Triangles stop a bridge from moving.`,
];
