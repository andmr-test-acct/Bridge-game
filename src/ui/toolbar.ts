// Toolbar, HUD, placement tooltip and message toast (DOM). The test IDs are part
// of the M3 test contract (docs/acceptance/M03-builder.md).
import { MATERIAL_IDS, MATERIALS, type MaterialId } from '../core/materials';
import type { LevelSpec } from '../core/level';
import { PIER_BASE_PRICE, PIER_PRICE_PER_METRE } from '../core/level';
import { VEHICLE_CHOICES, isVehicleChoice, vehicleChoiceLabel } from '../core/vehicles';
import type { Game } from '../game';
import { HINT_COUNT, NO_HINTS_TITLE, hintButtonLabel, hintButtonTitle } from '../learning/hints';
import type { Camera } from '../render/camera';
import { hudModel } from './hud';
import { levelTitle } from './level-title';
import { leftRail, topBar } from './layout-dom';
import { ALL_LEVELS, packLabelOf, packOf } from '../levels/packs';
import { outcomeText, SLOW_MOTION } from './test-session';
import { setText } from './set-text';
import { ICON_PX, icon, iconise, setLabel } from './chrome';
import { mountGridMenu } from './grid-menu';

const MESSAGE_MS = 3000;

/** The main pack's toolbar: every material, the level's unavailable ones locked (as before M18). */
const MAIN_BUTTONS: readonly MaterialId[] = ['road', 'wood', 'steel', 'cable'];

/**
 * The material buttons a level's toolbar shows, in material-table order (M18a1, AC-M18-06). A pack with 'all-materials' (main,
 * the sandbox, a custom level) shows the four, and the level's unavailable ones are locked; one with 'own-materials' shows only
 * the level's own, and always Road, since wheels roll only on Road.
 */
export function toolbarMaterials(level: Pick<LevelSpec, 'id' | 'materials'>): MaterialId[] {
  if (packOf(level.id)?.toolbar !== 'own-materials') return [...MAIN_BUTTONS];
  return MATERIAL_IDS.filter((id) => id === 'road' || level.materials.includes(id));
}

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

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

/** The level's description, plus how buying a pier works when the level has a pier slot (AC-M6-23). */
export function levelNoteText(level: { description?: string; pierSlots?: { cost: number; priced?: string }[]; riverbed?: unknown }): string {
  const parts = level.description ? [level.description] : [];
  const slots = level.pierSlots ?? [];
  const slot = slots[0];
  if (slot) {
    // Several slots, or a riverbed, have their own wording (M16, AC-M16-08; revises AC-M6-23).
    const wet = level.riverbed !== undefined || slots.length > 1;
    const first = slots.some((s) => s.priced === 'depth')
      ? `Piers cost more in deeper water: ${money(PIER_BASE_PRICE)}, plus ${money(PIER_PRICE_PER_METRE)} for each metre of water.`
      : "Each pier's price is on its tag.";
    parts.push(
      wet ? `${first} To buy a pier, tap or click its price tag, or its outline in the water.` : `To buy the pier (${money(slot.cost)}), tap or click its dashed outline.`,
      `To sell it, tap it with the Erase tool, or tap it again ${wet ? 'in the water' : 'with the Build tool'}. A joint you've already built at its top attaches to it when you buy it.`,
    );
  }
  return parts.join(' ');
}

export interface Toolbar {
  update(): void;
  dispose(): void;
}

export function mountToolbar(root: HTMLElement, game: Game, camera: Camera): Toolbar {
  const b = () => game.builder;

  const bar = el('div', { class: 'toolbar', role: 'toolbar', 'aria-label': 'Builder tools' });
  const levelsBtn = iconise(button('levels-button', 'Levels', () => game.back()), ICON_PX.toolbar);
  levelsBtn.title = 'Back to level select';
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
  // The arrow beside Fit view: it says the size in use, hidden from sight at the usual 0.5 m (AC-M20-22).
  const grid = button('grid-size', '', () => {});
  grid.title = 'Grid size (G)';
  const gridWord = el('span', { class: 'sr' }, 'Grid ');
  const gridValue = el('span');
  grid.append(gridWord, gridValue, icon('chevron-down', ICON_PX.toolbar));
  const gridMenu = mountGridMenu(root, grid, b);
  const cancelPlacing = iconise(button('cancel-placement', 'Cancel', () => b().cancel()), ICON_PX.toolbar);
  cancelPlacing.title = 'Stop placing this member (Esc)';
  const erase = iconise(button('tool-erase', 'Erase', () => b().setTool('erase')), ICON_PX.toolbar);
  erase.title = 'Erase tool (E): click a piece to remove it';
  const road = button('lay-road', 'Lay road', () => b().layRoad());
  const analysis = button('analysis-toggle', 'Force Analysis', () => game.analysis.toggle());
  analysis.title = 'Force Analysis (F): see tension and compression; select a joint for its free body diagram';
  const fit = iconise(button('fit-view', 'Fit view', () => root.dispatchEvent(new CustomEvent('fit-view'))), ICON_PX.toolbar);
  fit.title = 'Frame the whole scene again';
  const clear = button('clear-design', 'Clear', () => game.clearDesign());
  clear.title = 'Clear the whole bridge (asks first; Undo brings it back)';
  const hint = button('hint-button', 'Hint', () => (game.hintsRevealed() >= HINT_COUNT ? root.dispatchEvent(new CustomEvent('show-hints')) : game.revealHint()));
  const undo = iconise(button('undo', 'Undo', () => b().undo()), ICON_PX.toolbar);
  undo.title = 'Undo (Ctrl+Z)';
  const redo = iconise(button('redo', 'Redo', () => b().redo()), ICON_PX.toolbar);
  redo.title = 'Redo (Ctrl+Y or Ctrl+Shift+Z)';
  const testStart = iconise(button('test-start', 'Test', () => game.startTest()), ICON_PX.toolbar);
  testStart.title = 'Test (T): drive the vehicles across and see if the bridge holds';
  testStart.classList.add('primary');
  // Sandbox only: which vehicle crosses (AC-M5-20).
  const vehicle = el('select', { 'data-testid': 'vehicle-picker', 'aria-label': 'Vehicle' });
  for (const c of VEHICLE_CHOICES) vehicle.append(el('option', { value: c }, vehicleChoiceLabel(c)));
  vehicle.addEventListener('change', () => isVehicleChoice(vehicle.value) && game.setVehicleChoice(vehicle.value));
  vehicle.title = 'The vehicle that crosses in Test mode and loads the bridge in Force Analysis';
  // Starting speed (AC-M5-24).
  const startSpeed = button('test-speed', '', () => game.setStartSpeed(game.startSpeed === 1 ? SLOW_MOTION : 1));
  startSpeed.title = 'Speed the test starts at: normal, or slow motion to watch closely';
  let shownMaterials = MAIN_BUTTONS.join(',');
  // Two rows, each with a left and a right group, in Tab order (AC-M20-17).
  const title = el('div', { class: 'level-title', 'data-testid': 'level-title' });
  const hud = el('div', { class: 'hud', 'aria-live': 'polite' });
  const split = el('span', { class: 'split' });
  split.append(fit, grid);
  const end = el('span', { class: 'tb-end' });
  end.append(analysis, hint, vehicle, startSpeed, testStart);
  const rows = [el('div', { class: 'tb-row' }), el('div', { class: 'tb-row' })];
  const sep = () => el('span', { class: 'sep', 'aria-hidden': 'true' });
  const lastSep = sep();
  rows[0].append(levelsBtn, title, undo, redo, clear, split, end);
  rows[1].append(toolBuild, toolSelect, erase, sep(), ...materials.filter((_, i) => MAIN_BUTTONS.includes(MATERIAL_IDS[i])), lastSep, road, mirror, cancelPlacing, hud);
  bar.append(...rows);
  const buildControls = [toolBuild, toolSelect, erase, mirror, grid, analysis, testStart, startSpeed];

  // Level note (AC-M6-23): the level's description, and how its pier works.
  const levelNote = el('div', { class: 'level-note', 'data-testid': 'level-note', role: 'note' });

  // Test bar (M5): shown in Test mode.
  const simBar = el('div', { class: 'sim-bar', role: 'toolbar', 'aria-label': 'Test controls', 'data-testid': 'sim-bar' });
  const t = () => game.test;
  const pause = iconise(button('sim-pause', 'Pause', () => t()?.pause()));
  pause.title = 'Pause (P)';
  const play = iconise(button('sim-play', 'Play', () => t()?.play()));
  play.title = 'Play at normal speed (P)';
  const slow = button('sim-slowmo', 'Slow-mo ¼×', () => t()?.slowMotion());
  slow.title = 'Slow motion: a quarter of normal speed (S)';
  const reset = iconise(button('sim-reset', 'Reset', () => game.resetTest()));
  reset.title = 'Back to building, with the design as it was (Esc)';
  const clock = el('span', { class: 'sim-clock', 'data-testid': 'sim-clock' });
  const status = el('span', { class: 'sim-status', 'data-testid': 'sim-status', role: 'status' });
  const legend = el('span', { class: 'legend stress' });
  legend.innerHTML = '<i class="ok"></i>&lt;60% <i class="warn"></i>60–90% <i class="danger"></i>&gt;90%';
  simBar.append(pause, play, slow, reset, clock, legend, status);
  leftRail(root).append(levelNote);
  root.append(simBar);

  // The figures, the bar, then the words, which a wide screen draws beside the figures (AC-M20-21).
  const figures = el('span', { class: 'figures' });
  const cost = el('span', { 'data-testid': 'hud-cost', class: 'hud-cost' });
  const budget = el('span', { 'data-testid': 'hud-budget' });
  figures.append(el('span', { class: 'sr' }, 'Cost '), cost, ' / ', budget);
  const meter = el('span', { class: 'meter', 'data-testid': 'hud-bar', 'aria-hidden': 'true' });
  const fill = el('span');
  meter.append(fill);
  const words = el('span', { class: 'words' });
  const left = el('span', { 'data-testid': 'hud-left' });
  const over = el('span', { 'data-testid': 'hud-over-budget', class: 'over' });
  const members = el('span', { 'data-testid': 'hud-members' });
  const noun = el('span');
  words.append(left, over, ' · ', members, noun);
  hud.append(figures, meter, words);

  const tooltip = el('div', { 'data-testid': 'placement-tooltip', class: 'tooltip' });
  const message = el('div', { 'data-testid': 'message', class: 'message', role: 'status' });
  topBar(root).append(bar);
  root.append(tooltip, message);

  let messageTimer: ReturnType<typeof setTimeout> | undefined;

  let menuLevel = game.level;
  // A folded rail opens for the grid's message, once a visit (AC-M20-24).
  let noteOpened = false;
  const update = () => {
    const builder = b();
    const level = game.level;
    const session = game.test;
    const testing = !!session;
    const building = game.screen === 'build';
    bar.hidden = !building;
    // The HUD keeps its place in the replay, so the toolbar's rows don't move (AC-M13-03).
    hud.style.visibility = game.replay ? 'hidden' : '';
    // A level outside the main pack carries its pack's title, small, under its name (M18, AC-M18-05).
    const packLabel = game.place.kind === 'level' ? packLabelOf(game.level.id) : null;
    const titleText = levelTitle(game.place, game.level, ALL_LEVELS);
    if (title.dataset.text !== titleText) {
      title.dataset.text = titleText;
      // A pack level: its number above its name, "Level 4" or the collection's title and number (AC-M20-20).
      const at = game.place.kind === 'level' ? titleText.indexOf(' · ') : -1;
      const name = el('span', { class: 'name' }, at < 0 ? titleText : titleText.slice(at + 3));
      name.title = name.textContent!;
      title.replaceChildren(name);
      if (at >= 0) {
        const number = el('span', { class: 'number' });
        const n = titleText.slice(0, at);
        if (packLabel) number.append(el('span', { 'data-testid': 'level-pack-label' }, packLabel), n.slice(n.lastIndexOf(' ')));
        else number.append(n);
        title.prepend(number, el('span', { class: 'sr' }, ' · '));
      }
    }
    levelsBtn.hidden = game.place.kind === 'custom';
    setLabel(levelsBtn, game.place.kind === 'sandbox' ? 'Menu' : 'Levels');
    levelsBtn.disabled = testing;
    toolBuild.setAttribute('aria-pressed', String(builder.tool === 'build'));
    toolSelect.setAttribute('aria-pressed', String(builder.tool === 'select'));
    erase.setAttribute('aria-pressed', String(builder.tool === 'erase'));
    const shown = toolbarMaterials(level);
    // Only the buttons the level shows are on the page (a Stone arch has no Wood button at all, AC-M18-14), in table order.
    const shownKey = shown.join(',');
    if (shownKey !== shownMaterials) {
      shownMaterials = shownKey;
      for (const [i, id] of MATERIAL_IDS.entries()) {
        if (shown.includes(id)) lastSep.before(materials[i]);
        else materials[i].remove();
      }
    }
    MATERIAL_IDS.forEach((id, i) => {
      const btn = materials[i];
      btn.hidden = !shown.includes(id);
      const allowed = level.materials.includes(id);
      const m = MATERIALS[id];
      btn.disabled = !allowed;
      btn.title = allowed ? `${m.name}: $${m.costPerMetre}/m, max ${m.maxLength} m` : 'Locked on this level';
      btn.setAttribute('aria-pressed', String(allowed && builder.material === id));
    });
    mirror.setAttribute('aria-pressed', String(game.editor.mirror));
    setText(gridValue, `${builder.gridSize} m`);
    gridValue.className = builder.gridSize === 0.5 ? 'sr' : '';
    gridMenu.update(!building || testing || game.compareOpen || game.modalOpen || menuLevel !== level);
    menuLevel = level;
    road.disabled = testing || game.compareOpen || !game.editor.canLayRoad;
    road.title =
      level.pack === 'world'
        ? 'The road is part of this puzzle: lay it piece by piece.'
        : game.editor.canLayRoad
          ? 'Lay Road across the gap in 2 m pieces (one undo)'
          : "There's already road on the bridge. Undo or Clear to lay it again.";
    cancelPlacing.style.visibility = !builder.placing || !!game.test ? 'hidden' : '';
    cancelPlacing.tabIndex = cancelPlacing.style.visibility ? -1 : 0;
    analysis.setAttribute('aria-pressed', String(game.analysis.open));
    undo.disabled = !game.editor.canUndo;
    redo.disabled = !game.editor.canRedo;
    if (testing) {
      for (const c of [...buildControls, ...materials, undo, redo]) c.disabled = true;
    } else if (game.compareOpen) {
      // Nothing in the compare view edits the design (AC-M9-17).
      for (const c of buildControls) c.disabled = false;
      for (const c of [toolBuild, toolSelect, erase, mirror, grid, ...materials, undo, redo]) c.disabled = true;
    } else {
      for (const c of buildControls) c.disabled = false;
    }
    // Looking never changes the bridge (AC-M19-13).
    if (game.analysis.open) erase.disabled = true;

    // The Hint button (M8): hidden in the sandbox; disabled on a level without hints, when none are left, and while testing.
    const revealed = game.hintsRevealed();
    hint.hidden = game.place.kind === 'sandbox';
    // With all four revealed and the hints out of sight (the panel hidden, or the rail collapsed) it brings them back (AC-M14-35).
    const hidden = game.hintsCollapsed || root.querySelector<HTMLElement>('.left-rail')?.dataset.collapsed === 'true';
    setText(hint, game.hintsAvailable ? hintButtonLabel(revealed, hidden) : 'Hint');
    hint.title = game.hintsAvailable ? hintButtonTitle(revealed, hidden) : NO_HINTS_TITLE;
    hint.disabled = testing || !game.hintsAvailable || (revealed >= HINT_COUNT && !hidden) || game.modalOpen;
    clear.disabled = !game.canClear;

    vehicle.hidden = !game.canChooseVehicle;
    vehicle.value = game.vehicleChoice;
    vehicle.disabled = testing;
    const slowStart = game.startSpeed !== 1;
    setText(startSpeed, slowStart ? 'Speed: Slow-mo ¼×' : 'Speed: Normal');
    startSpeed.setAttribute('aria-pressed', String(slowStart));

    simBar.hidden = !testing || !building || !!game.replay;
    const note = levelNoteText(level);
    const key = note + game.gridNote;
    if (levelNote.dataset.text !== key) {
      levelNote.dataset.text = key;
      levelNote.textContent = note;
      if (game.gridNote) {
        const p = el('p', { 'data-testid': 'grid-note' });
        p.innerHTML =
          game.gridNote === 'first'
            ? 'This level starts with a finer <b>0.25&nbsp;m&nbsp;grid</b>. You can change it with the arrow beside <b>Fit view</b>.'
            : 'This level starts on the <b>0.25&nbsp;m&nbsp;grid</b> too.';
        levelNote.append(p);
      }
    }
    levelNote.hidden = !building || testing || !note || game.tourShown;
    if (session) {
      const ended = session.ended;
      for (const c of [pause, play, slow]) c.disabled = ended;
      pause.setAttribute('aria-pressed', String(!ended && session.paused));
      play.setAttribute('aria-pressed', String(!ended && !session.paused && session.speed === 1));
      slow.setAttribute('aria-pressed', String(!ended && !session.paused && session.speed !== 1));
      setText(clock, `${session.time.toFixed(1)} s`);
      const o = session.sim.outcome;
      setText(status, outcomeText(o));
      status.dataset.outcome = o?.outcome ?? '';
    }

    const model = hudModel({ cost: game.editor.cost(), budget: level.budget, members: game.editor.design.members.length });
    setText(left, model.left);
    left.hidden = model.overBudget;
    setText(over, model.over);
    setText(noun, model.members === '1' ? ' member' : ' members');
    fill.style.width = `${model.used}%`;
    meter.classList.toggle('over', model.overBudget);
    setText(cost, model.cost);
    setText(budget, model.budget);
    setText(members, model.members);
    cost.classList.toggle('over', model.overBudget);
    cost.dataset.overBudget = String(model.overBudget);
    over.hidden = !model.overBudget;

    if (!game.gridNote) noteOpened = false;
    else if (!noteOpened) {
      noteOpened = true; // first: opening the rail calls this back at once
      const rail = leftRail(root);
      if (rail.dataset.collapsed === 'true') rail.querySelector<HTMLElement>('[data-testid="left-rail-toggle"]')!.click();
    }

    const preview = builder.placing ? builder.preview : null;
    if (preview) {
      const at = camera.worldToScreen(preview.to);
      const from = builder.placing!.from;
      const len = Math.hypot(preview.to.x - from.x, preview.to.y - from.y);
      setText(tooltip, preview.valid ? `${len.toFixed(2)} m · ${MATERIALS[builder.material].name}` : (preview.reason ?? 'Invalid'));
      tooltip.classList.toggle('invalid', !preview.valid);
      // On touch, above and to the left of the finger so it isn't hidden (AC-M12-02).
      tooltip.style.transform =
        builder.pointerType === 'touch'
          ? `translate(calc(${Math.round(at.x - 24)}px - 100%), calc(${Math.round(at.y - 24)}px - 100%))`
          : `translate(${Math.round(at.x + 14)}px, ${Math.round(at.y + 14)}px)`;
      tooltip.hidden = false;
    } else {
      tooltip.hidden = true;
    }

    const msg = builder.message;
    const age = msg ? Date.now() - msg.at : Infinity;
    if (msg && age < MESSAGE_MS) {
      setText(message, msg.text);
      message.hidden = false;
      clearTimeout(messageTimer);
      messageTimer = setTimeout(update, MESSAGE_MS - age + 10);
    } else {
      message.hidden = true;
      setText(message, '');
    }
  };

  update();
  return {
    update,
    dispose() {
      clearTimeout(messageTimer);
      gridMenu.dispose();
      bar.remove();
      simBar.remove();
      tooltip.remove();
      message.remove();
    },
  };
}
