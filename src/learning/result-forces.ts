// The result's one line about forces, and how many pieces the estimate has over their limit (M32). The estimate is Force Analysis's whole
// crossing. After a pass the line is from the test's own peaks. DOM-free.
import type { Design } from '../core/design';
import type { LevelSpec } from '../core/level';
import type { SimResult } from '../physics/dynamic/simulation';
import { analyseDesign } from '../physics/static/analyse';

export interface ResultLine {
  text: string;
  /** "See which in Force Analysis" goes after it. */
  see: boolean;
}

/** What the estimate has over 100%, leaving out only what broke first; null for a bridge that can move. */
export function overLimit(level: LevelSpec, design: Design, broke?: { memberId?: string | null; anchorId?: string | null }) {
  const a = analyseDesign(level, design, { loadCase: 'envelope' });
  if (!a.stable) return null;
  return {
    pieces: Object.entries(a.members).filter(([id, m]) => id !== broke?.memberId && m.utilisation > 1).length,
    supports: Object.entries(a.reactions).filter(([id, q]) => id !== broke?.anchorId && (q.utilisation ?? 0) > 1).length,
  };
}

const percent = (of: Record<string, number>) => Math.round(Math.max(0, ...Object.values(of)) * 100);
const line = (text: string, see = false): ResultLine => ({ text, see });

export function resultLine(level: LevelSpec, design: Design, run: { result: SimResult; supportPeaks: Record<string, number>; passed: boolean }): ResultLine | null {
  const { result, supportPeaks, passed } = run;
  if (result.outcome === 'win') {
    if (!passed) return null; // it cost too much: nothing broke
    const [piece, support] = [percent(result.peakUtilisation), percent(supportPeaks)];
    return line(support > piece ? `Hardest-working support: ${support}% of what it can hold` : `Hardest-working piece: ${piece}% of its limit`);
  }
  const f = result.failure;
  if (!f?.memberId && !f?.anchorId) return null;
  const over = overLimit(level, design, f);
  if (!over) return null;
  if (over.pieces) return line(`${f.memberId ? 'Other' : 'Some'} pieces would probably have broken later.`, true);
  if (over.supports) return line('Another support would probably have given way later.');
  return line(f.memberId ? 'That was probably the only weak spot.' : 'The support was probably the only weak spot.');
}
