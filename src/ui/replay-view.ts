// The replay of the last test (M7): the player plus what it highlights, and its info for the test hook. DOM-free.
import type { Design } from '../core/design';
import type { Vec2, VehicleState } from '../physics/dynamic/vehicles';
import { ReplayPlayer } from '../replay/player';
import type { ReplayMark } from '../replay/run-log';
import { simMemberStyle, SLOW_MOTION, type SimMemberInfo, type TestSession } from './test-session';

export interface ReplayHighlight {
  /** The member that broke first, or null for an anchor pull-out. */
  member: string | null;
  anchor: string | null;
  /** The ringed joints: the member's two ends, or the anchor. */
  joints: string[];
  /** Each vehicle as it was at the moment of failure. */
  ghost: { id: string; wheels: Vec2[] }[];
}

export interface ReplayInfo {
  frame: number;
  frameCount: number;
  time: number;
  resultFrame: number;
  playing: boolean;
  speed: number;
  marks: ReplayMark[];
  members: SimMemberInfo[];
  joints: { id: string; x: number; y: number }[];
  vehicles: { id: string; wheels: Vec2[]; state: VehicleState }[];
  highlight: ReplayHighlight | null;
  banner: string | null;
}

/** The replay clock: the frame's simulated time to two decimals. */
export const replayClockText = (frame: number): string => `${(frame / 60).toFixed(2)} s`;

/** The first-failure highlight, read from a player that stands on the moment of failure (decision 1). */
export function failureHighlight(player: ReplayPlayer, design: Design): ReplayHighlight | null {
  const failure = player.failureMark;
  if (!failure) return null;
  const ends = failure.member ? design.members.find((m) => m.id === failure.member) : undefined;
  return {
    member: failure.member,
    anchor: failure.anchor,
    joints: failure.member ? (ends ? [ends.a, ends.b] : []) : failure.anchor ? [failure.anchor] : [],
    ghost: player.sim.vehicles.map((v) => ({ id: v.id, wheels: v.wheels.map((w) => ({ x: w.x, y: w.y })) })),
  };
}

export class ReplayView {
  readonly player: ReplayPlayer;
  readonly highlight: ReplayHighlight | null;
  readonly banner: string | null;

  /**
   * Opens the replay of a stopped run. After a failure it opens paused at the moment of failure; otherwise at
   * frame 0, playing at the starting speed.
   */
  constructor(session: TestSession, design: Design, banner: string | null, startSpeed: number) {
    this.player = new ReplayPlayer(session.replaySource);
    this.banner = banner;
    if (this.player.failureMark) {
      this.player.jumpToFailure();
      this.highlight = failureHighlight(this.player, design);
    } else {
      this.highlight = null;
      if (startSpeed === SLOW_MOTION) this.player.slowMotion();
      else this.player.play();
    }
  }

  info(): ReplayInfo {
    const p = this.player;
    const sim = p.sim;
    return {
      frame: p.frame,
      frameCount: p.source.frameCount,
      time: p.frame / 60,
      resultFrame: p.source.resultFrame ?? 0,
      playing: p.playing,
      speed: p.speed,
      marks: p.source.marks.map((m) => ({ ...m })),
      members: sim.members.map((id) => simMemberStyle(sim, id)),
      joints: sim.nodes.map((id) => ({ id, ...sim.position(id) })),
      vehicles: sim.vehicles.map((v) => ({ id: v.id, wheels: v.wheels.map((w) => ({ x: w.x, y: w.y })), state: v.state })),
      highlight: this.highlight ? { ...this.highlight, joints: [...this.highlight.joints], ghost: this.highlight.ghost.map((g) => ({ id: g.id, wheels: g.wheels.map((w) => ({ ...w })) })) } : null,
      banner: this.banner,
    };
  }
}
