// The compare view (M9, AC-M9-17): your design and the solution side by side in Force Analysis colours, under Force
// Analysis's load case and slider, with the key figures. It replaces the main canvas, and its two panes share one camera,
// so panning or zooming either moves both. DOM. Nothing in it edits the design.
import type { Vec2 } from '../core/geometry';
import { counterpartMember } from '../learning/compare';
import { referenceOf } from '../learning/solution';
import type { CompareData, Game } from '../game';
import { Camera, frameScene } from '../render/camera';
import { sceneOfInterest } from '../render/scene-of-interest';
import { backingSize } from '../render/canvas-size';
import { drawComparePane } from '../render/compare-view';
import type { DrawnVehicle } from '../render/vehicle-looks';
import { CameraInput } from './input';
import { iconise } from './chrome';
import { el } from './dom';

/** Margin round the build area in the first view (metres). */
const MARGIN_M = 1;

const LABELS: Record<string, string> = { cost: 'Cost', members: 'Members', utilisation: 'Highest load', tension: 'Most tension', compression: 'Most compression', unstable: 'Status' };

export interface ComparePaneInfo {
  side: 'mine' | 'solution';
  /** The IDs of the members highlighted in this pane: your differing members, or their counterparts in the solution. */
  highlighted: string[];
  stable: boolean;
  members: { id: string; state: 'tension' | 'compression' | 'slack'; force: number; capacity: number; utilisation: number; colour: string; dashed: boolean }[];
  freeJoints: string[];
  vehicle: null | { wheels: Vec2[]; frontX: number };
  critical: { kind: 'member' | 'anchor'; id: string; utilisation: number } | null;
  figures: Record<string, string>;
  camera: { center: Vec2; zoom: number };
  rect: { x: number; y: number; width: number; height: number };
}

export interface CompareInfo {
  loadCase: 'self-weight' | 'vehicle' | 'envelope';
  vehiclePosition: number;
  panes: ComparePaneInfo[];
  /** Where your materials differ from the solution's, in your design's member order (AC-M9-17). */
  materialDiffs: { yours: string; solution: string; yourMaterial: string; solutionMaterial: string }[];
  /** Your design's cost minus the solution's, in $. */
  costDifference: number;
  /** The text of the materials line. */
  materialLine: string;
}

export interface CompareView {
  update(): void;
  /** Draw both panes (called each frame by the app while the view is open). */
  draw(dpr: number): void;
  info(): CompareInfo | null;
  drawnVehicles(): DrawnVehicle[] | null;
  dispose(): void;
}

/** Two-finger pan and pinch zoom on a pane's canvas, moving the shared camera. */
class PaneTouch {
  private readonly touches = new Map<number, Vec2>();
  private gesture: { world: Vec2; dist: number; zoom: number } | null = null;
  private readonly off: (() => void)[] = [];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly camera: Camera,
    private readonly onChange: () => void,
  ) {
    const on = (type: string, fn: (e: PointerEvent) => void) => {
      canvas.addEventListener(type, fn as EventListener);
      this.off.push(() => canvas.removeEventListener(type, fn as EventListener));
    };
    on('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      e.preventDefault();
      this.touches.set(e.pointerId, this.local(e));
      canvas.setPointerCapture?.(e.pointerId);
      if (this.touches.size === 2) this.start();
    });
    on('pointermove', (e) => {
      if (e.pointerType !== 'touch' || !this.touches.has(e.pointerId)) return;
      this.touches.set(e.pointerId, this.local(e));
      if (this.gesture) this.move();
    });
    const up = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      this.touches.delete(e.pointerId);
      canvas.releasePointerCapture?.(e.pointerId);
      if (this.touches.size < 2) this.gesture = null;
    };
    on('pointerup', up);
    on('pointercancel', up);
  }

  dispose(): void {
    for (const f of this.off) f();
    this.off.length = 0;
  }

  private local(e: PointerEvent): Vec2 {
    const r = this.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private points(): [Vec2, Vec2] {
    const [a, b] = [...this.touches.values()];
    return [a, b];
  }

  private start(): void {
    const [a, b] = this.points();
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    this.gesture = { world: this.camera.screenToWorld(mid), dist: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)), zoom: this.camera.zoom };
  }

  private move(): void {
    const g = this.gesture!;
    const [a, b] = this.points();
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    this.camera.setView({ zoom: (g.zoom * Math.max(1, Math.hypot(b.x - a.x, b.y - a.y))) / g.dist });
    this.camera.keepWorldPointAt(g.world, mid);
    this.onChange();
  }
}

export function mountCompareView(root: HTMLElement, game: Game, mainCanvas: HTMLCanvasElement, onChange: () => void = () => undefined): CompareView {
  const view = el('div', { class: 'compare-view', 'data-testid': 'compare-view', role: 'region', 'aria-label': 'Compare with the solution' });
  const head = el('div', { class: 'compare-head' });
  const close = iconise(el('button', { type: 'button', 'data-testid': 'compare-close' }, 'Close'));
  close.addEventListener('mousedown', (e) => e.preventDefault());
  close.addEventListener('click', () => game.closeCompare());
  head.append(el('span', {}, 'Compare with my design'), close);
  const materialLine = el('div', { class: 'compare-material-diff', 'data-testid': 'compare-material-diff', role: 'status' });
  const panes = el('div', { class: 'compare-panes' });
  view.append(head, materialLine, panes);
  root.append(view);

  interface Pane {
    side: 'mine' | 'solution';
    el: HTMLElement;
    canvas: HTMLCanvasElement;
    figures: HTMLElement;
    ctx: CanvasRenderingContext2D;
    key: string;
  }
  const makePane = (side: 'mine' | 'solution', heading: string): Pane => {
    const section = el('section', { class: 'compare-pane', 'data-testid': 'compare-pane', 'data-side': side });
    const canvas = el('canvas', { class: 'compare-canvas', 'data-testid': 'compare-canvas' });
    const figures = el('div', { class: 'compare-figures' });
    section.append(el('h3', {}, heading), canvas, figures);
    panes.append(section);
    return { side, el: section, canvas, figures, ctx: canvas.getContext('2d')!, key: '' };
  };
  const mine = makePane('mine', 'Your design');
  const solution = makePane('solution', 'The solution');
  const both = [mine, solution];

  // A row that names a member highlights it in both panes while the pointer is over the row, or after a tap on it
  // (AC-M13-18); a second tap lets go.
  let hovered: { side: 'mine' | 'solution'; id: string } | null = null;
  let tapped: { side: 'mine' | 'solution'; id: string } | null = null;
  const rowOf = (pane: Pane, target: EventTarget | null) => {
    const row = (target as HTMLElement | null)?.closest<HTMLElement>('[data-member]');
    return row?.dataset.member ? { side: pane.side, id: row.dataset.member } : null;
  };
  const setRow = (what: 'hover' | 'tap', v: typeof hovered) => {
    const cur = what === 'hover' ? hovered : tapped;
    if (cur?.side === v?.side && cur?.id === v?.id) return;
    if (what === 'hover') hovered = v;
    else tapped = v;
    onChange();
  };
  for (const pane of both) {
    pane.figures.addEventListener('mouseover', (e) => setRow('hover', rowOf(pane, e.target)));
    pane.figures.addEventListener('mouseleave', () => setRow('hover', null));
    pane.figures.addEventListener('click', (e) => {
      const r = rowOf(pane, e.target);
      setRow('tap', r && tapped?.side === r.side && tapped.id === r.id ? null : r);
    });
  }
  /** The members highlighted in a pane: where the materials differ, and the member a row has picked out. */
  const highlightedIn = (p: Pane, diffs: string[]): string[] => {
    const out = [...diffs];
    const level = game.vehicleLevel;
    const ref = referenceOf(game.level);
    for (const pick of [hovered, tapped]) {
      if (!pick || !ref) continue;
      if (pick.side === p.side) out.push(pick.id);
      else {
        const other = pick.side === 'mine' ? counterpartMember(level, game.editor.design, ref, pick.id) : counterpartMember(level, ref, game.editor.design, pick.id);
        if (other) out.push(other);
      }
    }
    return [...new Set(out)];
  };

  // One camera for both panes: panning or zooming either moves both the same way (decision 11).
  const camera = new Camera({ minZoom: 5, maxZoom: 400 });
  let inputs: { dispose(): void }[] = [];
  let wasOpen = false;
  let needsFit = true;

  const open = () => {
    needsFit = true;
    const redraw = onChange;
    inputs = [
      new CameraInput(mine.canvas, window, camera, redraw),
      new CameraInput(solution.canvas, new EventTarget(), camera, redraw),
      new PaneTouch(mine.canvas, camera, redraw),
      new PaneTouch(solution.canvas, camera, redraw),
    ];
  };
  const shut = () => {
    for (const i of inputs) i.dispose();
    inputs = [];
  };

  const figureRows = (pane: Pane, data: CompareData) => {
    const figs = pane.side === 'mine' ? data.mine : data.solution;
    const f = figs.figures;
    const key = JSON.stringify([f, figs.figureMembers]);
    if (key === pane.key) return;
    pane.key = key;
    pane.figures.replaceChildren(
      ...Object.entries(f).map(([k, v]) => {
        const named = figs.figureMembers[k];
        const row = el('div', { class: 'compare-row', 'data-testid': 'compare-row', 'data-key': k });
        if (named) row.dataset.member = named;
        row.append(el('span', { class: 'compare-label' }, LABELS[k] ?? (k.startsWith('reaction-') ? `${k.slice(9)} reaction` : k)), el('span', { class: 'compare-value' }, v));
        return row;
      }),
    );
  };

  const update = () => {
    const isOpen = game.compareOpen && game.screen === 'build' && !game.test;
    view.hidden = !isOpen;
    mainCanvas.style.visibility = isOpen ? 'hidden' : '';
    if (isOpen && !wasOpen) open();
    if (!isOpen && wasOpen) {
      shut();
      hovered = null;
      tapped = null;
    }
    wasOpen = isOpen;
    if (!isOpen) return;
    const data = game.compareData();
    if (data) {
      for (const p of both) figureRows(p, data);
      if (materialLine.textContent !== data.materials.line) materialLine.textContent = data.materials.line;
    }
  };

  const sync = (p: Pane, dpr: number): boolean => {
    const rect = p.canvas.getBoundingClientRect();
    const size = backingSize(rect.width, rect.height, dpr);
    if (p.canvas.width !== size.width || p.canvas.height !== size.height) {
      p.canvas.width = size.width;
      p.canvas.height = size.height;
    }
    return rect.width > 0 && rect.height > 0;
  };

  let mineVehicles: DrawnVehicle[] = [];
  const draw = (dpr: number) => {
    mineVehicles = [];
    if (view.hidden) return;
    const data = game.compareData();
    const ref = referenceOf(game.level);
    if (!data || !ref) return;
    if (!sync(mine, dpr) || !sync(solution, dpr)) return;
    const rect = mine.canvas.getBoundingClientRect();
    camera.setViewport(rect.width, rect.height);
    if (needsFit) {
      // Each design's scene of interest, as AC-M13-02 frames it: the level's, widened to take in every joint of either design.
      // Both panes are the same size and share the camera, so one framing serves both.
      const scene = sceneOfInterest(game.level);
      for (const d of [game.editor.design, ref]) {
        for (const j of d.joints) {
          scene.minX = Math.min(scene.minX, j.x - MARGIN_M);
          scene.maxX = Math.max(scene.maxX, j.x + MARGIN_M);
          scene.minY = Math.min(scene.minY, j.y - MARGIN_M);
          scene.maxY = Math.max(scene.maxY, j.y + MARGIN_M);
        }
      }
      frameScene(camera, scene, { x: 0, y: 0, width: rect.width, height: rect.height });
      needsFit = false;
    }
    const level = game.vehicleLevel;
    mineVehicles = drawComparePane(mine.ctx, camera, level, game.editor.design, data.mine, dpr, highlightedIn(mine, data.materials.diffs.map((d) => d.yours)));
    drawComparePane(solution.ctx, camera, level, ref, data.solution, dpr, highlightedIn(solution, data.materials.diffs.map((d) => d.solution)));
  };

  const info = (): CompareInfo | null => {
    const data = view.hidden ? null : game.compareData();
    if (!data) return null;
    const paneInfo = (p: Pane, f: CompareData['mine']): ComparePaneInfo => {
      const r = p.canvas.getBoundingClientRect();
      return {
        side: p.side,
        highlighted: highlightedIn(p, data.materials.diffs.map((d) => (p.side === 'mine' ? d.yours : d.solution))),
        stable: f.stable,
        members: f.members.map((m) => ({ ...m })),
        freeJoints: [...f.freeJoints],
        vehicle: f.vehicle ? { wheels: f.vehicle.wheels.map((w) => ({ ...w })), frontX: f.vehicle.frontX } : null,
        critical: f.critical ? { ...f.critical } : null,
        figures: { ...f.figures },
        camera: { center: { ...camera.center }, zoom: camera.zoom },
        rect: { x: r.left, y: r.top, width: r.width, height: r.height },
      };
    };
    return {
      loadCase: data.loadCase,
      vehiclePosition: data.vehiclePosition,
      panes: [paneInfo(mine, data.mine), paneInfo(solution, data.solution)],
      materialDiffs: data.materials.diffs.map((d) => ({ ...d })),
      costDifference: data.materials.costDifference,
      materialLine: data.materials.line,
    };
  };

  update();
  const off = game.subscribe(() => update());
  return {
    update,
    draw,
    // Only the test hook calls it, so shipped builds leave it out (M25).
    info: typeof __BRIDGE_TEST_HOOK__ === 'undefined' || __BRIDGE_TEST_HOOK__ ? info : () => null,
    drawnVehicles: () => view.hidden ? null : mineVehicles,
    dispose() {
      off();
      shut();
      mainCanvas.style.visibility = '';
      view.remove();
    },
  };
}
