// Toolbar, HUD, placement tooltip and message toast (DOM). The test IDs are part
// of the M3 test contract (docs/acceptance/M03-builder.md).
import { MATERIAL_IDS, MATERIALS } from '../core/materials';
import type { Game } from '../game';
import type { Camera } from '../render/camera';
import { hudModel } from './hud';
import { topLeftColumn } from './layout';
import { outcomeText } from './test-session';

const MESSAGE_MS = 3000;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text) e.textContent = text;
  return e;
}

function button(testId: string, label: string, onClick: () => void): HTMLButtonElement {
  const b = el('button', { type: 'button', 'data-testid': testId }, label);
  // Keep keyboard focus on the page so Space/Delete/Esc keep working.
  b.addEventListener('mousedown', (e) => e.preventDefault());
  b.addEventListener('click', onClick);
  return b;
}

export interface Toolbar {
  update(): void;
  dispose(): void;
}

export function mountToolbar(root: HTMLElement, game: Game, camera: Camera): Toolbar {
  const b = () => game.builder;

  const bar = el('div', { class: 'toolbar', role: 'toolbar', 'aria-label': 'Builder tools' });
  const toolBuild = button('tool-build', 'Build', () => b().setTool('build'));
  const toolSelect = button('tool-select', 'Select', () => b().setTool('select'));
  toolBuild.title = 'Build tool (B): click start, click end';
  toolSelect.title = 'Select tool (V): select, drag joints, Delete to remove';
  const materials = MATERIAL_IDS.map((id) => {
    const btn = button(`material-${id}`, MATERIALS[id].name, () => b().setMaterial(id));
    const swatch = el('span', { class: 'swatch', 'aria-hidden': 'true' });
    swatch.style.background = MATERIALS[id].colour;
    btn.prepend(swatch);
    return btn;
  });
  const mirror = button('mirror-toggle', 'Mirror', () => b().toggleMirror());
  mirror.title = 'Mirror tool (M): also place the reflected member';
  const grid = button('grid-size', '', () => b().cycleGrid());
  grid.title = 'Grid size (G)';
  const del = button('delete', 'Delete', () => b().deleteSelection());
  del.title = 'Delete the selected member or joint (Delete / Backspace)';
  const analysis = button('analysis-toggle', 'Force Analysis', () => game.analysis.toggle());
  analysis.title = 'Force Analysis (F): see tension and compression; select a joint for its free body diagram';
  const undo = button('undo', 'Undo', () => b().undo());
  undo.title = 'Undo (Ctrl+Z)';
  const redo = button('redo', 'Redo', () => b().redo());
  redo.title = 'Redo (Ctrl+Y or Ctrl+Shift+Z)';
  const testStart = button('test-start', '▶ Test', () => game.startTest());
  testStart.title = 'Test (T): drive the vehicles across and see if the bridge holds';
  testStart.classList.add('primary');
  bar.append(toolBuild, toolSelect, del, el('span', { class: 'sep' }), ...materials, el('span', { class: 'sep' }), mirror, grid, undo, redo, el('span', { class: 'sep' }), analysis, testStart);
  const buildControls = [toolBuild, toolSelect, mirror, grid, analysis, testStart];

  // Test bar (M5): shown in Test mode.
  const simBar = el('div', { class: 'sim-bar', role: 'toolbar', 'aria-label': 'Test controls', 'data-testid': 'sim-bar' });
  const t = () => game.test;
  const pause = button('sim-pause', '❚❚ Pause', () => t()?.pause());
  pause.title = 'Pause (P)';
  const play = button('sim-play', '▶ Play', () => t()?.play());
  play.title = 'Play at normal speed (P)';
  const slow = button('sim-slowmo', 'Slow-mo ¼×', () => t()?.slowMotion());
  slow.title = 'Slow motion: a quarter of normal speed (S)';
  const reset = button('sim-reset', '■ Reset', () => game.resetTest());
  reset.title = 'Back to building, with the design as it was (Esc)';
  const clock = el('span', { class: 'sim-clock', 'data-testid': 'sim-clock' });
  const status = el('span', { class: 'sim-status', 'data-testid': 'sim-status', role: 'status' });
  const legend = el('span', { class: 'legend stress' });
  legend.innerHTML = '<i class="ok"></i>&lt;60% <i class="warn"></i>60–90% <i class="danger"></i>&gt;90%';
  simBar.append(pause, play, slow, reset, clock, legend, status);
  topLeftColumn(root).append(simBar);

  const hud = el('div', { class: 'hud', 'aria-live': 'polite' });
  const cost = el('span', { 'data-testid': 'hud-cost', class: 'hud-cost' });
  const budget = el('span', { 'data-testid': 'hud-budget' });
  const members = el('span', { 'data-testid': 'hud-members' });
  const over = el('span', { 'data-testid': 'hud-over-budget', class: 'over-label' }, 'Over budget');
  hud.append(el('span', { class: 'label' }, 'Cost '), cost, el('span', { class: 'label' }, ' / '), budget, el('span', { class: 'label' }, ' · Members '), members, over);

  const tooltip = el('div', { 'data-testid': 'placement-tooltip', class: 'tooltip' });
  const message = el('div', { 'data-testid': 'message', class: 'message', role: 'status' });
  topLeftColumn(root).prepend(bar);
  root.append(hud, tooltip, message);

  let messageTimer: ReturnType<typeof setTimeout> | undefined;

  const update = () => {
    const builder = b();
    const level = game.level;
    const session = game.test;
    const testing = !!session;
    toolBuild.setAttribute('aria-pressed', String(builder.tool === 'build'));
    toolSelect.setAttribute('aria-pressed', String(builder.tool === 'select'));
    MATERIAL_IDS.forEach((id, i) => {
      const btn = materials[i];
      const allowed = level.materials.includes(id);
      const m = MATERIALS[id];
      btn.disabled = !allowed;
      btn.title = allowed ? `${m.name}: $${m.costPerMetre}/m, max ${m.maxLength} m` : 'Locked on this level';
      btn.setAttribute('aria-pressed', String(allowed && builder.material === id));
    });
    mirror.setAttribute('aria-pressed', String(game.editor.mirror));
    grid.textContent = `Grid ${builder.gridSize} m`;
    del.disabled = !builder.canDeleteSelection;
    analysis.setAttribute('aria-pressed', String(game.analysis.open));
    undo.disabled = !game.editor.canUndo;
    redo.disabled = !game.editor.canRedo;
    if (testing) {
      for (const c of [...buildControls, ...materials, del, undo, redo]) c.disabled = true;
    } else {
      for (const c of buildControls) c.disabled = false;
    }

    simBar.hidden = !testing;
    if (session) {
      pause.setAttribute('aria-pressed', String(session.paused));
      play.setAttribute('aria-pressed', String(!session.paused && session.speed === 1));
      slow.setAttribute('aria-pressed', String(!session.paused && session.speed !== 1));
      clock.textContent = `${session.sim.time.toFixed(1)} s`;
      const o = session.sim.outcome;
      status.textContent = outcomeText(o);
      status.dataset.outcome = o?.outcome ?? '';
    }

    const model = hudModel({ cost: game.editor.cost(), budget: level.budget, members: game.editor.design.members.length });
    cost.textContent = model.cost;
    budget.textContent = model.budget;
    members.textContent = model.members;
    cost.classList.toggle('over', model.overBudget);
    cost.dataset.overBudget = String(model.overBudget);
    over.hidden = !model.overBudget;

    const preview = builder.placing ? builder.preview : null;
    if (preview) {
      const at = camera.worldToScreen(preview.to);
      const from = builder.placing!.from;
      const len = Math.hypot(preview.to.x - from.x, preview.to.y - from.y);
      tooltip.textContent = preview.valid ? `${len.toFixed(2)} m · ${MATERIALS[builder.material].name}` : (preview.reason ?? 'Invalid');
      tooltip.classList.toggle('invalid', !preview.valid);
      tooltip.style.transform = `translate(${Math.round(at.x + 14)}px, ${Math.round(at.y + 14)}px)`;
      tooltip.hidden = false;
    } else {
      tooltip.hidden = true;
    }

    const msg = builder.message;
    const age = msg ? Date.now() - msg.at : Infinity;
    if (msg && age < MESSAGE_MS) {
      message.textContent = msg.text;
      message.hidden = false;
      clearTimeout(messageTimer);
      messageTimer = setTimeout(update, MESSAGE_MS - age + 10);
    } else {
      message.hidden = true;
    }
  };

  update();
  return {
    update,
    dispose() {
      clearTimeout(messageTimer);
      bar.remove();
      simBar.remove();
      hud.remove();
      tooltip.remove();
      message.remove();
    },
  };
}
