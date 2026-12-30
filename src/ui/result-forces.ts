// The result's line about forces, with "See which in Force Analysis" (M32). Levels only. DOM.
import { unscored, type Game } from '../game';
import { resultLine } from '../learning/result-forces';
import { button, el } from './dom';

/** After a failure the line goes under the banner; after a pass, above the star targets. */
export function mountResultForces(game: Game, banner: HTMLElement, thresholds: HTMLElement): (result: NonNullable<Game['result']>) => void {
  const line = el('p', { 'data-testid': 'result-forces', class: 'result-forces' });
  let shown: unknown = null;
  const see = () => {
    game.leaveResult('back');
    // The estimate of the whole crossing, not the moment it broke.
    game.analysis.setLoadCase('envelope');
    game.openMoment(null);
    game.analysis.setView('hard');
  };
  return (r) => {
    if (shown === r) return;
    shown = r;
    const t = game.test;
    const words = t && !unscored(game.place) ? resultLine(game.vehicleLevel, t.design, { result: t.sim.result(), supportPeaks: t.sim.supportPeaks, passed: r.passed }) : null;
    line.hidden = !words;
    line.textContent = words?.text ?? '';
    if (words?.see) line.append(' ', button('result-see-forces', 'See which in Force Analysis', see));
    if (r.passed) thresholds.before(line);
    else banner.after(line);
  };
}
