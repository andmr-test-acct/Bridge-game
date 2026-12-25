import { test } from 'vitest';
import { DEFAULT_LEVEL } from '../../src/core/level';
import { LEVELS, levelIndex } from '../../src/levels';
import { THUMP } from '../../src/physics/events/monster';
import { DisasterRun } from '../../src/ui/sandbox/disaster-run';
import { starterBridge } from '../../src/sandbox/disaster-copy';
import { Game } from '../../src/game';
import { rulesFor } from '../../src/sandbox/save-format';

export function setup(name: string) {
  const l = name === 'starter' ? null : LEVELS[levelIndex(name)];
  const design = l ? l.reference! : starterBridge().design;
  const base = l ? l : DEFAULT_LEVEL;
  const game = new Game({ ...base, materials: rulesFor(base).materials });
  game.editor.restore(design);
  return { level: game.vehicleLevel, design };
}
export function go(name: string, strength: 'Strong'|'Severe'|'Extreme', aim: number, press: number, traffic = true) {
  const { level, design } = setup(name);
  const run = new DisasterRun(level, design, false, traffic);
  for (let i = 0; i < press; i++) run.step();
  const t0 = run.sim.time;
  run.shake(strength, false, aim);
  let n = 0; while (!run.ending && n++ < 3600) run.step();
  const b = run.sim.breaks;
  return { ending: run.ending, broken: b.length, first: b[0] ? +(b[0].time - t0).toFixed(2) : null, firstId: b[0]?.member ?? b[0]?.anchor, mode: b[0]?.mode, total: design.members.length };
}
test("probe", { timeout: 900000 }, () => {
  const mode = process.env.M ?? 'tune';
  if (mode === 'sweep') {
    for (const name of ['starter', 'first-crossing', 'wider-gap']) {
      const { level, design } = setup(name);
      const run = new DisasterRun(level, design, false, true);
      const laps: number[] = [];
      let last = 0;
      for (let i = 0; i < 3000 && laps.length < 3; i++) { run.step(); if (run.sim.crossings !== last) { last = run.sim.crossings; laps.push(i); } }
      console.log(name, 'laps at frames', laps.join(' '));
      const len = level.road ? level.road.end.x : name === 'first-crossing' ? 8 : 12;
      for (const P of (process.env.P ?? '5,6,7,8,10,12').split(',').map(Number)) {
        THUMP.Severe = P;
        const cells: string[] = [];
        for (let aim = 0; aim <= len; aim += 1) {
          let fell = 0; for (let k = 0; k < 8; k++) if (go(name, 'Severe', aim, 15 + k * 60).broken) fell++;
          cells.push(`${aim}:${fell}${go(name, 'Severe', aim, 15, false).broken ? 'e' : ''}`);
        }
        console.log(name, P, cells.join(' '));
      }
    }
  }
});
