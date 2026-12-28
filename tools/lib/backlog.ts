// The backlog board's cards as a Markdown page (docs/BACKLOG.md). Pure: text in, text out.
interface Card {
  id: string;
  title: string;
  cat: string;
  stage: string;
  type: string;
  owner?: string;
  size?: string;
  rank: number;
  deps?: string[];
  note?: string;
  suggest?: string;
  link?: string;
}

const STAGES: Record<string, string> = { now: 'Now', waiting: 'Waiting on you', next: 'Next', later: 'Later', inbox: 'Inbox (not agreed yet)', done: 'Done' };
const CATEGORIES: Record<string, string> = {
  explore: 'Exploration', understand: 'Understand', experiment: 'Experiment', enjoy: 'Enjoy', ux: 'UI/UX', eng: 'Architecture & engineering',
};
const OWNERS: Record<string, string> = { campaign: 'Campaign', sandbox: 'Sandbox' };
const SIZES: Record<string, string> = { S: 'Small', M: 'Medium', L: 'Large' };
const cell = (s: string) => s.replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();

/** The cards in a saved `db_list` answer: one JSON object per line, `{ id, data }`. Other lines are skipped. */
export function parseCards(text: string): Card[] {
  return text.split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l) as { id?: string; data?: Card })
    .flatMap(({ id, data }) => (id && data?.title ? [{ ...data, id }] : []));
}

export function backlogPage(cards: readonly Card[], date: string): string {
  const unknown = cards.find((c) => !(c.stage in STAGES) || !(c.cat in CATEGORIES));
  if (unknown) throw new Error(`${unknown.id} has an unknown stage or category: ${unknown.stage}, ${unknown.cat}`);
  const parts = Object.entries(STAGES).map(([stage, name]) => {
    const rows = cards.filter((c) => c.stage === stage).sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id)).map((c) => {
      const notes = [c.note, c.deps?.length && `Waits for ${c.deps.join(', ')}.`, c.suggest && `Suggestion: ${c.suggest}`, c.link && `[Link](${c.link})`];
      return `| ${c.id} | ${cell(c.title)} | ${CATEGORIES[c.cat]} | ${c.type} | ${OWNERS[c.owner ?? ''] ?? ''} | ${SIZES[c.size ?? ''] ?? ''} | ${cell(notes.filter(Boolean).join(' '))} |`;
    });
    return `## ${name} (${rows.length})\n\n${rows.length ? `| Card | What | Category | Type | Owner | Size | Notes |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}` : 'Nothing here.'}\n`;
  });
  return `# Backlog: a copy from ${date}\n\n**A copy, not the live list.** The live backlog is the board (link in \`CLAUDE.md\`, "The backlog"). Don't edit this page: change the board, then run \`npm run backlog:copy\`. Within a stage, the top row comes first.\n\n${parts.join('\n')}`;
}
