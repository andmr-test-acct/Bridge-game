// The replay fix's large sandbox design (AC-M19-25 and 27). It imports nothing, so browser tests can use it.
interface PlainDesign {
  schemaVersion: 1;
  joints: { id: string; x: number; y: number }[];
  members: { id: string; a: string; b: string; material: string }[];
}

/**
 * The large sandbox design of docs/ideas/2026-12-long-span-baseline.md ("Method"): 110 joints and 270 members. Columns every 0.5 m from
 * x = 0 to 12, rows at y = 0 to −1.5, and 12 more joints at y = −2. Road along y = 0 from anchor A1 to A2; the rest is steel.
 */
export function largeSandbox(): PlainDesign {
  const joints: PlainDesign['joints'] = [];
  const members: PlainDesign['members'] = [];
  const id = (x: number, y: number): string => (y === 0 && x === 0 ? 'A1' : y === 0 && x === 12 ? 'A2' : `J${x * 2}_${-y * 2}`);
  const joint = (x: number, y: number) => {
    if (!id(x, y).startsWith('A')) joints.push({ id: id(x, y), x, y });
  };
  const member = (x1: number, y1: number, x2: number, y2: number, material = 'steel') => members.push({ id: `M${members.length + 1}`, a: id(x1, y1), b: id(x2, y2), material });
  for (let row = 0; row < 4; row++) {
    const y = row ? -row / 2 : 0;
    for (let i = 0; i <= 24; i++) {
      const x = i / 2;
      joint(x, y);
      if (i < 24) member(x, y, x + 0.5, y, row === 0 ? 'road' : 'steel');
      if (row < 3) member(x, y, x, y - 0.5);
      // One diagonal a panel, falling towards mid-span.
      if (row < 3 && i < 12) member(x, y, x + 0.5, y - 0.5);
      if (row < 3 && i >= 12 && i < 24) member(x + 0.5, y, x, y - 0.5);
    }
  }
  for (let x = 3; x <= 8.5; x += 0.5) {
    joint(x, -2);
    member(x, -1.5, x, -2);
    if (x < 8.5) member(x, -2, x + 0.5, -2);
  }
  for (const [from, to] of [[2.5, 3], [9, 8.5], [3, 3.5], [8.5, 8]]) member(from, -1.5, to, -2);
  return { schemaVersion: 1, joints, members };
}
