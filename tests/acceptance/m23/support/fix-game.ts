// What "Help me fix it" adds to the game, for M23's logic tests. The contract is in fix-game.test.ts's header.
import type { Focus } from '../../../../src/learning/diagnosis';
import type { Slice2Game } from './game';
import type { Step } from './fix';

export interface StepWords {
  title: string;
  text: string;
  more: string | null;
}
export interface FixInfo {
  rule: string | null;
  variant: string | null;
  steps: { try: StepWords; where: StepWords; why: StepWords; rewatch: StepWords | null };
  note: { title: string; text: string } | null;
  marks: Focus | null;
  physics: { what: string; text: string } | null;
}
export type FixGame = Slice2Game & {
  readonly canFix: boolean;
  readonly fix: FixInfo | null;
  readonly fixStep: Step | null;
  readonly fixPhysics: boolean;
  showFix(step?: Step): void;
  closeFix(): void;
  fixBack(): void;
  fixMore(): void;
  readonly fixNote: { title: string; text: string } | null;
  closeFixNote(): void;
};
