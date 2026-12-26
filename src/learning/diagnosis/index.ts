// The diagnosis engine (M9, REQUIREMENTS §9.1): a fixed list of rules, tried in priority order. DOM-free, offline,
// deterministic: the same failure always gets the same card.
import { buildContext } from './context';
import type { Rule } from './rule';
import { anchorPullout } from './rules/anchor-pullout';
import { bottomChordTension } from './rules/bottom-chord-tension';
import { buckling } from './rules/buckling';
import { cableSlackCollapse } from './rules/cable-slack-collapse';
import { deckOverload } from './rules/deck-overload';
import { generic } from './rules/generic';
import { mechanism } from './rules/mechanism';
import { vehicleLeftRoad } from './rules/vehicle-left-road';
import { vehicleStalled } from './rules/vehicle-stalled';
import { eventWhy } from './shared';
import type { Diagnosis, DiagnosisInput } from './types';

export type { Card, Diagnosis, DiagnosisInput, Focus, RuleId, SeeItTarget } from './types';
export type { Rule } from './rule';

/** In priority order (AC-M9-09). */
export const RULES: Rule[] = [mechanism, vehicleLeftRoad, anchorPullout, cableSlackCollapse, buckling, bottomChordTension, deckOverload, vehicleStalled, generic];

/**
 * Explain a stopped run: the first rule that matches gives the card, its variant and where See it goes. The input is
 * a `DiagnosisInput`; the loose overload lets callers (and tests) hand over loosely typed data.
 */
export function diagnose(input: DiagnosisInput): Diagnosis;
export function diagnose(input: unknown): Diagnosis;
export function diagnose(raw: unknown): Diagnosis {
  const ctx = buildContext(raw as DiagnosisInput);
  const rule = RULES.find((r) => r.matches(ctx)) ?? generic;
  const d: Diagnosis = { rule: rule.id, variant: rule.variant(ctx), card: rule.card(ctx), seeIt: rule.seeIt(ctx) };
  if (ctx.during) {
    // Before any disaster only ordinary loads have acted, so the rule's own explanation stands.
    if (!ctx.result.event?.before) d.card = { ...d.card, why: eventWhy(ctx), physics: eventWhy(ctx) };
    if (d.seeIt.kind === 'analysis') d.seeIt = { ...d.seeIt, disaster: true };
  }
  return d;
}
