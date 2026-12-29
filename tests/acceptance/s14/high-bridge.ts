// A bridge that carries a car on High rocks: the road hung on cables from the two top supports. No imports.
/** Probed 2026-12-29 (npm run probe with a level file): it carries the car, truck, heavy truck and monster truck. */
export function highBridge() {
  const joints: { id: string; x: number; y: number }[] = [];
  const members: { id: string; a: string; b: string; material: string }[] = [];
  const piece = (a: string, b: string, material: string) => members.push({ id: `M${members.length + 1}`, a, b, material });
  let last = 'A1';
  for (let x = 2; x <= 20; x += 2) {
    joints.push({ id: `D${x}`, x, y: 0 });
    piece(last, `D${x}`, 'road');
    last = `D${x}`;
  }
  piece(last, 'A2', 'road');
  for (let x = 2; x <= 20; x += 2) {
    const [top, from] = x <= 11 ? ['A3', 0] : ['A4', 22];
    // A cable is at most 10 m, so a longer run takes a joint half way.
    if (Math.hypot(x - from, 9) <= 10) piece(top, `D${x}`, 'cable');
    else {
      joints.push({ id: `C${x}`, x: Math.round(from + x) / 2, y: 4.5 });
      piece(top, `C${x}`, 'cable');
      piece(`C${x}`, `D${x}`, 'cable');
    }
  }
  return { schemaVersion: 1, joints, members };
}
