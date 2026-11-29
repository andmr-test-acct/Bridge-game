// A diagnosis rule: a small module that recognises one failure pattern (M9, Conventions).
import type { Context } from './context';
import type { Card, RuleId, SeeItTarget } from './types';

export interface Rule {
  id: RuleId;
  /** Does this rule explain the run? */
  matches(ctx: Context): boolean;
  /** The variant, for rules that have them (only called after `matches`). */
  variant(ctx: Context): string | null;
  card(ctx: Context): Card;
  seeIt(ctx: Context): SeeItTarget;
}
