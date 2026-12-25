// "Help me fix it" (M23, AC-M23-42 to 48): what each step says and marks for a run that didn't pass. It leads you to see what happened and never
// gives the answer: only the piece that broke is marked, and the tips name no piece and no amount. It never reads the level's solution. DOM-free.
import { roadLevel } from '../core/ground';
import { MATERIALS } from '../core/materials';
import { diagnose, type Diagnosis, type DiagnosisInput, type Focus, type SeeItTarget } from './diagnosis';
import { FIX_WORDS as W, ROWS } from './fix-words';

export type FixStep = 'try' | 'where' | 'why' | 'rewatch';
export const FIX_STEPS: readonly FixStep[] = ['try', 'where', 'why', 'rewatch'];

export interface StepWords {
  title: string;
  text: string;
  /** The step's own button, or null. */
  more: string | null;
}

export interface Fix {
  /** The diagnosis behind it; both null when the bridge held and only cost too much. */
  rule: Diagnosis['rule'] | null;
  variant: string | null;
  steps: { try: StepWords; where: StepWords; why: StepWords; rewatch: StepWords | null };
  /** The card that goes to Build, or null after a first fall. */
  note: { title: string; text: string } | null;
  /** What Where outlines. */
  marks: Focus | null;
  /** Under "The physics": what happened, and the textbook version. */
  physics: { what: string; text: string } | null;
  /** Where Open Force Analysis goes. */
  seeIt: SeeItTarget | null;
}

export interface FixInput extends DiagnosisInput {
  /** The result's own sentence. */
  line: string;
  /** It's the second fall in a row, or a later one. */
  again: boolean;
  /** The level has hints. */
  hints: boolean;
}

const step = ([title, text]: readonly [string, string], more: string | null = null): StepWords => ({ title, text, more });

function rowOf(d: Diagnosis, input: FixInput): keyof typeof ROWS {
  const { rule, variant } = d;
  if (rule === 'mechanism') return variant === 'bare-road' ? 'bareRoad' : variant === 'loose-tops' ? 'looseTops' : 'folded';
  if (rule === 'vehicle-left-road') return variant === 'road-end' ? 'roadEnd' : variant === 'not-road' ? 'notRoad' : (variant as 'gap' | 'tilt');
  if (rule === 'vehicle-stalled') return variant as 'slope' | 'step' | 'stuck';
  if (rule === 'anchor-pullout') return 'support';
  if (rule === 'cable-slack-collapse') return 'slack';
  if (rule === 'buckling') return 'piece';
  if (rule === 'bottom-chord-tension' || rule === 'deck-overload') return 'road';
  if (variant === 'stone-pulled') return 'stonePulled';
  if (variant === 'stone-crushed') return 'stoneCrushed';
  if (input.result.failure?.memberId) return 'piece';
  return input.result.reason === 'timeout' ? 'timeout' : 'other';
}

/** A support nothing is joined to (below the road, or high up where there's cable), or a pier not bought. */
function spareSupport({ level, design }: DiagnosisInput): boolean {
  const road = roadLevel(level);
  const cable = level.materials.includes('cable');
  const joined = (id: string) => design.members.some((m) => m.a === id || m.b === id);
  return level.anchors.some((a) => !joined(a.id) && (a.y < road || (a.y > road && cable))) || (level.pierSlots ?? []).some((p) => !design.piers?.includes(p.id));
}

/** What's possible here, joined as "a, b or c". */
function possible(input: DiagnosisInput): string {
  const { level, design, result } = input;
  const what: string[] = [];
  if (result.failure?.material === 'wood' && level.materials.includes('steel')) what.push(W.list.stronger);
  if (level.buildArea.maxY - Math.max(roadLevel(level), ...design.joints.map((j) => j.y)) >= 0.5) what.push(W.list.taller);
  if (spareSupport(input)) what.push(W.list.support);
  return what.length < 2 ? (what[0] ?? W.list.none) : `${what.slice(0, -1).join(', ')} or ${what[what.length - 1]}`;
}

/** It held and cost too much: could any piece (the road aside: wheels need it) be of something cheaper that the level has? */
function budgetFix({ level, design }: FixInput): Fix {
  const cheaper = design.members.some((m) => !MATERIALS[m.material].deck && level.materials.some((id) => !MATERIALS[id].deck && MATERIALS[id].costPerMetre < MATERIALS[m.material].costPerMetre));
  const [title, ifCheaper, ifNot] = W.budget;
  const text = cheaper ? ifCheaper : ifNot;
  return {
    rule: null,
    variant: null,
    steps: { try: step([title, text]), where: step(W.where.budget, W.more.forces), why: step(W.whyBudget), rewatch: null },
    note: { title, text },
    marks: null,
    physics: null,
    // The envelope shows what each piece does at its hardest, so the pale ones really hardly work.
    seeIt: { kind: 'analysis', loadCase: 'envelope', s: null, joint: null, focus: null },
  };
}

export function fixFor(input: FixInput): Fix {
  if (input.result.outcome === 'win') return budgetFix(input);
  const d = diagnose(input);
  const row = rowOf(d, input);
  const [asks, question, tip, advice] = ROWS[row];
  const failure = input.result.failure;

  let text: string = advice.replace('{list}', () => possible(input));
  if (row === 'support' && !spareSupport(input)) text = W.noSupport;
  const first = !input.again;
  const tryThis = first ? step([asks.replace('{line}', () => input.line), question], W.more.where) : step([tip, text], input.hints ? W.more.hint : null);

  // Only the piece that broke is ever marked; for a fall with no broken piece, what shows the problem.
  const focus = d.seeIt.focus && (d.seeIt.focus.ids.length || d.seeIt.focus.from) ? d.seeIt.focus : null;
  const piece = row === 'piece' || row === 'road' || row === 'stonePulled' || row === 'stoneCrushed' || row === 'slack';
  const none = row === 'stuck' || row === 'timeout' || row === 'other';
  const marks: Focus | null = piece && failure?.memberId ? { kind: 'member', ids: [failure.memberId] } : none ? null : focus;
  const where = !marks ? W.where.none : piece ? W.where.piece : marks.kind === 'anchor' ? W.where.support : marks.kind === 'joints' ? W.where.joints : W.where.place;

  return {
    rule: d.rule,
    variant: d.variant,
    steps: {
      try: tryThis,
      where: step(where, d.seeIt.kind === 'analysis' ? W.more.forces : null),
      why: step([d.card.title, d.card.why], W.more.physics),
      rewatch: step([failure?.memberId || failure?.anchorId ? W.rewatch.broke : W.rewatch.happened, W.rewatch.text], W.more.again),
    },
    note: first ? null : { title: tryThis.title, text: tryThis.text },
    marks,
    physics: { what: d.card.what, text: d.card.physics },
    seeIt: d.seeIt,
  };
}
