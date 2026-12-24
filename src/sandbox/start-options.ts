import type { Remix, Result } from './store';

type Choice = Pick<Remix, 'start'> & Result<Omit<Remix, 'name' | 'start'>>;

// Stub until M22 supplies CampaignView and slice (b) is built.
export function startOptions(_view: unknown, _levelId: string): Result<{ choices: Choice[] }> | undefined {
  return undefined;
}
