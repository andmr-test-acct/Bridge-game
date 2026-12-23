// Mock-up only (M20c design round): not game code. One drawing, two lights, any screen shape. Returns an SVG string.
export const LIGHTS = {
  morning: { sky: ['#4fb3f2', '#cdeefc'], sun: '#ffe98a', ray: '#fff3b8', cloud: ['#fff', '#d5e9f7'], far: ['#b9c6ee', '#a3b1e0'], mid: ['#9fb0e2', '#8799d2'], snow: ['#fff', '#dfe8fa'], haze: '#dff3fb', hill: ['#a5dba0', '#7fcb80', '#5fb56a'], far3: ['#86c793', '#5aa974', '#3f9560'], pine: ['#46b56a', '#2b8a52', '#1f6f45'], leaf: ['#8fdc58', '#58b84f', '#379048'], water: ['#36b3de', '#8be0f3'], glint: '#eafcff', shade: '#1272b4', rock: ['#eeb389', '#d98f68', '#b96d4c', '#985339'], grass: ['#8ee35e', '#57c144', '#3b9a3c'], stone: ['#f4e2bd', '#e3c998', '#bf9c69'], trunk: '#7a4a2a' },
  golden: { sky: ['#8f6ad0', '#ffc093'], sun: '#fff0a6', ray: '#ffd59a', cloud: ['#ffd3b5', '#f2a08f'], far: ['#b592cf', '#9a7cc4'], mid: ['#9378c4', '#775fb0'], snow: ['#ffe9d6', '#f0c2c0'], haze: '#ffcfa6', hill: ['#93a985', '#6f9a7c', '#4f8068'], far3: ['#6f9a7a', '#4b7d68', '#356455'], pine: ['#4f9468', '#2b6a53', '#1d4d43'], leaf: ['#c9c25a', '#86a04a', '#567c46'], water: ['#4a83b8', '#ffc894'], glint: '#fff1c9', shade: '#5a4a90', rock: ['#f5b07e', '#d6845c', '#ab5a4a', '#83424a'], grass: ['#c8cf62', '#93b14c', '#64893f'], stone: ['#fbdcae', '#e3b684', '#b07f5c'], trunk: '#5f3a30' },
};
/** `collage`: also the two side bridges (the opening). `truss`: the timber truss and the truck in front; without it, a grassy near shore. */
export function scene(W, H, p, { collage = true, truss = true } = {}) {
  const k = '#1e1b2e', s = Math.min(H / 768, W / 1100), L = [], r = (n) => Math.round(n * 10) / 10;
  let seed = 7;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pts = (a) => a.map((q) => r(q[0]) + ' ' + r(q[1])).join('L');
  const path = (d, f, w = 0, x = '') => L.push(`<path d="${d}" fill="${f}"${w ? ` stroke="${k}" stroke-width="${r(w * s)}" stroke-linejoin="round"` : ''}${x}/>`);
  const poly = (a, f, w, x) => path(`M${pts(a)}Z`, f, w, x);
  const at = (X, Y, a, z = s) => a.map((q) => [X + q[0] * z, Y + q[1] * z]);
  const line = (a, c, w, x = '') => L.push(`<path d="M${pts(a)}" fill="none" stroke="${c}" stroke-width="${r(w * s)}" stroke-linecap="round" stroke-linejoin="round"${x}/>`);
  const beam = (a, c, w, hi) => { line(a, k, w + 5); line(a, c, w); if (hi) line(a.map((q) => [q[0], q[1] - w * 0.22 * s]), hi, w * 0.22); };
  const dot = (x, y, q, f, w = 3) => L.push(`<circle cx="${r(x)}" cy="${r(y)}" r="${r(q * s)}" fill="${f}"${w ? ` stroke="${k}" stroke-width="${r(w * s)}"` : ''}/>`);
  const grad = (id, c) => `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"${c[2] ?? ''}/></linearGradient>`;
  const road = (a, b, y, w) => { beam([[a, y], [b, y]], '#3b3f4c', w); line([[a + 14 * s, y], [b, y]], '#fff', w * 0.14, ` stroke-dasharray="${r(w * 0.9 * s)} ${r(w * 0.75 * s)}"`); };
  // A blob of leaves: outlined circles, then a mid tone, then lit tops towards the sun.
  const blob = (x, y, z, c, a = [[-24, 0, 20], [22, 2, 18], [0, -18, 24], [-2, 2, 20]]) => {
    for (const [i, f, dx, dy, g] of [[0, k, 0, 0, 3.5 / z], [1, c[2], 0, 0, 0], [2, c[1], 2, -4, -4], [3, c[0], 7, -9, -11]]) for (const q of a) if (q[2] + g > 2) dot(x + (q[0] + dx) * z * s, y + (q[1] + dy) * z * s, (q[2] + g) * z, f, i * 0);
  };
  const tree = (x, y, z) => { beam([[x, y], [x, y - 34 * z * s]], p.trunk, 7 * z); blob(x, y - 52 * z * s, z, p.leaf); };
  const pine = (x, y, z) => {
    beam([[x, y], [x, y - 14 * z * s]], p.trunk, 7 * z);
    for (let j = 0; j < 3; j++) {
      const w = 27 - j * 6, b = -10 - j * 20, t = b - 36 + j * 2;
      poly(at(x, y, [[-w, b], [0, t], [w, b], [w * 0.45, b + 5], [0, b + 1], [-w * 0.5, b + 5]], z * s), p.pine[1], 3);
      poly(at(x, y, [[0, t + 3], [w - 4, b - 1], [w * 0.45, b + 2], [w * 0.12, b - 9]], z * s), p.pine[0]);
      poly(at(x, y, [[-w + 5, b - 1], [-w * 0.5, b + 2], [-w * 0.2, b - 5], [-w * 0.35, b - 12]], z * s), p.pine[2]);
    }
  };
  // A faceted cliff: a jittered grid of triangles, lit from the right, a dark foot, then the grass over its edge.
  const cliff = (x0, x1, y, b, fl, fr) => {
    const nx = Math.max(2, Math.round((x1 - x0) / (38 * s))), ny = 5, g = [];
    for (let j = 0; j <= ny; j++) { const v = j / ny, e = Math.pow(v, 1.4), a = x0 - fl * s * e, c = x1 + fr * s * e; g.push(Array.from({ length: nx + 1 }, (_, i) => [a + (c - a) * (i / nx) + (i ? (R() - 0.5) * 22 : (R() - 0.3) * 10) * s * (j ? 1 : 0), y + (b - y) * v + (j && j < ny ? (R() - 0.5) * 16 * s : 0)])); }
    const edge = [...g[0], ...g.slice(1).map((q) => q[nx]), ...g[ny].slice(0, nx).reverse(), ...g.slice(1, ny).map((q) => q[0]).reverse()];
    poly(edge, p.rock[1], 4.5);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const q = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]], u = (i + 0.5) / nx, tone = (n) => p.rock[Math.max(0, Math.min(3, Math.round(2.3 - u * 1.9 + (j / ny) * 0.9 + (n - 0.5) * 1.7)))];
      for (const t of [[0, 1, 3], [1, 2, 3]]) { const f = tone(R()); L.push(`<path d="M${pts(t.map((n) => q[n]))}Z" fill="${f}" stroke="${f}" stroke-width=".7"/>`); }
    }
    poly(edge, 'none', 4.5);
    for (let i = 1; i < nx; i++) line([g[1][i], g[2][i], g[3][i]].map((q) => [q[0], q[1] + 4 * s]), p.rock[3], 2.5);
    const n = Math.max(4, Math.round((x1 - x0) / (17 * s))), l = x0 - 8 * s, w = x1 - x0 + 16 * s, lip = (d) => [[l, y - 9 * s], [l + w, y - 9 * s], ...Array.from({ length: n + 1 }, (_, i) => [l + w * (1 - i / n), y + (i % 2 ? 19 : 7) * d * s])];
    poly(lip(1.45), p.rock[3], 0, ' opacity=".55"'); poly(lip(1), p.grass[1], 4); poly([[l + 4 * s, y - 7 * s], [l + w - 4 * s, y - 7 * s], [l + w - 4 * s, y], [l + 4 * s, y - 1 * s]], p.grass[0]);
  };
  const boulder = (x, y, z) => { poly(at(x, y, [[-30, 0], [-24, -18], [-6, -28], [16, -23], [30, 0]], z * s), p.rock[1], 3.5); poly(at(x, y, [[-6, -26], [15, -21], [27, -2], [6, -10]], z * s), p.rock[0]); poly(at(x, y, [[-27, -2], [-22, -17], [-8, -12], [-4, -2]], z * s), p.rock[2]); };
  // Under a cliff at the water line: a soft reflection and a line of foam.
  const shore = (a, b, y) => { poly([[a, y], [b, y], [b - 16 * s, y + 24 * s], [b - 34 * s, y + 20 * s], [a + (b - a) * 0.5, y + 42 * s], [a + 20 * s, y + 22 * s]], p.shade, 0, ' opacity=".28"'); line([[a - 12 * s, y + 1 * s], [a + (b - a) * 0.3, y + 4 * s], [a + (b - a) * 0.7, y + 1 * s], [b + 14 * s, y + 3 * s]], p.glint, 7); };
  const car = (X, Y, z = s) => {
    poly(at(X, Y, [[-44, -8], [-42, -26], [-26, -29], [-14, -47], [18, -47], [32, -28], [46, -24], [47, -8]], z), '#ec4899', 4); poly(at(X, Y, [[-41, -10], [-41, -16], [45, -16], [45, -10]], z), '#fff4e0');
    poly(at(X, Y, [[-20, -29], [-11, -42], [0, -42], [0, -29]], z), '#a5e8ff', 2.5); poly(at(X, Y, [[5, -42], [15, -42], [25, -29], [5, -29]], z), '#a5e8ff', 2.5);
    for (const q of [-25, 27]) { dot(X + q * z, Y - 6 * z, 10, k, 0); dot(X + q * z, Y - 6 * z, 4.5, '#e8e6f0', 0); }
  };
  // ---- Sky, mountains, hills ----
  path(`M0 0H${W}V${H}H0Z`, 'url(#s)');
  const sx = W * 0.8, sy = H * 0.15;
  for (let i = 0; i < 14; i++) { const a = (i * Math.PI) / 7, q = (i % 2 ? 122 : 158) * s; poly([[sx, sy], [sx + Math.cos(a - 0.09) * q, sy + Math.sin(a - 0.09) * q], [sx + Math.cos(a + 0.09) * q, sy + Math.sin(a + 0.09) * q]], p.ray, 0, ' opacity=".5"'); }
  dot(sx, sy, 66, p.ray, 0); dot(sx, sy, 52, p.sun, 0);
  for (const [x, y, z] of [[0.1, 0.1, 1.25], [0.27, 0.2, 0.7], [0.94, 0.09, 1.1], [0.69, 0.29, 0.6]]) { const c = [[-80, 18], [-70, -6], [-42, -14], [-24, -38], [8, -44], [30, -24], [58, -22], [84, 6], [78, 20]]; poly(at(W * x, H * y, c, z * s), p.cloud[0]); poly(at(W * x, H * y, [[-80, 18], [-52, 2], [-20, 10], [6, -2], [40, 8], [78, 20]], z * s), p.cloud[1]); }
  for (const [x, h, w, c] of [[0.04, 200, 260, 'far'], [0.44, 185, 260, 'far'], [0.68, 200, 240, 'far'], [0.2, 265, 290, 'mid'], [0.56, 130, 200, 'mid'], [0.87, 285, 320, 'mid']]) {
    const X = W * x, Y = H * 0.6, m = (a) => at(X, Y, a), t = -h;
    poly(m([[-w, 0], [-w * 0.6, t * 0.42], [-w * 0.42, t * 0.5], [0, t], [w * 0.36, t * 0.6], [w * 0.5, t * 0.56], [w, 0]]), p[c][0]);
    poly(m([[-w, 0], [-w * 0.6, t * 0.42], [-w * 0.42, t * 0.5], [0, t], [w * 0.05, t * 0.7], [-w * 0.1, t * 0.5], [w * 0.02, t * 0.25], [-w * 0.12, 0]]), p[c][1]);
    poly(m([[0, t], [-w * 0.2, t * 0.76], [-w * 0.1, t * 0.8], [-w * 0.05, t * 0.7], [w * 0.05, t * 0.79], [w * 0.11, t * 0.72], [w * 0.15, t * 0.84]]), p.snow[0]);
    poly(m([[0, t], [-w * 0.2, t * 0.76], [-w * 0.1, t * 0.8], [-w * 0.05, t * 0.7], [w * 0.03, t * 0.78]]), p.snow[1]);
  }
  path(`M0 ${r(H * 0.38)}H${W}V${r(H * 0.62)}H0Z`, 'url(#h)');
  const hy = (i, y, a, f) => y - (Math.sin(i * 0.9 + f) * a + Math.sin(i * 0.37 + 1 + f) * a * 1.3) * s;
  [[0.545, 13, 0, 40, 0.6], [0.585, 9, 2, 30, 0.95]].forEach(([y, a, f, n, z], j) => {
    for (let i = 0; i < n; i++) { const t = R() * 24, x = (W * t) / 24, Y = hy(t, H * y, a, f) + 5 * s, q = (0.75 + R() * 0.5) * z, c = p.far3[j]; for (let m = 0; m < 3; m++) poly(at(x, Y, [[-17 + m * 4, -m * 13], [0, -30 - m * 13], [17 - m * 4, -m * 13]], q * s), c); poly(at(x, Y, [[0, 0], [-17, 0], [0, -56]], q * s), p.far3[j + 1], 0, ' opacity=".45"'); }
    path(`M0 ${H}L${pts(Array.from({ length: 25 }, (_, i) => [(W * i) / 24, hy(i, H * y, a, f)]))}L${W} ${H}Z`, p.hill[j]);
  });
  line(Array.from({ length: 25 }, (_, i) => [(W * i) / 24, hy(i, H * 0.585, 9, 2) + 14 * s]), p.hill[0], 5, ' opacity=".5"');
  // ---- Water ----
  path(`M0 ${r(H * 0.62)}H${W}V${H}H0Z`, 'url(#w)'); path(`M0 ${r(H * 0.62)}H${W}v${r(9 * s)}H0Z`, p.shade, 0, ' opacity=".3"');
  for (let i = 0; i < 40; i++) { const y = R(), z = (12 + R() * 46) * s * (0.5 + y); path(`M${r(W * R())} ${r(H * (0.645 + y * 0.35))}h${r(z)}l${r(-z * 0.3)} ${r((2 + 2 * y) * s)}Z`, p.glint, 0, ' opacity=".7"'); }
  if (collage) {
    const y = H * 0.43, b = H * 0.68, inner = Math.min(W / 2 - 178 * s, 500 * s);
    // ---- Left: a small bridge you could build ----
    {
      const x0 = inner * 0.25, x1 = inner * 0.71, x2 = inner * 0.93;
      {
        cliff(-14, x0, y, b, 0, 26); cliff(x1, x2, y, b, 20, 16); shore(0, x0 + 22 * s, b); shore(x1 - 18 * s, x2 + 14 * s, b);
        for (const q of [0.33, 0.67]) { const X = x0 + (x1 - x0) * q; poly([[X - 12 * s, y], [X + 12 * s, y], [X + 17 * s, b + 6 * s], [X - 17 * s, b + 6 * s]], '#cbc5bd', 4); poly([[X + 2 * s, y], [X + 10 * s, y], [X + 14 * s, b + 4 * s], [X + 2 * s, b + 4 * s]], '#e6e1da'); poly(at(X, y, [[-20, -2], [20, -2], [17, 12], [-17, 12]]), '#d9d4cc', 4); shore(X - 20 * s, X + 20 * s, b + 6 * s); }
        road(x0 - 26 * s, x1 + 26 * s, y - 7 * s, 11);
      }
      pine(x0 * 0.3, y - 6 * s, 1.15); tree(x0 * 0.66 - 4 * s, y - 6 * s, 0.72); pine(x2 - 9 * s, y - 6 * s, 0.8);
    }
    // ---- Right: a stone viaduct ----
    {
      const w = 112 * s, x0 = W - inner + 40 * s, n = Math.ceil((W - x0) / w), top = y + 86 * s, hole = (d) => Array.from({ length: n }, (_, i) => `M${r(x0 + i * w + (13 + d) * s)} ${r(b - 9 * s)}V${r(top)}a${r(w / 2 - 13 * s)} ${r(w / 2 - 13 * s)} 0 0 1 ${r(w - 26 * s)} 0V${r(b - 9 * s)}Z`).join(''), wall = `M${r(x0 - 24 * s)} ${r(y)}H${W + 20}V${r(b - 9 * s)}H${r(x0 - 24 * s)}Z`;
      path(wall + hole(-11), p.stone[2], 0, ' fill-rule="evenodd"'); path(wall + hole(0), p.stone[0], 4.5, ' fill-rule="evenodd"'); path(wall + hole(0), 'url(#b)', 0, ' fill-rule="evenodd"');
      for (let i = 0; i < n; i++) { const c = x0 + (i + 0.5) * w, q = w / 2 - 3 * s; path(`M${r(c - q)} ${r(top)}a${r(q)} ${r(q)} 0 0 1 ${r(2 * q)} 0`, 'none', 0, ` stroke="${p.stone[1]}" stroke-width="${r(14 * s)}"`); for (let a = 0; a <= 8; a++) { const t = (a * Math.PI) / 8, e = (d) => [c - Math.cos(t) * (q + d * s), top - Math.sin(t) * (q + d * s)]; line([e(-7), e(7)], p.stone[2], 2); } path(`M${r(c - w / 2 + 13 * s)} ${r(b - 9 * s)}V${r(top)}a${r(w / 2 - 13 * s)} ${r(w / 2 - 13 * s)} 0 0 1 ${r(w - 26 * s)} 0V${r(b - 9 * s)}`, 'none', 4); if (i) poly(at(c - w / 2, top + 6 * s, [[-17, -7], [17, -7], [13, 5], [-13, 5]]), p.stone[1], 3); }
      poly([[x0 - 32 * s, y], [W + 20, y], [W + 20, y + 13 * s], [x0 - 32 * s, y + 13 * s]], p.stone[1], 4);
      road(x0 - 34 * s, W + 20, y - 6 * s, 13); car(Math.min(x0 + 2.05 * w, W - 60 * s), y - 14 * s);
      const f = b + 22 * s; poly([[x0 - 70 * s, f], [x0 - 48 * s, b - 24 * s], [x0 + 4 * s, b - 36 * s], [x0 + 70 * s, b - 14 * s], [x0 + 190 * s, b - 28 * s], [W + 20, b - 20 * s], [W + 20, f + 6 * s]], p.grass[1], 4.5); poly([[x0 - 44 * s, b - 21 * s], [x0 + 4 * s, b - 32 * s], [x0 + 70 * s, b - 11 * s], [x0 + 190 * s, b - 24 * s], [W + 20, b - 17 * s], [W + 20, b - 6 * s], [x0 + 80 * s, b], [x0 + 6 * s, b - 20 * s]], p.grass[0]); shore(x0 - 76 * s, W, f + 2 * s);
      L.push("<g data-part=\"near-tree\">"); pine(x0 - 17 * s, b - 18 * s, 1.1); L.push("</g>"); tree(x0 + 62 * s, b - 4 * s, 0.75); pine(x0 + 178 * s, b - 14 * s, 1); boulder(x0 + 122 * s, b + 1 * s, 0.75); if (W - x0 > 290 * s) tree(x0 + 284 * s, b - 8 * s, 0.85);
    }
  }
  // ---- Front: the timber truss, with the truck inside one open triangle ----
  if (truss) {
    const y = H * 0.9, x0 = W * 0.055, x1 = W * 0.945, n = Math.max(3, Math.round((x1 - x0) / (242 * s))), w = (x1 - x0) / n, h = 168 * s, B = (i) => [x0 + i * w, y - 2 * s], T = (i) => [x0 + (i + 0.5) * w, y - h];
    cliff(-20, x0 + 22 * s, y + 16 * s, H + 60 * s, 0, 14); cliff(x1 - 22 * s, W + 20, y + 16 * s, H + 60 * s, 14, 0);
    road(-20, W + 20, y, 20);
    const X = x0 + (Math.floor(n / 2) + 0.5) * w, Y = y - 12 * s, z = 0.83 * s, m = (a) => at(X, Y, a, z), box = [[-112, -18], [-112, -90], [34, -90], [34, -18]], cab = [[39, -18], [39, -76], [72, -76], [98, -48], [107, -44], [107, -18]];
    for (const a of [box, cab]) L.push(`<path d="M${pts(m(a))}Z" fill="#fff4e0" stroke="#fff4e0" stroke-width="${r(17 * s)}" stroke-linejoin="round"/>`);
    poly(m(box), '#8b5cf6', 4.5); poly(m([[-109, -52], [31, -52], [31, -21], [-109, -21]]), '#7446dc'); poly(m([[-109, -87], [31, -87], [31, -80], [-109, -80]]), '#b79bff'); poly(m([[-109, -42], [31, -42], [31, -32], [-109, -32]]), '#fff4e0');
    poly(m(cab), '#fff4e0', 4.5); poly(m([[47, -48], [47, -68], [68, -68], [87, -48]]), '#9fe6ff', 3); poly(m([[42, -30], [104, -30], [104, -21], [42, -21]]), '#8b5cf6');
    for (const q of [-76, 70]) { dot(X + q * z, Y - 10 * z, 17, k, 0); dot(X + q * z, Y - 10 * z, 7.5, '#e8e6f0', 0); }
    const wood = '#e9a145', hi = '#f7c983'; for (let i = 0; i < n; i++) { beam([B(i), T(i)], wood, 14, hi); beam([T(i), B(i + 1)], wood, 14, hi); } beam([T(0), T(n - 1)], wood, 16, hi);
    for (let i = 0; i <= n; i++) dot(...B(i), 9.5, '#fff', 3.5); for (let i = 0; i < n; i++) dot(...T(i), 9.5, '#fff', 3.5);
    blob(W * 0.012, H - 14 * s, 1.5, p.grass); blob(W * 0.055, H + 2 * s, 0.95, p.leaf); blob(W * 0.988, H - 14 * s, 1.55, p.grass); blob(W * 0.945, H + 2 * s, 0.9, p.leaf);
  }
  else {
    // ---- Front, scenery only: the near shore, low in the middle and higher at the corners ----
    const g = (u, d) => H * (0.955 - 0.16 * Math.pow(Math.abs(u - 0.5) * 2, 2.2)) + (Math.sin(u * 17) * 5 + d) * s, top = (d) => Array.from({ length: 21 }, (_, i) => [(W + 24) * i / 20 - 12, g(i / 20, d)]);
    shore(W * 0.02, W * 0.98, H * 0.95);
    path(`M-12 ${H + 9}L${pts(top(0))}L${W + 12} ${H + 9}Z`, p.grass[1], 4.5); path(`M${pts(top(4))}L${pts(top(17).reverse())}Z`, p.grass[0]); path(`M-12 ${H + 9}L${pts(top(46))}L${W + 12} ${H + 9}Z`, p.grass[2], 0, ' opacity=".6"');
    for (const [u, z, f] of [[0.075, 1.25, pine], [0.03, 1.7, pine], [0.12, 1, tree], [0.9, 1.05, tree], [0.94, 1.5, pine], [0.985, 1.25, pine]]) f(W * u, g(u, 16), z);
    boulder(W * 0.2, g(0.2, 14), 1); boulder(W * 0.235, g(0.235, 16), 0.6); boulder(W * 0.83, g(0.83, 16), 0.85);
    blob(W * 0.012, H - 6 * s, 1.5, p.leaf); blob(W * 0.988, H - 6 * s, 1.5, p.leaf); blob(W * 0.155, H - 2 * s, 0.8, p.leaf); blob(W * 0.86, H - 2 * s, 0.8, p.leaf);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><defs>${grad('s', p.sky)}${grad('w', p.water)}<linearGradient id="h" x2="0" y2="1"><stop stop-color="${p.haze}" stop-opacity="0"/><stop offset="1" stop-color="${p.haze}" stop-opacity=".85"/></linearGradient><pattern id="b" width="${r(44 * s)}" height="${r(36 * s)}" patternUnits="userSpaceOnUse"><path d="M0 1H99M0 ${r(18 * s)}H99M${r(8 * s)} 0V${r(18 * s)}M${r(30 * s)} ${r(18 * s)}V${r(36 * s)}" stroke="${p.stone[1]}" stroke-width="${r(2.2 * s)}" fill="none"/></pattern></defs>${L.join('')}</svg>`;
}
