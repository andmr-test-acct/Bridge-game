// Setting a level file's budget, stars and calibration without touching anything else in it (M10, AC-M10-11): the
// text of every other top-level key stays exactly as it was. Works on the 2-space layout JSON.stringify(_, null, 2) writes.

interface Block {
  key: string;
  lines: string[];
}

export interface CalibrationWrite {
  budget: number;
  stars: { two: number; three: number };
  calibration: unknown;
}

const KEY = /^ {2}"([^"]+)":/;

/** Indent every line of a multi-line JSON text after the first by `n` spaces. */
const indent = (text: string, n: number) => text.split('\n').map((l, i) => (i === 0 ? l : ' '.repeat(n) + l)).join('\n');

/** A top-level `"key": value` block, as the lines it should occupy. */
function render(key: string, value: unknown): string[] {
  return `  ${JSON.stringify(key)}: ${indent(JSON.stringify(value, null, 2), 2)}`.split('\n');
}

export function rewriteLevelFile(text: string, set: CalibrationWrite): string {
  const lines = text.split('\n');
  const first = lines.findIndex((l) => KEY.test(l));
  if (!lines[0].startsWith('{') || first < 0) throw new Error("the level file isn't in the 2-space layout this tool can rewrite");
  // The closing brace: the last line that is just "}".
  let close = lines.length - 1;
  while (close > 0 && lines[close].trim() !== '}') close--;
  if (close <= first) throw new Error("the level file isn't in the 2-space layout this tool can rewrite");

  const head = lines.slice(0, first);
  const tail = lines.slice(close);
  const blocks: Block[] = [];
  for (const line of lines.slice(first, close)) {
    const m = KEY.exec(line);
    if (m) blocks.push({ key: m[1], lines: [line] });
    else blocks[blocks.length - 1].lines.push(line);
  }

  // Each block ends with a comma except the last; work with the comma separately.
  const bare = (b: Block): string[] => b.lines.map((l, i, all) => (i === all.length - 1 ? l.replace(/,$/, '') : l));
  const out: { key: string; lines: string[] }[] = blocks.map((b) => ({ key: b.key, lines: bare(b) }));
  const replace = (key: string, value: unknown) => {
    const i = out.findIndex((b) => b.key === key);
    if (i >= 0) out[i].lines = render(key, value);
    return i >= 0;
  };
  if (!replace('budget', set.budget)) throw new Error('the level file has no budget to replace');
  if (!replace('stars', set.stars)) throw new Error('the level file has no stars to replace');
  if (!replace('calibration', set.calibration)) {
    const at = out.findIndex((b) => b.key === 'stars');
    out.splice(at + 1, 0, { key: 'calibration', lines: render('calibration', set.calibration) });
  }

  const body = out.flatMap((b, i) => b.lines.map((l, j, all) => (i < out.length - 1 && j === all.length - 1 ? `${l},` : l)));
  const result = [...head, ...body, ...tail].join('\n');

  // Guard: the result is JSON, with the three keys set and every other key unchanged.
  const before = JSON.parse(text) as Record<string, unknown>;
  const after = JSON.parse(result) as Record<string, unknown>;
  for (const k of Object.keys(before)) {
    if (k === 'budget' || k === 'stars' || k === 'calibration') continue;
    if (JSON.stringify(before[k]) !== JSON.stringify(after[k])) throw new Error(`rewriting the file would change "${k}"`);
  }
  if (after.budget !== set.budget || JSON.stringify(after.stars) !== JSON.stringify(set.stars)) throw new Error('the rewrite did not set the budget and stars');
  return result;
}
