// Draws one vehicle from what `drawnVehicles` says (M14b, AC-M14-10, 11): each type has its own shape, its pattern and its roundel.
// Shapes are written in metres in the vehicle's own frame (x forward from the rear of the body, y up from the wheels' contact line)
// and drawn tilted with the wheels; everything lies inside the box the hook reports, except a wagon's coupling to the carriage ahead.
import { INK } from './looks';
import { VEHICLE_LOOKS, type DrawnVehicle, type VehicleLook } from './vehicle-looks';

type Ctx = CanvasRenderingContext2D;

/** A closed path through points given as [x, up]. */
function poly(ctx: Ctx, pts: readonly (readonly [number, number])[]): void {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, -y) : ctx.moveTo(x, -y)));
  ctx.closePath();
}

function rect(ctx: Ctx, x0: number, y0: number, x1: number, y1: number): void {
  ctx.beginPath();
  ctx.rect(x0, -y1, x1 - x0, y1 - y0);
}

function filled(ctx: Ctx, colour: string): void {
  ctx.fillStyle = colour;
  ctx.fill();
}

/** Fill the current path, outline it, then leave the path as it was. */
function body(ctx: Ctx, colour: string, line: number): void {
  filled(ctx, colour);
  ctx.strokeStyle = INK;
  ctx.lineWidth = line;
  ctx.stroke();
}

function hatch(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, colour: string, line: number): void {
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = colour;
  ctx.lineWidth = line * 1.3;
  ctx.beginPath();
  for (let x = x0 - (y1 - y0); x < x1; x += 0.42) {
    ctx.moveTo(x, -y0);
    ctx.lineTo(x + (y1 - y0), -y1);
  }
  ctx.stroke();
  ctx.restore();
}

function dots(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, colour: string): void {
  ctx.save();
  ctx.clip();
  ctx.fillStyle = colour;
  let row = 0;
  for (let y = y0 + 0.2; y < y1; y += 0.4, row++) {
    for (let x = x0 + (row % 2 ? 0.3 : 0.1); x < x1; x += 0.4) {
      ctx.beginPath();
      ctx.arc(x, -y, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function wheel(ctx: Ctx, l: VehicleLook, x: number, line: number): void {
  const r = l.wheelRadiusM;
  ctx.beginPath();
  ctx.arc(x, -r, r, 0, Math.PI * 2);
  filled(ctx, l.wheel);
  ctx.strokeStyle = INK;
  ctx.lineWidth = line;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, -r, r * 0.45, 0, Math.PI * 2);
  filled(ctx, l.hub);
}

/** The number on a convoy's truck or a wagon, at least 8 px in radius. */
function roundel(ctx: Ctx, l: VehicleLook, x: number, y: number, dv: DrawnVehicle, line: number): void {
  const radius = Math.max(0.3, 8 / (Math.hypot(dv.box[1].x - dv.box[0].x, dv.box[1].y - dv.box[0].y) / l.lengthM));
  ctx.beginPath();
  ctx.arc(x, -y, radius, 0, Math.PI * 2);
  filled(ctx, l.trim);
  ctx.strokeStyle = INK;
  ctx.lineWidth = line;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `700 ${radius * 1.5}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(dv.number), x, -y + radius * 0.08);
}

function car(ctx: Ctx, l: VehicleLook, dv: DrawnVehicle, line: number): void {
  // A small, bubbly van.
  ctx.beginPath();
  ctx.moveTo(0.1, -0.3);
  ctx.lineTo(0.1, -1.4);
  ctx.quadraticCurveTo(0.1, -2.0, 0.8, -2.0);
  ctx.lineTo(2.2, -2.0);
  ctx.quadraticCurveTo(2.9, -1.95, 3.25, -1.2);
  ctx.lineTo(3.6, -1.0);
  ctx.lineTo(3.6, -0.3);
  ctx.closePath();
  body(ctx, dv.body, line);
  dots(ctx, 0.1, 0.3, 3.6, 2.0, dv.pattern.colour);
  poly(ctx, [[0.45, 1.85], [1.5, 1.85], [1.5, 1.2], [0.45, 1.2]]);
  filled(ctx, l.windows);
  poly(ctx, [[1.65, 1.85], [2.3, 1.85], [2.9, 1.25], [1.65, 1.2]]);
  filled(ctx, l.windows);
  rect(ctx, 0.1, 0.45, 3.6, 0.6);
  filled(ctx, l.trim);
  ctx.beginPath();
  ctx.arc(3.45, -0.85, 0.12, 0, Math.PI * 2);
  filled(ctx, l.trim);
  wheel(ctx, l, 0.45, line);
  wheel(ctx, l, 2.95, line);
}

function truck(ctx: Ctx, l: VehicleLook, dv: DrawnVehicle, line: number): void {
  // A box trailer in two-tone faces with a cream stripe, and a cream cab with a sloped nose.
  const lit = dv.body;
  const shaded = dv.pattern.colour;
  rect(ctx, 0.05, 0.45, 3.9, 2.6);
  body(ctx, lit, line);
  ctx.save();
  rect(ctx, 0.05, 0.45, 3.9, 2.6);
  ctx.clip();
  rect(ctx, 0.05, 0.45, 3.9, 1.5);
  filled(ctx, shaded);
  ctx.restore();
  rect(ctx, 0.05, 0.62, 3.9, 0.78);
  filled(ctx, l.trim);
  rect(ctx, 0.05, 0.45, 3.9, 2.6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = line;
  ctx.stroke();
  poly(ctx, [[4.0, 0.45], [4.0, 2.05], [4.9, 2.05], [5.7, 1.2], [5.7, 0.45]]);
  body(ctx, l.trim, line);
  poly(ctx, [[4.15, 1.9], [4.8, 1.9], [5.35, 1.3], [4.15, 1.3]]);
  filled(ctx, l.windows);
  if (dv.number) roundel(ctx, l, 2.0, 1.6, dv, line * 0.8);
  wheel(ctx, l, 1.0, line);
  wheel(ctx, l, 5.0, line);
}

function heavy(ctx: Ctx, l: VehicleLook, dv: DrawnVehicle, line: number): void {
  // A teal cab and flatbed, a hatched crate, an exhaust stack, three axles.
  rect(ctx, 5.15, 0.9, 5.3, 2.6);
  body(ctx, l.wheel, line * 0.8);
  rect(ctx, 0.05, 0.55, 5.2, 1.0);
  body(ctx, dv.body, line);
  rect(ctx, 0.05, 0.62, 5.2, 0.72);
  filled(ctx, l.trim);
  rect(ctx, 0.3, 1.0, 4.4, 2.4);
  body(ctx, dv.body, line);
  rect(ctx, 0.3, 1.0, 4.4, 2.4);
  hatch(ctx, 0.3, 1.0, 4.4, 2.4, dv.pattern.colour, line);
  rect(ctx, 0.3, 1.0, 4.4, 2.4);
  ctx.strokeStyle = INK;
  ctx.lineWidth = line;
  ctx.stroke();
  poly(ctx, [[5.3, 0.55], [5.3, 2.2], [6.5, 2.2], [7.2, 1.5], [7.2, 0.55]]);
  body(ctx, dv.body, line);
  poly(ctx, [[5.5, 2.05], [6.3, 2.05], [6.8, 1.5], [5.5, 1.45]]);
  filled(ctx, l.windows);
  rect(ctx, 7.0, 0.7, 7.2, 0.85);
  filled(ctx, l.trim);
  wheel(ctx, l, 1.0, line);
  wheel(ctx, l, 2.5, line);
  wheel(ctx, l, 6.5, line);
}

function monster(ctx: Ctx, l: VehicleLook, dv: DrawnVehicle, line: number): void {
  // Raised pickup: crossed suspension links and angled shocks.
  for (const [x, y] of [[1, 3.9], [4.5, 1.6]]) {
    poly(ctx, [[x, 0.9], [x, 1.2], [y, 2.25], [y, 1.95]]);
    body(ctx, l.trim, line);
  }
  for (const [x, d] of [[1, 1], [4.5, -1]]) {
    poly(ctx, [[x, 1.25], [x + 0.3 * d, 1.25], [x + 0.65 * d, 2.2], [x + 0.35 * d, 2.2]]);
    body(ctx, l.trim, line);
  }
  poly(ctx, [[0.05, 2.12], [0.05, 2.9], [2.15, 2.9], [2.35, 3.65], [3.55, 3.65], [4.25, 2.95], [5.15, 2.9], [5.45, 2.65], [5.45, 2.12]]);
  body(ctx, dv.body, line);
  poly(ctx, [[2.45, 3.48], [3.48, 3.48], [4, 2.98], [2.33, 2.98]]);
  body(ctx, l.windows, line * 0.65);
  poly(ctx, [[3.2, 2.94], [2.4, 2.53], [3.12, 2.59], [2.78, 2.17], [4.05, 2.72], [3.32, 2.64], [3.55, 2.94]]);
  body(ctx, dv.pattern.colour, line * 0.5);
  block(ctx, l.trim, 0.05, 2.12, 5.45, 2.26);
  for (const x of [1, 4.5]) {
    wheel(ctx, l, x, line);
    // Broad tread marks within each tyre's radius, centred on the axle.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.16;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath();
      ctx.arc(x, -1, 0.87, a, a + 0.32);
      ctx.stroke();
    }
  }
}

/** A filled box, with no outline. */
function block(ctx: Ctx, colour: string, x0: number, y0: number, x1: number, y1: number): void {
  rect(ctx, x0, y0, x1, y1);
  filled(ctx, colour);
}

function locomotive(ctx: Ctx, l: VehicleLook, dv: DrawnVehicle, line: number): void {
  // A small steam engine: cab at the back, round-nosed boiler, chimney, dome, cowcatcher and two big driving wheels on a rod.
  poly(ctx, [[0.2, 0.6], [0.2, 2.2], [2.7, 2.2], [2.7, 1.8], [7.9, 1.8], [8.35, 1.55], [8.35, 0.6]]);
  body(ctx, dv.body, line);
  block(ctx, l.wheel, 0.05, 2.15, 2.9, 2.4);
  block(ctx, l.windows, 0.8, 1.45, 2.1, 2.0);
  block(ctx, l.trim, 0.2, 1.05, 7.3, 1.2);
  block(ctx, l.trim, 4.2, 0.6, 4.35, 1.8);
  block(ctx, l.wheel, 7.3, 0.6, 8.35, 1.7);
  poly(ctx, [[7.6, 1.75], [7.45, 2.4], [8.2, 2.4], [8.05, 1.75]]);
  body(ctx, l.wheel, line);
  ctx.beginPath();
  ctx.arc(5.5, -1.8, 0.35, Math.PI, 0);
  body(ctx, l.trim, line);
  poly(ctx, [[8.3, 0.75], [8.95, 0.1], [8.1, 0.1]]);
  body(ctx, l.wheel, line);
  block(ctx, l.wheel, 0.05, 0.6, 8.4, 0.9);
  const big = { ...l, wheelRadiusM: 0.65 };
  wheel(ctx, big, 3.5, line);
  wheel(ctx, big, 5.2, line);
  block(ctx, l.trim, 3.5, 0.55, 5.2, 0.72);
  for (const x of [0.5, 2.0, 7.0, 8.5]) wheel(ctx, l, x, line);
}

function wagon(ctx: Ctx, l: VehicleLook, dv: DrawnVehicle, line: number): void {
  // A planked wagon with its number, and the coupling to the carriage ahead.
  block(ctx, l.wheel, 9.3, 0.7, 11.1, 0.95);
  rect(ctx, 0.05, 0.55, 9.35, 2.2);
  body(ctx, dv.body, line);
  ctx.beginPath();
  for (let x = 1; x < 9; x += 0.93) {
    ctx.moveTo(x, -0.6);
    ctx.lineTo(x, -2.15);
  }
  ctx.strokeStyle = dv.pattern.colour;
  ctx.stroke();
  roundel(ctx, l, 4.7, 1.38, dv, line * 0.8);
  for (const x of [0.5, 2.0, 7.0, 8.5]) wheel(ctx, l, x, line);
}

/** One vehicle, in its look: tilted with its wheels, at its alpha, with its outline (a dashed one for a ghost). */
export function drawVehicle(ctx: Ctx, dv: DrawnVehicle): void {
  const l = VEHICLE_LOOKS[dv.type];
  const [rb, fb] = dv.box;
  const s = Math.hypot(fb.x - rb.x, fb.y - rb.y) / l.lengthM;
  if (!(s > 0)) return;
  ctx.save();
  ctx.translate(rb.x, rb.y);
  ctx.rotate(dv.tilt);
  ctx.scale(s, s);
  ctx.globalAlpha = dv.alpha;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.setLineDash(dv.outline.dash.map((d) => d / s));
  const line = dv.outline.width / s;
  if (dv.type === 'car') car(ctx, l, dv, line);
  else if (dv.type === 'truck') truck(ctx, l, dv, line);
  else if (dv.type === 'heavy-truck') heavy(ctx, l, dv, line);
  else if (dv.type === 'monster-truck') monster(ctx, l, dv, line);
  else if (dv.type === 'locomotive') locomotive(ctx, l, dv, line);
  else wagon(ctx, l, dv, line);
  ctx.restore();
}
