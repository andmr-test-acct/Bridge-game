// How the bridge looks (M14a, AC-M14-01 to 08): materials, widths, sizes and colours. DOM-free, so the tests and the
// hook can read the same numbers the renderer draws with.
import { mix, rgbOf } from '../core/colour';
import type { MaterialId } from '../core/materials';

export { mix };
import { snapRadii, type PointerType } from '../ui/snap-radii';

export const INK = '#1e1b2e';
/** The outline's width on each side of a member (px). */
export const OUTLINE_PX = 2.5;
/** Members are drawn this much wider than their physical width (brief §3.6). */
export const MEMBER_SCALE = 1.15;

export type MemberPattern = 'road-dashes' | 'grain' | 'flanges' | 'ticks' | 'mortar';

export interface MaterialLook {
  fill: string;
  /** Detail colours by role; `NEUTRAL_OVERLAY` has the same roles for Test mode and Force Analysis. */
  details: Record<string, string>;
  widthM: number;
  minPx: number;
  capPx: number;
  pattern: MemberPattern;
}

export const MATERIAL_LOOKS: Record<MaterialId, MaterialLook> = {
  road: { fill: '#3a3d4a', details: { strip: '#5a5f6b', dashes: '#ffffff' }, widthM: 0.34, minPx: 4.5, capPx: 24, pattern: 'road-dashes' },
  wood: { fill: '#e39a4a', details: { grain: '#b06f2e', edge: '#f0b878' }, widthM: 0.2, minPx: 4.5, capPx: 16, pattern: 'grain' },
  steel: { fill: '#8fb0d8', details: { flanges: '#4f6d92', rivets: '#e6eef8' }, widthM: 0.24, minPx: 4.5, capPx: 16, pattern: 'flanges' },
  cable: { fill: '#d0d6de', details: { ticks: '#5d6673' }, widthM: 0.075, minPx: 3, capPx: 6, pattern: 'ticks' },
  masonry: { fill: '#aca69c', details: { mortar: '#3d3830', highlight: '#c9c4ba', dark: '#948e84' }, widthM: 0.3, minPx: 5.5, capPx: 18, pattern: 'mortar' },
};

/** The detail roles of each pattern, in the order they are drawn (and reported). */
export const DETAIL_ROLES: Record<MemberPattern, string[]> = {
  'road-dashes': ['strip', 'dashes'],
  grain: ['grain', 'edge'],
  flanges: ['flanges', 'rivets'],
  ticks: ['ticks'],
  mortar: ['mortar', 'highlight', 'dark'],
};

/** Test mode and Force Analysis keep the pattern but make it a neutral overlay on the physics colour (AC-M14-04). */
export const NEUTRAL_OVERLAY: Record<string, { colour: string; alpha: number }> = {
  strip: { colour: '#ffffff', alpha: 0.18 },
  dashes: { colour: '#ffffff', alpha: 0.5 },
  grain: { colour: '#000000', alpha: 0.25 },
  edge: { colour: '#ffffff', alpha: 0.18 },
  flanges: { colour: '#000000', alpha: 0.25 },
  rivets: { colour: '#ffffff', alpha: 0.18 },
  ticks: { colour: '#000000', alpha: 0.3 },
  mortar: { colour: '#000000', alpha: 0.4 },
  highlight: { colour: '#ffffff', alpha: 0.18 },
  dark: { colour: '#000000', alpha: 0.14 },
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The fill's width in CSS px; the outline adds `OUTLINE_PX` on each side. */
export function memberWidthPx(material: MaterialId, zoom: number): number {
  const l = MATERIAL_LOOKS[material];
  return clamp(l.widthM * MEMBER_SCALE * zoom, l.minPx, l.capPx);
}

/** How far from a member's centre line a press still picks it (CSS px). */
export function memberPickPx(material: MaterialId, zoom: number, pointer: PointerType = 'mouse'): number {
  return Math.max(snapRadii(pointer).member, (memberWidthPx(material, zoom) + OUTLINE_PX * 2) / 2);
}

export const jointRadiusPx = (zoom: number): number => clamp(0.12 * zoom, 8, 12);
export const anchorSizePx = (zoom: number): number => clamp(0.34 * zoom, 9, 24);

/** The guide's dash colour: the fill, except the road, whose fill is too dark against the guide's outline. */
export const GUIDE_ROAD_COLOUR = '#7a8090';
/** Stone's guide is cream: its own fill is too like the build area's (M18a2, the second exception beside the road). */
export const GUIDE_STONE_COLOUR = '#f6f0e2';
export const guideColour = (material: MaterialId): string => (material === 'road' ? GUIDE_ROAD_COLOUR : material === 'masonry' ? GUIDE_STONE_COLOUR : MATERIAL_LOOKS[material].fill);

/** Stone's block lengths in units of 0.05 m (mean 0.5 m), used in turn from a member's start (M18a2, Direction B). */
const BLOCK = [10, 7, 12, 9, 13, 8, 11, 10];

/**
 * Where the joints between a stone member's blocks fall, in metres from its start, for a piece `lengthM` long drawn at `zoom` px/m.
 * Pure: the same piece gives the same joints every time. The walk stops at the first candidate less than 0.25 m from the end (the last
 * block takes the remainder); a candidate under 8 px from the last kept joint or from the end is skipped.
 */
export function stoneJoints(lengthM: number, zoom: number): number[] {
  const out: number[] = [];
  const total = lengthM / 0.05;
  let u = 0;
  let last = 0;
  for (let k = 0; k < 1000; k++) {
    u += BLOCK[k % 8];
    if (total - u < 5 - 1e-9) break;
    const t = u * 0.05;
    if ((t - last) * zoom >= 8 - 1e-9 && (lengthM - t) * zoom >= 8 - 1e-9) {
      out.push(t);
      last = t;
    }
  }
  return out;
}

export const STRUCTURE_COLOURS = {
  joint: '#ffffff',
  jointRing: INK,
  rockFooting: '#9aa0aa',
  rockHatch: '#5c6270',
  soilPlate: '#b07a46',
  soilStakes: '#8a5a32',
  tagFill: '#fff4e0',
  tagText: INK,
  concrete: '#cbc5bd',
  concreteCap: '#d1ccc5',
  flag: [INK, '#ffffff', '#222222'],
  flagPole: INK,
};

// ---- colour maths ----

const rgb = rgbOf;

function luminance(hex: string): number {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = rgb(hex);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** The WCAG 2 contrast ratio of two '#rrggbb' colours. */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function lab(hex: string): [number, number, number] {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const [r8, g8, b8] = rgb(hex);
  const r = lin(r8);
  const g = lin(g8);
  const b = lin(b8);
  const x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

/** CIEDE2000 colour difference of two '#rrggbb' colours. */
export function deltaE2000(a: string, b: string): number {
  const [L1, a1, b1] = lab(a);
  const [L2, a2, b2] = lab(b);
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cbar7 = ((C1 + C2) / 2) ** 7;
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + 25 ** 7)));
  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1);
  const C2p = Math.hypot(a2p, b2);
  const hue = (y: number, x: number) => (x === 0 && y === 0 ? 0 : ((Math.atan2(y, x) * deg) + 360) % 360);
  const h1p = hue(b1, a1p);
  const h2p = hue(b2, a2p);
  const dLp = L2 - L1;
  const dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) {
    dhp = h2p - h1p;
    if (dhp > 180) dhp -= 360;
    else if (dhp < -180) dhp += 360;
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp * rad) / 2);
  const Lbarp = (L1 + L2) / 2;
  const Cbarp = (C1p + C2p) / 2;
  let hbarp = h1p + h2p;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) > 180) hbarp += h1p + h2p < 360 ? 360 : -360;
    hbarp /= 2;
  }
  const T = 1 - 0.17 * Math.cos((hbarp - 30) * rad) + 0.24 * Math.cos(2 * hbarp * rad) + 0.32 * Math.cos((3 * hbarp + 6) * rad) - 0.2 * Math.cos((4 * hbarp - 63) * rad);
  const dTheta = 30 * Math.exp(-(((hbarp - 275) / 25) ** 2));
  const Rc = 2 * Math.sqrt(Cbarp ** 7 / (Cbarp ** 7 + 25 ** 7));
  const Sl = 1 + (0.015 * (Lbarp - 50) ** 2) / Math.sqrt(20 + (Lbarp - 50) ** 2);
  const Sc = 1 + 0.045 * Cbarp;
  const Sh = 1 + 0.015 * Cbarp * T;
  const Rt = -Math.sin(2 * dTheta * rad) * Rc;
  return Math.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh));
}
