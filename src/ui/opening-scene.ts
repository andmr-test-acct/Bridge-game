// The opening's picture (M20c1, AC-M20-04): sky, mountains, water, three bridges and a truck, as one SVG string of the
// window's size. Ported from docs/design/mockups/m20c-src/scene.js (always Morning, with the whole collage). Drawn in code:
// no image, font or request. `data-part` groups mark the solid parts, which buttons keep clear of.

type Pt = number[];

const INK = '#1e1b2e';
const SHADE = '#1272b4';
const ROCK = ['#eeb389', '#d98f68', '#b96d4c', '#985339'];
const GRASS = ['#8ee35e', '#57c144', '#3b9a3c'];
const LEAF = ['#8fdc58', '#58b84f', '#379048'];
const PINE = ['#46b56a', '#2b8a52', '#1f6f45'];
const STONE = ['#f4e2bd', '#e3c998', '#bf9c69'];
const FAR = ['#86c793', '#5aa974', '#3f9560'];
const RANGE = [['#b9c6ee', '#a3b1e0'], ['#9fb0e2', '#8799d2']];
const TRUNK = '#7a4a2a';

export function openingScene(W: number, H: number): string {
  const s = Math.min(H / 768, W / 1100);
  const L: string[] = [];
  let seed = 7;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const r = (n: number) => Math.round(n * 10) / 10;
  const pts = (a: Pt[]) => a.map((q) => r(q[0]) + ' ' + r(q[1])).join('L');
  const path = (d: string, f: string, w = 0, x = '') => L.push(`<path d="${d}" fill="${f}"${w ? ` stroke="${INK}" stroke-width="${r(w * s)}" stroke-linejoin="round"` : ''}${x}/>`);
  const poly = (a: Pt[], f: string, w?: number, x?: string) => path(`M${pts(a)}Z`, f, w, x);
  const faint = (a: number) => ` opacity="${a}"`;
  const at = (X: number, Y: number, a: Pt[], z = s) => a.map((q) => [X + q[0] * z, Y + q[1] * z]);
  const line = (a: Pt[], c: string, w: number, x = '') => L.push(`<path d="M${pts(a)}" fill="none" stroke="${c}" stroke-width="${r(w * s)}" stroke-linecap="round" stroke-linejoin="round"${x}/>`);
  const beam = (a: Pt[], c: string, w: number, hi?: string) => {
    line(a, INK, w + 5);
    line(a, c, w);
    if (hi) line(a.map((q) => [q[0], q[1] - w * 0.22 * s]), hi, w * 0.22);
  };
  const dot = (x: number, y: number, q: number, f: string, w = 0) => L.push(`<circle cx="${r(x)}" cy="${r(y)}" r="${r(q * s)}" fill="${f}"${w ? ` stroke="${INK}" stroke-width="${r(w * s)}"` : ''}/>`);
  const part = (name: string, draw: () => void) => {
    L.push(`<g data-part="${name}">`);
    draw();
    L.push('</g>');
  };
  const grad = (id: string, a: string, b: string) => `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const road = (a: number, b: number, y: number, w: number) =>
    part('deck', () => {
      beam([[a, y], [b, y]], '#3b3f4c', w);
      line([[a + 14 * s, y], [b, y]], '#fff', w * 0.14, ` stroke-dasharray="${r(w * 0.9 * s)} ${r(w * 0.75 * s)}"`);
    });
  // A blob of leaves: outlined circles, then a mid tone, then lit tops towards the sun.
  const blob = (x: number, y: number, z: number, c: string[]) => {
    for (const [f, dx, dy, g] of [[INK, 0, 0, 3.5 / z], [c[2], 0, 0, 0], [c[1], 2, -4, -4], [c[0], 7, -9, -11]] as const)
      for (const q of [[-24, 0, 20], [22, 2, 18], [0, -18, 24], [-2, 2, 20]]) if (q[2] + g > 2) dot(x + (q[0] + dx) * z * s, y + (q[1] + dy) * z * s, (q[2] + g) * z, f);
  };
  const tree = (x: number, y: number, z: number) => {
    beam([[x, y], [x, y - 34 * z * s]], TRUNK, 7 * z);
    blob(x, y - 52 * z * s, z, LEAF);
  };
  const pine = (x: number, y: number, z: number) => {
    beam([[x, y], [x, y - 14 * z * s]], TRUNK, 7 * z);
    for (let j = 0; j < 3; j++) {
      const w = 27 - j * 6;
      const b = -10 - j * 20;
      const t = b - 36 + j * 2;
      const tier = (a: Pt[], f: string, o?: number) => poly(at(x, y, a, z * s), f, o);
      tier([[-w, b], [0, t], [w, b], [w * 0.45, b + 5], [0, b + 1], [-w * 0.5, b + 5]], PINE[1], 3);
      tier([[0, t + 3], [w - 4, b - 1], [w * 0.45, b + 2], [w * 0.12, b - 9]], PINE[0]);
      tier([[-w + 5, b - 1], [-w * 0.5, b + 2], [-w * 0.2, b - 5], [-w * 0.35, b - 12]], PINE[2]);
    }
  };
  // A faceted cliff: a jittered grid of triangles, lit from the right, then the grass over its edge.
  const cliff = (x0: number, x1: number, y: number, b: number, fl: number, fr: number) =>
    part('cliff', () => {
      const nx = Math.max(2, Math.round((x1 - x0) / (38 * s)));
      const ny = 5;
      const g: Pt[][] = [];
      for (let j = 0; j <= ny; j++) {
        const v = j / ny;
        const e = Math.pow(v, 1.4);
        const a = x0 - fl * s * e;
        const c = x1 + fr * s * e;
        g.push(Array.from({ length: nx + 1 }, (_, i) => [a + (c - a) * (i / nx) + (i ? (R() - 0.5) * 22 : (R() - 0.3) * 10) * s * (j ? 1 : 0), y + (b - y) * v + (j && j < ny ? (R() - 0.5) * 16 * s : 0)]));
      }
      const edge = [...g[0], ...g.slice(1).map((q) => q[nx]), ...g[ny].slice(0, nx).reverse(), ...g.slice(1, ny).map((q) => q[0]).reverse()];
      poly(edge, ROCK[1], 4.5);
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const q = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]];
          const u = (i + 0.5) / nx;
          for (const t of [[0, 1, 3], [1, 2, 3]]) {
            const f = ROCK[Math.max(0, Math.min(3, Math.round(2.3 - u * 1.9 + (j / ny) * 0.9 + (R() - 0.5) * 1.7)))];
            poly(t.map((n) => q[n]), f, 0, ` stroke="${f}" stroke-width=".7"`);
          }
        }
      poly(edge, 'none', 4.5);
      for (let i = 1; i < nx; i++) line([g[1][i], g[2][i], g[3][i]].map((q) => [q[0], q[1] + 4 * s]), ROCK[3], 2.5);
      const n = Math.max(4, Math.round((x1 - x0) / (17 * s)));
      const l = x0 - 8 * s;
      const w = x1 - x0 + 16 * s;
      const lip = (d: number) => [[l, y - 9 * s], [l + w, y - 9 * s], ...Array.from({ length: n + 1 }, (_, i) => [l + w * (1 - i / n), y + (i % 2 ? 19 : 7) * d * s])];
      poly(lip(1.45), ROCK[3], 0, faint(0.55));
      poly(lip(1), GRASS[1], 4);
      poly([[l + 4 * s, y - 7 * s], [l + w - 4 * s, y - 7 * s], [l + w - 4 * s, y], [l + 4 * s, y - s]], GRASS[0]);
    });
  const boulder = (x: number, y: number, z: number) => {
    const face = (a: Pt[], f: string, o?: number) => poly(at(x, y, a, z * s), f, o);
    face([[-30, 0], [-24, -18], [-6, -28], [16, -23], [30, 0]], ROCK[1], 3.5);
    face([[-6, -26], [15, -21], [27, -2], [6, -10]], ROCK[0]);
    face([[-27, -2], [-22, -17], [-8, -12], [-4, -2]], ROCK[2]);
  };
  // Under a cliff at the water line: a soft reflection and a line of foam.
  const shore = (a: number, b: number, y: number) => {
    poly([[a, y], [b, y], [b - 16 * s, y + 24 * s], [b - 34 * s, y + 20 * s], [a + (b - a) * 0.5, y + 42 * s], [a + 20 * s, y + 22 * s]], SHADE, 0, faint(0.28));
    line([[a - 12 * s, y + s], [a + (b - a) * 0.3, y + 4 * s], [a + (b - a) * 0.7, y + s], [b + 14 * s, y + 3 * s]], '#eafcff', 7);
  };
  const wheel = (x: number, y: number, q: number, hub: number) => {
    dot(x, y, q, INK);
    dot(x, y, hub, '#e8e6f0');
  };
  const car = (X: number, Y: number) => {
    const body = (a: Pt[], f: string, o?: number) => poly(at(X, Y, a), f, o);
    body([[-44, -8], [-42, -26], [-26, -29], [-14, -47], [18, -47], [32, -28], [46, -24], [47, -8]], '#ec4899', 4);
    body([[-41, -10], [-41, -16], [45, -16], [45, -10]], '#fff4e0');
    body([[-20, -29], [-11, -42], [0, -42], [0, -29]], '#a5e8ff', 2.5);
    body([[5, -42], [15, -42], [25, -29], [5, -29]], '#a5e8ff', 2.5);
    for (const q of [-25, 27]) wheel(X + q * s, Y - 6 * s, 10, 4.5);
  };

  // ---- Sky, mountains, hills ----
  path(`M0 0H${W}V${H}H0Z`, 'url(#os)');
  const sx = W * 0.8;
  const sy = H * 0.15;
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7;
    const q = (i % 2 ? 122 : 158) * s;
    poly([[sx, sy], [sx + Math.cos(a - 0.09) * q, sy + Math.sin(a - 0.09) * q], [sx + Math.cos(a + 0.09) * q, sy + Math.sin(a + 0.09) * q]], '#fff3b8', 0, faint(0.5));
  }
  dot(sx, sy, 66, '#fff3b8');
  dot(sx, sy, 52, '#ffe98a');
  for (const [x, y, z] of [[0.1, 0.1, 1.25], [0.27, 0.2, 0.7], [0.94, 0.09, 1.1], [0.69, 0.29, 0.6]]) {
    poly(at(W * x, H * y, [[-80, 18], [-70, -6], [-42, -14], [-24, -38], [8, -44], [30, -24], [58, -22], [84, 6], [78, 20]], z * s), '#fff');
    poly(at(W * x, H * y, [[-80, 18], [-52, 2], [-20, 10], [6, -2], [40, 8], [78, 20]], z * s), '#d5e9f7');
  }
  for (const [x, h, w, c] of [[0.04, 200, 260, 0], [0.44, 185, 260, 0], [0.68, 200, 240, 0], [0.2, 265, 290, 1], [0.56, 130, 200, 1], [0.87, 285, 320, 1]]) {
    const t = -h;
    const peak = (a: Pt[], f: string) => poly(at(W * x, H * 0.6, a), f);
    peak([[-w, 0], [-w * 0.6, t * 0.42], [-w * 0.42, t * 0.5], [0, t], [w * 0.36, t * 0.6], [w * 0.5, t * 0.56], [w, 0]], RANGE[c][0]);
    peak([[-w, 0], [-w * 0.6, t * 0.42], [-w * 0.42, t * 0.5], [0, t], [w * 0.05, t * 0.7], [-w * 0.1, t * 0.5], [w * 0.02, t * 0.25], [-w * 0.12, 0]], RANGE[c][1]);
    peak([[0, t], [-w * 0.2, t * 0.76], [-w * 0.1, t * 0.8], [-w * 0.05, t * 0.7], [w * 0.05, t * 0.79], [w * 0.11, t * 0.72], [w * 0.15, t * 0.84]], '#fff');
    peak([[0, t], [-w * 0.2, t * 0.76], [-w * 0.1, t * 0.8], [-w * 0.05, t * 0.7], [w * 0.03, t * 0.78]], '#dfe8fa');
  }
  path(`M0 ${r(H * 0.38)}H${W}V${r(H * 0.62)}H0Z`, 'url(#oh)');
  const hy = (i: number, y: number, a: number, f: number) => y - (Math.sin(i * 0.9 + f) * a + Math.sin(i * 0.37 + 1 + f) * a * 1.3) * s;
  const ridge = (y: number, a: number, f: number) => Array.from({ length: 25 }, (_, i) => [(W * i) / 24, hy(i, H * y, a, f)]);
  [[0.545, 13, 0, 40, 0.6], [0.585, 9, 2, 30, 0.95]].forEach(([y, a, f, n, z], j) => {
    for (let i = 0; i < n; i++) {
      const t = R() * 24;
      const x = (W * t) / 24;
      const Y = hy(t, H * y, a, f) + 5 * s;
      const q = (0.75 + R() * 0.5) * z;
      for (let m = 0; m < 3; m++) poly(at(x, Y, [[-17 + m * 4, -m * 13], [0, -30 - m * 13], [17 - m * 4, -m * 13]], q * s), FAR[j]);
      poly(at(x, Y, [[0, 0], [-17, 0], [0, -56]], q * s), FAR[j + 1], 0, faint(0.45));
    }
    path(`M0 ${H}L${pts(ridge(y, a, f))}L${W} ${H}Z`, ['#a5dba0', '#7fcb80'][j]);
  });
  line(ridge(0.585, 9, 2).map((q) => [q[0], q[1] + 14 * s]), '#a5dba0', 5, faint(0.5));
  // ---- Water ----
  path(`M0 ${r(H * 0.62)}H${W}V${H}H0Z`, 'url(#ow)');
  path(`M0 ${r(H * 0.62)}H${W}v${r(9 * s)}H0Z`, SHADE, 0, faint(0.3));
  for (let i = 0; i < 40; i++) {
    const y = R();
    const z = (12 + R() * 46) * s * (0.5 + y);
    path(`M${r(W * R())} ${r(H * (0.645 + y * 0.35))}h${r(z)}l${r(-z * 0.3)} ${r((2 + 2 * y) * s)}Z`, '#eafcff', 0, faint(0.7));
  }

  const y = H * 0.43;
  const b = H * 0.68;
  const inner = Math.min(W / 2 - 178 * s, 500 * s);
  // ---- Left: a small bridge you could build ----
  {
    const x0 = inner * 0.25;
    const x1 = inner * 0.71;
    const x2 = inner * 0.93;
    cliff(-14, x0, y, b, 0, 26);
    cliff(x1, x2, y, b, 20, 16);
    shore(0, x0 + 22 * s, b);
    shore(x1 - 18 * s, x2 + 14 * s, b);
    for (const q of [0.33, 0.67]) {
      const X = x0 + (x1 - x0) * q;
      poly([[X - 12 * s, y], [X + 12 * s, y], [X + 17 * s, b + 6 * s], [X - 17 * s, b + 6 * s]], '#cbc5bd', 4);
      poly([[X + 2 * s, y], [X + 10 * s, y], [X + 14 * s, b + 4 * s], [X + 2 * s, b + 4 * s]], '#e6e1da');
      poly(at(X, y, [[-20, -2], [20, -2], [17, 12], [-17, 12]]), '#d9d4cc', 4);
      shore(X - 20 * s, X + 20 * s, b + 6 * s);
    }
    road(x0 - 26 * s, x1 + 26 * s, y - 7 * s, 11);
    pine(x0 * 0.3, y - 6 * s, 1.15);
    tree(x0 * 0.66 - 4 * s, y - 6 * s, 0.72);
    pine(x2 - 9 * s, y - 6 * s, 0.8);
  }
  // ---- Right: a stone viaduct ----
  {
    const w = 112 * s;
    const x0 = W - inner + 40 * s;
    const n = Math.ceil((W - x0) / w);
    const top = y + 86 * s;
    const foot = r(b - 9 * s);
    const rad = r(w / 2 - 13 * s);
    const arch = (i: number, d: number) => `M${r(x0 + i * w + (13 + d) * s)} ${foot}V${r(top)}a${rad} ${rad} 0 0 1 ${r(w - 26 * s)} 0V${foot}`;
    const wall = (d: number) => `M${r(x0 - 24 * s)} ${r(y)}H${W + 20}V${foot}H${r(x0 - 24 * s)}Z` + Array.from({ length: n }, (_, i) => arch(i, d) + 'Z').join('');
    const evenodd = ' fill-rule="evenodd"';
    part('viaduct', () => {
      path(wall(-11), STONE[2], 0, evenodd);
      path(wall(0), STONE[0], 4.5, evenodd);
      path(wall(0), 'url(#ob)', 0, evenodd);
      for (let i = 0; i < n; i++) {
        const c = x0 + (i + 0.5) * w;
        const q = w / 2 - 3 * s;
        path(`M${r(c - q)} ${r(top)}a${r(q)} ${r(q)} 0 0 1 ${r(2 * q)} 0`, 'none', 0, ` stroke="${STONE[1]}" stroke-width="${r(14 * s)}"`);
        for (let a = 0; a <= 8; a++) {
          const t = (a * Math.PI) / 8;
          const e = (d: number) => [c - Math.cos(t) * (q + d * s), top - Math.sin(t) * (q + d * s)];
          line([e(-7), e(7)], STONE[2], 2);
        }
        path(arch(i, 0), 'none', 4);
        if (i) poly(at(c - w / 2, top + 6 * s, [[-17, -7], [17, -7], [13, 5], [-13, 5]]), STONE[1], 3);
      }
      poly([[x0 - 32 * s, y], [W + 20, y], [W + 20, y + 13 * s], [x0 - 32 * s, y + 13 * s]], STONE[1], 4);
    });
    road(x0 - 34 * s, W + 20, y - 6 * s, 13);
    car(Math.min(x0 + 2.05 * w, W - 60 * s), y - 14 * s);
    const f = b + 22 * s;
    poly([[x0 - 70 * s, f], [x0 - 48 * s, b - 24 * s], [x0 + 4 * s, b - 36 * s], [x0 + 70 * s, b - 14 * s], [x0 + 190 * s, b - 28 * s], [W + 20, b - 20 * s], [W + 20, f + 6 * s]], GRASS[1], 4.5);
    poly([[x0 - 44 * s, b - 21 * s], [x0 + 4 * s, b - 32 * s], [x0 + 70 * s, b - 11 * s], [x0 + 190 * s, b - 24 * s], [W + 20, b - 17 * s], [W + 20, b - 6 * s], [x0 + 80 * s, b], [x0 + 6 * s, b - 20 * s]], GRASS[0]);
    shore(x0 - 76 * s, W, f + 2 * s);
    part('near-tree', () => pine(x0 - 17 * s, b - 18 * s, 1.1));
    tree(x0 + 62 * s, b - 4 * s, 0.75);
    pine(x0 + 178 * s, b - 14 * s, 1);
    boulder(x0 + 122 * s, b + s, 0.75);
    if (W - x0 > 290 * s) tree(x0 + 284 * s, b - 8 * s, 0.85);
  }
  // ---- Front: the timber truss, with the truck inside one open triangle ----
  {
    const y = H * 0.9;
    const x0 = W * 0.055;
    const x1 = W * 0.945;
    const n = Math.max(3, Math.round((x1 - x0) / (242 * s)));
    const w = (x1 - x0) / n;
    const B = (i: number) => [x0 + i * w, y - 2 * s];
    const T = (i: number) => [x0 + (i + 0.5) * w, y - 168 * s];
    cliff(-20, x0 + 22 * s, y + 16 * s, H + 60 * s, 0, 14);
    cliff(x1 - 22 * s, W + 20, y + 16 * s, H + 60 * s, 14, 0);
    road(-20, W + 20, y, 20);
    const X = x0 + (Math.floor(n / 2) + 0.5) * w;
    const Y = y - 12 * s;
    const z = 0.83 * s;
    part('truck', () => {
      const body = (a: Pt[], f: string, o?: number) => poly(at(X, Y, a, z), f, o);
      const box = [[-112, -18], [-112, -90], [34, -90], [34, -18]];
      const cab = [[40, -18], [40, -76], [72, -76], [98, -48], [107, -44], [107, -18]];
      for (const a of [box, cab]) poly(at(X, Y, a, z), '#fff4e0', 0, ` stroke="#fff4e0" stroke-width="${r(17 * s)}" stroke-linejoin="round"`);
      body(box, '#8b5cf6', 4.5);
      body([[-109, -52], [31, -52], [31, -21], [-109, -21]], '#7446dc');
      body([[-109, -87], [31, -87], [31, -80], [-109, -80]], '#b79bff');
      body([[-109, -42], [31, -42], [31, -32], [-109, -32]], '#fff4e0');
      body(cab, '#fff4e0', 4.5);
      body([[47, -48], [47, -68], [68, -68], [87, -48]], '#9fe6ff', 3);
      body([[42, -30], [104, -30], [104, -21], [42, -21]], '#8b5cf6');
      for (const q of [-76, 70]) wheel(X + q * z, Y - 10 * z, 17, 7.5);
    });
    const wood = '#e9a145';
    const hi = '#f7c983';
    part('truss', () => {
      for (let i = 0; i < n; i++) {
        beam([B(i), T(i)], wood, 14, hi);
        beam([T(i), B(i + 1)], wood, 14, hi);
      }
      part('top-beam', () => beam([T(0), T(n - 1)], wood, 16, hi));
      for (let i = 0; i <= n; i++) dot(B(i)[0], B(i)[1], 9.5, '#fff', 3.5);
      for (let i = 0; i < n; i++) dot(T(i)[0], T(i)[1], 9.5, '#fff', 3.5);
    });
    blob(W * 0.012, H - 14 * s, 1.5, GRASS);
    blob(W * 0.055, H + 2 * s, 0.95, LEAF);
    blob(W * 0.988, H - 14 * s, 1.55, GRASS);
    blob(W * 0.945, H + 2 * s, 0.9, LEAF);
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" data-light="morning"><defs>${grad('os', '#4fb3f2', '#cdeefc')}${grad('ow', '#36b3de', '#8be0f3')}<linearGradient id="oh" x2="0" y2="1"><stop stop-color="#dff3fb" stop-opacity="0"/><stop offset="1" stop-color="#dff3fb" stop-opacity=".85"/></linearGradient><pattern id="ob" width="${r(44 * s)}" height="${r(36 * s)}" patternUnits="userSpaceOnUse"><path d="M0 1H99M0 ${r(18 * s)}H99M${r(8 * s)} 0V${r(18 * s)}M${r(30 * s)} ${r(18 * s)}V${r(36 * s)}" stroke="${STONE[1]}" stroke-width="${r(2.2 * s)}" fill="none"/></pattern></defs>${L.join('')}</svg>`;
}
