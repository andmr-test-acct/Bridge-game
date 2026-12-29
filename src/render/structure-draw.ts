// Draws what `drawnStructure` describes (M14a): outlined members with their patterns, joints, anchors on their footings,
// piers and the chequered flag. Shared by the main view and the compare panes.
import type { Vec2 } from '../core/geometry';
import { INK, OUTLINE_PX, STRUCTURE_COLOURS, stoneJoints } from './looks';
import { TAG_FONT } from './pier-tags';
import { ERASE_DASH, type DrawnAnchor, type DrawnJoint, type DrawnMember, type DrawnPier } from './structure';

/** A band drawn under a member's outline: the selection, a halo. `extra` is added to the outlined width. */
export interface Under {
  colour: string;
  extra: number;
  alpha?: number;
}

/** A text's width, with a rough guess where the canvas can't measure (the tests' recording canvas). */
const textWidth = (ctx: CanvasRenderingContext2D, text: string): number => ctx.measureText(text)?.width ?? text.length * 7;

function stroke(ctx: CanvasRenderingContext2D, a: Vec2, b: Vec2, colour: string, width: number, cap: CanvasLineCap = 'round'): void {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

/** Unit vectors along a piece and across it (pointing up the screen). */
function frame(a: Vec2, b: Vec2): { d: Vec2; n: Vec2; len: number } | null {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < 1e-6) return null;
  const d = { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
  let n = { x: d.y, y: -d.x };
  if (n.y > 0) n = { x: -n.x, y: -n.y };
  return { d, n, len };
}

const off = (p: Vec2, n: Vec2, k: number): Vec2 => ({ x: p.x + n.x * k, y: p.y + n.y * k });

/** A steel member's rivets: up to this radius (CSS px) they are drawn as octagons. */
const RIVET_ROUND_PX = 1.5;
const OCTAGON: readonly Vec2[] = Array.from({ length: 8 }, (_, i) => ({ x: Math.cos((i * Math.PI) / 4), y: Math.sin((i * Math.PI) / 4) }));

/** Overlays the material pattern or the near-limit marks on one piece. */
function drawPattern(ctx: CanvasRenderingContext2D, m: DrawnMember, a: Vec2, b: Vec2): void {
  if (!m.pattern && !m.nearLimit) return;
  const f = frame(a, b);
  if (!f) return;
  const w = m.width;
  if (m.nearLimit) {
    // Counted from the piece's start, so they go where it goes.
    ctx.save();
    ctx.globalAlpha = m.alpha * m.nearLimit.alpha;
    ctx.fillStyle = m.nearLimit.colour;
    const dashes = m.nearLimit.kind === 'dashes';
    const inset = Math.min(8, f.len / 4);
    const length = Math.min(dashes ? 7 : 4, f.len / 4);
    const lean = dashes ? 0 : Math.min(w, f.len / 4);
    const step = dashes ? 14 : 10;
    const lower = off(a, f.n, -w / 2);
    const upper = off(a, f.n, w / 2);
    const { x, y } = f.d;
    ctx.beginPath();
    for (let t = inset; t + length + lean <= f.len - inset; t += step) {
      const end = t + length;
      ctx.moveTo(lower.x + x * t, lower.y + y * t);
      ctx.lineTo(lower.x + x * end, lower.y + y * end);
      ctx.lineTo(upper.x + x * (end + lean), upper.y + y * (end + lean));
      ctx.lineTo(upper.x + x * (t + lean), upper.y + y * (t + lean));
      ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
    return;
  }
  if (!m.pattern) return;
  const [c0, c1] = m.detail;
  // No save and restore here (a long bridge has hundreds of members): `drawMember` holds them, and the two things it
  // relies on afterwards, the alpha and no dash, are put back at the end.
  let dashed = false;
  const setDash = (dash: number[]) => {
    if (dash.length || dashed) ctx.setLineDash(dash);
    dashed = dash.length > 0;
  };
  const band = (k: number, width: number, d: { colour: string; alpha: number }, dash: number[] = []) => {
    ctx.globalAlpha = m.alpha * d.alpha;
    setDash(dash);
    stroke(ctx, off(a, f.n, k), off(b, f.n, k), d.colour, width, 'butt');
  };
  if (m.pattern === 'road-dashes') {
    band(w / 2 - w * 0.11, w * 0.22, c0);
    band(0, Math.max(1.2, w * 0.08), c1, [6, 6]);
  } else if (m.pattern === 'grain') {
    band(-w * 0.18, 1, c0, [9, 5]);
    band(w * 0.12, 1, c0, [5, 9]);
    band(w / 2 - 1, 1.5, c1);
  } else if (m.pattern === 'flanges') {
    // Both flanges in one stroke, and both rivets in one fill.
    ctx.globalAlpha = m.alpha * c0.alpha;
    ctx.strokeStyle = c0.colour;
    ctx.lineWidth = w * 0.22;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    for (const k of [w / 2 - w * 0.11, -(w / 2 - w * 0.11)]) {
      const p = off(a, f.n, k);
      const q = off(b, f.n, k);
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
    }
    ctx.stroke();
    ctx.globalAlpha = m.alpha * c1.alpha;
    ctx.fillStyle = c1.colour;
    const inset = Math.min(7, f.len / 3);
    const r = Math.max(1, w * 0.07);
    ctx.beginPath();
    for (const t of [inset, f.len - inset]) {
      const x = a.x + f.d.x * t;
      const y = a.y + f.d.y * t;
      if (r > RIVET_ROUND_PX) {
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
        continue;
      }
      // A rivet this small is an octagon on screen either way, and straight edges are far quicker to fill (AC-M18-43).
      ctx.moveTo(x + r, y);
      for (let i = 1; i < 8; i++) ctx.lineTo(x + r * OCTAGON[i].x, y + r * OCTAGON[i].y);
      ctx.closePath();
    }
    ctx.fill();
  } else if (m.pattern === 'mortar') {
    // Stone, irregular courses (M18a2, Direction B): blocks of uneven length from the piece's start, alternately light (the fill) and
    // dark, a light edge on the upper side, and a full-width 2 px joint between blocks. Draw order: dark blocks, edge, joints.
    const [mortar, highlight, dark] = m.detail;
    const joints = stoneJoints(f.len / (m.zoom ?? 16), m.zoom ?? 16);
    const ends = [0, ...joints.map((t) => t * (m.zoom ?? 16)), f.len];
    setDash([]);
    ctx.globalAlpha = m.alpha * dark.alpha;
    for (let i = 1; i + 1 < ends.length; i += 2) {
      const p0 = { x: a.x + f.d.x * ends[i], y: a.y + f.d.y * ends[i] };
      const p1 = { x: a.x + f.d.x * ends[i + 1], y: a.y + f.d.y * ends[i + 1] };
      stroke(ctx, p0, p1, dark.colour, w, 'butt');
    }
    band(w / 2 - 0.5, 1, highlight);
    setDash([]);
    ctx.globalAlpha = m.alpha * mortar.alpha;
    ctx.strokeStyle = mortar.colour;
    ctx.lineWidth = 2;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    for (const t of joints) {
      const p = { x: a.x + f.d.x * t * (m.zoom ?? 16), y: a.y + f.d.y * t * (m.zoom ?? 16) };
      const p0 = off(p, f.n, -w / 2);
      const p1 = off(p, f.n, w / 2);
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
    }
    ctx.stroke();
  } else {
    ctx.globalAlpha = m.alpha * c0.alpha;
    ctx.strokeStyle = c0.colour;
    ctx.lineWidth = 1;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    for (let t = 2.5; t < f.len - 1; t += 5) {
      const p = { x: a.x + f.d.x * t, y: a.y + f.d.y * t };
      const p0 = off(p, f.n, -w / 2);
      const p1 = off({ x: p.x + f.d.x * 2, y: p.y + f.d.y * 2 }, f.n, w / 2);
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
    }
    ctx.stroke();
  }
  setDash([]);
  ctx.globalAlpha = m.alpha;
}

/**
 * A member: bands under it, then the outline, the fill and the pattern (brief §3.6). It expects no line dash and puts back
 * the alpha and line cap it was given, by hand: a save and restore for each of hundreds of members costs too much
 * (AC-M18-43). Colours and line width are left as they are; everything drawn afterwards sets its own.
 */
export function drawMember(ctx: CanvasRenderingContext2D, m: DrawnMember, under: Under[] = []): void {
  const alpha = ctx.globalAlpha;
  const lineCap = ctx.lineCap;
  const done = (): void => {
    ctx.globalAlpha = alpha;
    ctx.lineCap = lineCap;
  };
  // The invalid preview is drawn at the caller's alpha.
  const cap: CanvasLineCap = m.material === 'wood' || m.material === 'masonry' ? 'butt' : 'round';
  const outlined = m.width + (m.outline ? m.outline.width * 2 : 0);
  if (m.look === 'invalid') {
    ctx.setLineDash(m.dash);
    stroke(ctx, m.from, m.to, m.fill, m.width);
    ctx.setLineDash([]);
    done();
    return;
  }
  const dangerFirst = m.dangerHalo ? [{ colour: m.dangerHalo.colour, width: m.dangerHalo.width, alpha: m.dangerHalo.alpha }] : [];
  for (const p of m.pieces) {
    for (const u of dangerFirst) {
      ctx.globalAlpha = u.alpha;
      stroke(ctx, p.from, p.to, u.colour, u.width, cap);
    }
    for (const u of under) {
      ctx.globalAlpha = u.alpha ?? 1;
      stroke(ctx, p.from, p.to, u.colour, outlined + u.extra, cap);
    }
    ctx.globalAlpha = m.alpha;
    if (m.outline) stroke(ctx, p.from, p.to, m.outline.colour, outlined, cap);
    if (m.underlay) stroke(ctx, p.from, p.to, m.underlay, m.width, cap);
    if (m.dash.length) ctx.setLineDash(m.dash);
    stroke(ctx, p.from, p.to, m.fill, m.width, cap);
    if (m.dash.length) ctx.setLineDash([]);
    drawPattern(ctx, m, p.from, p.to);
  }
  if (m.look === 'broken') for (const p of m.pieces) splinter(ctx, p.from, p.to, m.width + OUTLINE_PX * 2);
  const f = m.erase && frame(m.from, m.to);
  if (f) {
    const k = m.width / 2 + OUTLINE_PX;
    ctx.globalAlpha = 1;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineCap = cap;
    ctx.setLineDash(ERASE_DASH);
    ctx.beginPath();
    for (const p of [off(m.from, f.n, k), off(m.to, f.n, k), off(m.to, f.n, -k), off(m.from, f.n, -k)]) ctx.lineTo(p.x, p.y);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
  }
  done();
}

/** A jagged ink end on a broken stub. */
function splinter(ctx: CanvasRenderingContext2D, a: Vec2, b: Vec2, width: number): void {
  const f = frame(a, b);
  if (!f) return;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  const half = width / 2;
  const teeth = 3;
  for (let i = 0; i <= teeth * 2; i++) {
    const k = -half + (width * i) / (teeth * 2);
    const p = off({ x: b.x + f.d.x * (i % 2 ? 3 : -1), y: b.y + f.d.y * (i % 2 ? 3 : -1) }, f.n, k);
    if (i) ctx.lineTo(p.x, p.y);
    else ctx.moveTo(p.x, p.y);
  }
  ctx.stroke();
}

export function drawJoint(ctx: CanvasRenderingContext2D, j: DrawnJoint): void {
  // Only a faded joint needs its state saved: the rest set every style they use.
  if (j.alpha) {
    ctx.save();
    ctx.globalAlpha = j.alpha;
  }
  ctx.beginPath();
  ctx.arc(j.at.x, j.at.y, j.radius, 0, Math.PI * 2);
  ctx.fillStyle = j.fill;
  ctx.fill();
  ctx.strokeStyle = j.ring.colour;
  ctx.lineWidth = j.ring.width;
  ctx.stroke();
  if (j.alpha) ctx.restore();
}

/** An anchor: its footing, then the triangle (and wheels), then a soil anchor's tag. */
export function drawAnchor(ctx: CanvasRenderingContext2D, a: DrawnAnchor): void {
  const { x, y } = a.at;
  const k = a.size;
  const baseY = y + 1.33 * k;
  ctx.save();
  ctx.lineJoin = 'round';
  const wheelY = baseY + 0.42 * k;
  const groundY = a.symbol === 'roller' ? wheelY + 0.4 * k : baseY;
  if (a.ground === 'rock' || a.ground === 'soil') {
    const half = 1.7 * k;
    if (a.ground === 'rock') {
      ctx.fillStyle = STRUCTURE_COLOURS.rockFooting;
      ctx.fillRect(x - half, groundY, 2 * half, 0.75 * k);
      ctx.strokeStyle = STRUCTURE_COLOURS.rockHatch;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let hx = x - half + 3; hx < x + half; hx += 7) {
        ctx.moveTo(hx, groundY + 0.75 * k);
        ctx.lineTo(Math.min(hx + 0.75 * k, x + half), groundY);
      }
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - half, groundY, 2 * half, 0.75 * k);
    } else {
      for (const sx of [-half * 0.6, half * 0.6]) {
        ctx.fillStyle = STRUCTURE_COLOURS.soilStakes;
        ctx.fillRect(x + sx - 0.14 * k, groundY + 0.4 * k, 0.28 * k, 0.8 * k);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + sx - 0.14 * k, groundY + 0.4 * k, 0.28 * k, 0.8 * k);
      }
      ctx.fillStyle = STRUCTURE_COLOURS.soilPlate;
      ctx.fillRect(x - half, groundY, 2 * half, 0.45 * k);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - half, groundY, 2 * half, 0.45 * k);
    }
  }
  ctx.beginPath();
  ctx.moveTo(x, y - 0.22 * k);
  ctx.lineTo(x - k, baseY);
  ctx.lineTo(x + k, baseY);
  ctx.closePath();
  ctx.fillStyle = a.loose ? '#ffffff' : INK;
  ctx.fill();
  if (a.loose) {
    ctx.strokeStyle = '#d32f2f';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (a.symbol === 'roller') {
    for (const sx of [-0.55 * k, 0.55 * k]) {
      ctx.beginPath();
      ctx.arc(x + sx, wheelY, 0.38 * k, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  if (a.tag) {
    ctx.font = '600 11px system-ui, sans-serif';
    const w = textWidth(ctx, a.tag) + 10;
    const ty = groundY + 0.45 * k + 0.9 * k + 4;
    ctx.fillStyle = STRUCTURE_COLOURS.tagFill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect?.(x - w / 2, ty, w, 16, 4);
    if (!ctx.roundRect) ctx.rect(x - w / 2, ty, w, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = STRUCTURE_COLOURS.tagText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(a.tag, x, ty + 8.5);
  }
  ctx.restore();
}

/** A pier's block: a ghost with its price, or a faceted concrete column with a cap. `box` is its screen rectangle. */
export function drawPier(ctx: CanvasRenderingContext2D, p: DrawnPier, box: { x: number; y: number; w: number; h: number }): void {
  const { x, y, w, h } = box;
  ctx.save();
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = p.fill;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 1;
  if (!p.dashed) {
    // Facets: a lighter left face and a darker right face, and a cap.
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x, y, w * 0.28, h);
    ctx.fillStyle = 'rgba(30,27,46,0.12)';
    ctx.fillRect(x + w * 0.72, y, w * 0.28, h);
    ctx.fillStyle = STRUCTURE_COLOURS.concreteCap;
    ctx.fillRect(x - 3, y, w + 6, Math.min(10, h * 0.12));
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 3, y, w + 6, Math.min(10, h * 0.12));
  }
  ctx.setLineDash(p.dashed ? [6, 5] : []);
  ctx.strokeStyle = p.outline.colour;
  ctx.lineWidth = p.outline.width;
  ctx.strokeRect(x, y, w, h);
  ctx.setLineDash([]);
  // A level without a riverbed keeps its one-line tag in the middle of the column; the others' tags come later (drawPierTag).
  if (p.tag && !p.tagBox && !p.water) {
    ctx.font = '600 12px system-ui, sans-serif';
    const tw = textWidth(ctx, p.tag) + 12;
    const cx = x + w / 2;
    const cy = y + h / 2;
    ctx.fillStyle = STRUCTURE_COLOURS.tagFill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect?.(cx - tw / 2, cy - 10, tw, 20, 5);
    if (!ctx.roundRect) ctx.rect(cx - tw / 2, cy - 10, tw, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = STRUCTURE_COLOURS.tagText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.tag, cx, cy + 0.5);
  }
  ctx.restore();
}

/** A pier's tag on a level with a riverbed (M16b, AC-M16-09): a white box with an ink outline, the price and the water on two lines. */
export function drawPierTag(ctx: CanvasRenderingContext2D, p: DrawnPier): void {
  const b = p.tagBox;
  if (!b || !p.tag) return;
  ctx.save();
  ctx.font = TAG_FONT;
  ctx.fillStyle = STRUCTURE_COLOURS.tagFill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect?.(b.x, b.y, b.w, b.h, 5);
  if (!ctx.roundRect) ctx.rect(b.x, b.y, b.w, b.h);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = STRUCTURE_COLOURS.tagText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = p.depthTag ? [p.tag, p.depthTag] : [p.tag];
  const step = 14;
  lines.forEach((line, i) => ctx.fillText(line, b.x + b.w / 2, b.y + b.h / 2 + (i - (lines.length - 1) / 2) * step + 0.5));
  ctx.restore();
}

/** The goal: an ink pole 1.6 m tall (`top` is its top, `base` its foot) and a 3 × 2 chequered flag, `cloth` px (0.9 × 0.6 m, at least 24 × 16). */
export function drawFlag(ctx: CanvasRenderingContext2D, base: Vec2, top: Vec2, cloth: { width: number; height: number }, wave?: readonly number[]): void {
  const [ink, light, dark] = STRUCTURE_COLOURS.flag;
  ctx.save();
  stroke(ctx, base, top, ink, 2, 'butt');
  const cell = cloth.width / 3;
  // The win's wave (M14b): each column of the cloth moves up or down by its own amount; the pole stays put.
  const dy = (col: number) => wave?.[Math.min(col, 2)] ?? 0;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.fillStyle = (row + col) % 2 ? dark : light;
      ctx.fillRect(top.x + col * cell, top.y + row * cell + dy(col), cell, cell);
    }
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.5;
  if (!wave) ctx.strokeRect(top.x, top.y, cloth.width, cloth.height);
  else {
    ctx.beginPath();
    for (let col = 0; col <= 3; col++) ctx.lineTo(top.x + col * cell, top.y + dy(col));
    for (let col = 3; col >= 0; col--) ctx.lineTo(top.x + col * cell, top.y + cell * 2 + dy(col));
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}
