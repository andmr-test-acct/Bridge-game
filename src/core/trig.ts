// The same numbers in every browser.
// JavaScript's Math.sin, Math.cos, Math.atan2, Math.hypot and ** may differ in the last digit between engines
// (V8 in Chrome and Node, JavaScriptCore in Safari). + − × ÷ and Math.sqrt are exactly rounded (IEEE 754) everywhere,
// so these versions, built from them alone, give bit-for-bit the same results on every device.
// sin, cos and atan follow fdlibm's kernels (Sun Microsystems, 1993: "Permission to use, copy, modify, and distribute
// this software is freely granted, provided that this notice is preserved."), within about 1e-16 of the true value
// for the angles the game uses (|x| below 1e5 rad).

// π/2 split in two, so that k × PIO2_HI is exact for the k the game meets.
const PIO2_HI = 1.5707963267341256e0;
const PIO2_LO = 6.077100506506192e-11;
const TWO_OVER_PI = 6.366197723675814e-1;

const S1 = -1.66666666666666324348e-1;
const S2 = 8.33333333332248946124e-3;
const S3 = -1.98412698298579493134e-4;
const S4 = 2.75573137070700676789e-6;
const S5 = -2.50507602534068634195e-8;
const S6 = 1.58969099521155010221e-10;

const C1 = 4.16666666666666019037e-2;
const C2 = -1.38888888888741095749e-3;
const C3 = 2.48015872894767294178e-5;
const C4 = -2.75573143513906633035e-7;
const C5 = 2.08757232129817482790e-9;
const C6 = -1.13596475577881948265e-11;

/** sin on [−π/4, π/4]. */
function kernelSin(x: number): number {
  const z = x * x;
  const r = S2 + z * (S3 + z * (S4 + z * (S5 + z * S6)));
  return x + z * x * (S1 + z * r);
}

/** cos on [−π/4, π/4]. */
function kernelCos(x: number): number {
  const z = x * x;
  const r = z * (C1 + z * (C2 + z * (C3 + z * (C4 + z * (C5 + z * C6)))));
  return 1 - (0.5 * z - z * r);
}

/** x = k × π/2 + r with |r| ≤ π/4 (to rounding); returns the quadrant k mod 4 and r. */
function reduce(x: number): [number, number] {
  const k = Math.round(x * TWO_OVER_PI);
  const r = x - k * PIO2_HI - k * PIO2_LO;
  return [((k % 4) + 4) % 4, r];
}

export function sin(x: number): number {
  if (x === 0) return x; // keeps −0
  if (!Number.isFinite(x)) return NaN;
  if (Math.abs(x) <= Math.PI / 4) return kernelSin(x);
  const [q, r] = reduce(x);
  return q === 0 ? kernelSin(r) : q === 1 ? kernelCos(r) : q === 2 ? -kernelSin(r) : -kernelCos(r);
}

export function cos(x: number): number {
  if (!Number.isFinite(x)) return NaN;
  if (Math.abs(x) <= Math.PI / 4) return kernelCos(x);
  const [q, r] = reduce(x);
  return q === 0 ? kernelCos(r) : q === 1 ? -kernelSin(r) : q === 2 ? -kernelCos(r) : kernelSin(r);
}

const ATAN_HI = [4.63647609000806093515e-1, 7.85398163397448278999e-1, 9.82793723247329054082e-1, 1.57079632679489655800e0];
const ATAN_LO = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17, 6.12323399573676603587e-17];
const AT = [
  3.33333333333329318027e-1, -1.99999999998764832476e-1, 1.42857142725034663711e-1, -1.1111110405462355788e-1, 9.09088713343650656196e-2,
  -7.69187620504482999495e-2, 6.66107313738753120669e-2, -5.83357013379057348645e-2, 4.97687799461593236017e-2, -3.6531572744216915527e-2,
  1.62858201153657823623e-2,
];

export function atan(v: number): number {
  if (Number.isNaN(v)) return NaN;
  const sign = v < 0 ? -1 : 1;
  let x = Math.abs(v);
  let id = -1;
  if (x >= 7 / 16) {
    if (x < 11 / 16) {
      id = 0;
      x = (2 * x - 1) / (2 + x);
    } else if (x < 19 / 16) {
      id = 1;
      x = (x - 1) / (x + 1);
    } else if (x < 39 / 16) {
      id = 2;
      x = (x - 1.5) / (1 + 1.5 * x);
    } else {
      id = 3;
      x = -1 / x;
    }
  }
  const z = x * x;
  const w = z * z;
  const s1 = z * (AT[0] + w * (AT[2] + w * (AT[4] + w * (AT[6] + w * (AT[8] + w * AT[10])))));
  const s2 = w * (AT[1] + w * (AT[3] + w * (AT[5] + w * (AT[7] + w * AT[9]))));
  if (id < 0) return sign * (x - x * (s1 + s2));
  return sign * (ATAN_HI[id] - (x * (s1 + s2) - ATAN_LO[id] - x));
}

/** The angle of (x, y) from the +x axis, in (−π, π], as Math.atan2. */
export function atan2(y: number, x: number): number {
  if (Number.isNaN(x) || Number.isNaN(y)) return NaN;
  if (x === 0) return y > 0 ? Math.PI / 2 : y < 0 ? -Math.PI / 2 : Object.is(x, -0) ? (Object.is(y, -0) ? -Math.PI : Math.PI) : y;
  const a = atan(Math.abs(y / x));
  if (x > 0) return y < 0 || Object.is(y, -0) ? -a : a;
  return y < 0 || Object.is(y, -0) ? a - Math.PI : Math.PI - a;
}

/** The length of (x, y): √(x² + y²). */
export function hypot(x: number, y: number): number {
  return Math.sqrt(x * x + y * y);
}
