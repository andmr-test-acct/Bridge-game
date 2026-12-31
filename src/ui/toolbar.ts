// Toolbar, HUD, placement tooltip and message toast (DOM). The test IDs are part
// of the M3 test contract (docs/acceptance/M03-builder.md).
import { MATERIAL_IDS, MATERIALS } from '../core/materials';
import { VEHICLE_CHOICES, isVehicleChoice, vehicleChoiceLabel, type VehicleChoice } from '../core/vehicles';
import { DESTROY_WORDS as W } from '../learning/destroy-words';
import { inSandbox, unscored, type Game } from '../game';
import { HINT_COUNT, NO_HINTS_TITLE, hintButtonLabel, hintButtonTitle } from '../learning/hints';
import { forPointer, WORDS } from '../learning/intros';
import type { Camera } from '../render/camera';
import { MESSAGE_MS } from './builder';
import { hudModel } from './hud';
import { levelTitle } from './level-title';
import { leftRail, topBar } from './layout-dom';
import { ALL_LEVELS, packLabelOf } from '../levels/packs';
import { SLOW_MOTION } from './test-session';
import { setText } from './set-text';
import { ICON_PX, icon, iconise, setIcon, setLabel } from './chrome';
import { mountGridMenu } from './grid-menu';
import { placeLabel } from './piece-label';
import { button, el } from './dom';
import { mountFreeCopy } from './sandbox/free-copy';
import { money } from '../scoring/best';

export { toolbarMaterials } from '../learning/tool-state';

/** The level's description, and with pier slots what they cost and how to sell one (AC-M6-23; shorter since AC-M23-03, as the card and the tags say how to buy). */
export function levelNoteText(level: { description?: string; pierSlots?: { cost: number; priced?: string }[]; riverbed?: unknown }, pointerType = 'mouse'): string {
  const parts = level.description ? [level.description] : [];
  const slots = level.pierSlots ?? [];
  const slot = slots[0];
  if (slot) {
    // Several slots, or a riverbed, have their own wording (M16, AC-M16-08).
    if (level.riverbed !== undefined || slots.length > 1) parts.push(slots.some((s) => s.priced === 'depth') ? WORDS.pierPrice : "Each pier's price is on its tag.", forPointer(WORDS.pierSell, pointerType));
    else parts.push(`To buy the pier (${money(slot.cost)}), tap or click its dashed outline. To sell it, tap it with the Erase tool, or tap it again with the Build tool. A joint you've already built at its top attaches to it when you buy it.`);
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
  const tool = (x: HTMLButtonElement) => iconise(x, ICON_PX.toolbar);
  const toolBuild = tool(button('tool-build', 'Build', () => b().setTool('build')));
  const toolSelect = tool(button('tool-select', 'Select', () => b().setTool('select')));
  toolBuild.title = 'Build tool (B): click start, click end';
  toolSelect.title = 'Select tool (V): select, drag joints, Delete to remove';
  const materials = MATERIAL_IDS.map((id) => {
    const btn = button(`material-${id}`, MATERIALS[id].name, () => b().setMaterial(id));
    const swatch = el('span', { class: 'swatch', 'aria-hidden': 'true' });
    swatch.style.background = MATERIALS[id].colour;
    btn.classList.add('mat');
    swatch.dataset.material = id;
    btn.replaceChildren(swatch, el('span', {}, MATERIALS[id].name), el('small'));
    return btn;
  });
  const mirror = tool(button('mirror-toggle', 'Mirror', () => b().toggleMirror()));
  mirror.append(el('i', { class: 'switch' }));
  mirror.title = 'Mirror tool (M): also place the reflected member';
  // View opens a menu with Fit view and the grid's sizes; to a screen reader it also says the size in use (AC-M20-22).
  const grid = button('grid-size', 'View', () => {});
  grid.title = 'Fit view, and grid size (G)';
  const gridValue = el('span', { class: 'sr' });
  grid.append(gridValue, icon('chevron-down', ICON_PX.toolbar));
  const cancelPlacing = iconise(button('cancel-placement', 'Cancel', () => b().cancel()), ICON_PX.toolbar);
  cancelPlacing.title = 'Stop placing this member (Esc)';
  const erase = iconise(button('tool-erase', 'Erase', () => b().setTool('erase')), ICON_PX.toolbar);
  erase.title = 'Erase tool (E): click a piece to remove it';
  const road = tool(button('lay-road', 'Lay road', () => b().layRoad()));
  const analysis = tool(button('analysis-toggle', 'Force Analysis', () => game.analysis.toggle()));
  analysis.title = 'Force Analysis (F): see how hard each piece works. In All the forces, select a joint to see its forces';
  const fit = iconise(button('fit-view', 'Fit view', () => root.dispatchEvent(new CustomEvent('fit-view'))), ICON_PX.toolbar);
  fit.title = 'Frame the whole scene again';
  const gridMenu = mountGridMenu(root, grid, fit, b);
  const clear = button('clear-design', 'Clear', () => game.clearDesign());
  clear.title = 'Clear the whole bridge (asks first; Undo brings it back)';
  const hintLeft = el('small');
  const hint = button('hint-button', 'Hint', () => (game.hintsRevealed() >= HINT_COUNT ? root.dispatchEvent(new CustomEvent('show-hints')) : game.revealHint()));
  hint.classList.add('hint-control');
  tool(hint).append(hintLeft);
  const undo = iconise(button('undo', 'Undo', () => b().undo()), ICON_PX.toolbar);
  undo.title = 'Undo (Ctrl+Z)';
  const redo = iconise(button('redo', 'Redo', () => b().redo()), ICON_PX.toolbar);
  redo.title = 'Redo (Ctrl+Y or Ctrl+Shift+Z)';
  const testStart = iconise(button('test-start', 'Test', () => game.startTest()), ICON_PX.toolbar);
  testStart.classList.add('primary');
  // Sandbox only: which vehicle crosses (AC-M5-20).
  const vehicle = el('select', { 'data-testid': 'vehicle-picker', 'aria-label': 'Vehicle' });
  for (const c of VEHICLE_CHOICES) vehicle.append(el('option', { value: c }, vehicleChoiceLabel(c)));
  vehicle.addEventListener('change', () => isVehicleChoice(vehicle.value) && game.setVehicleChoice(vehicle.value));
  vehicle.title = 'The vehicle that crosses in Test mode and loads the bridge in Force Analysis';
  // Starting speed (AC-M5-24).
  const startSpeed = button('test-speed', 'Normal', () => game.setStartSpeed(game.startSpeed === 1 ? SLOW_MOTION : 1));
  tool(startSpeed);
  startSpeed.title = 'Speed the test starts at: normal, or slow motion to watch closely';
  let shownMaterials = '';
  // Two rows, each with a left and a right group, in Tab order (AC-M20-17).
  const title = el('div', { class: 'level-title', 'data-testid': 'level-title' });
  const hud = el('div', { class: 'hud', 'aria-live': 'polite' });
  const end = el('span', { class: 'tb-end' });
  const freeCopy = mountFreeCopy(root, game);
  // Help (AC-M23-33): src/ui/help-panel.ts has the sheet.
  const help = tool(button('help-button', WORDS.help.button, () => game.setHelp(true)));
  end.append(help, hint, analysis, vehicle, startSpeed, testStart);
  const rows = [el('div', { class: 'tb-row' }), el('div', { class: 'tb-row' })];
  const sep = () => el('span', { class: 'sep', 'aria-hidden': 'true' });
  const lastSep = sep();
  const seg = el('span', { class: 'seg' });
  seg.append(toolBuild, toolSelect, erase);
  rows[0].append(levelsBtn, title, grid, hud, end);
  rows[1].append(undo, redo, clear, sep(), seg, sep(), lastSep, road, mirror, cancelPlacing);
  const line = el('div', { class: 'tb-line', 'data-testid': 'tool-line', role: 'status' });
  root.append(line);
  const said = el('div', { class: 'sr', role: 'status' });
  root.append(said);
  const announce = changeAnnouncement(hud, said);
  const mirrorTip = el('div', { 'data-testid': 'mirror-tip', role: 'status' }, 'Mirror builds the other side too.');
  const tellMirror = () => game.closeMirrorIntro();
  mirrorTip.append(button('mirror-tip-ok', 'Got it', tellMirror, 'primary'));
  mirrorTip.hidden = true;
  root.append(mirrorTip);
  bar.append(...rows);
  const buildControls = [toolBuild, toolSelect, erase, mirror, grid, analysis, testStart, startSpeed];

  // Level note (AC-M6-23): the level's description, and how its pier works.
  const levelNote = el('div', { class: 'level-note', 'data-testid': 'level-note', role: 'note' });

  // Test bar (M5; M20b): one row in the toolbar's place while a test runs. The title and Fit view move into it.
  const simBar = el('div', { class: 'sim-bar', role: 'toolbar', 'aria-label': 'Test controls', 'data-testid': 'sim-bar' });
  const t = () => game.test;
  // Pause and Play are one button, and its test ID says which it is (AC-M20-30).
  const pause = iconise(button('sim-pause', 'Pause', () => (t()?.togglePause(), update())), ICON_PX.toolbar);
  const slow = button('sim-slowmo', 'Slow-mo ¼×', () => (t()?.toggleSlow(), update()));
  slow.title = 'Slow motion: a quarter of normal speed (S)';
  const reset = button('sim-reset', 'Back to build', () => game.resetTest());
  reset.title = 'Back to building, with the design as it was (Esc)';
  reset.classList.add('primary');
  const clock = el('span', { class: 'sim-clock', 'data-testid': 'sim-clock' });
  const status = el('span', { class: 'sim-status', 'data-testid': 'sim-status', role: 'status' });
  const legend = el('span', { class: 'legend stress' });
  legend.innerHTML = '<i class="ok"></i>&lt;60% <i class="warn"></i>60–90% <i class="danger"></i>&gt;90%';
  const simEnd = el('span', { class: 'sim-end' });
  simEnd.append(pause, slow, reset);
  simBar.append(clock, legend, status, simEnd);
  leftRail(root).append(levelNote);
  // A bar that takes the focus from one that has gone (AC-M20-31).
  bar.tabIndex = simBar.tabIndex = -1;

  // The figures, the bar, then the words, which a wide screen draws beside the figures (AC-M20-21).
  const figures = el('span', { class: 'figures' });
  const cost = el('span', { 'data-testid': 'hud-cost', class: 'hud-cost' });
  const budget = el('span', { 'data-testid': 'hud-budget' });
  const limit = el('span');
  limit.append(' / ', budget);
  figures.append(el('span', { class: 'sr' }, 'Cost '), cost, limit);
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
  const top = topBar(root);
  top.append(bar, simBar);
  // Test and Back to build share a place, so the second press of a double click or double tap on either is dropped
  // (AC-M20-31): by mouse what the computer counts as one, by touch a second tap within 0.4 s and 24 px.
  let swapped: { time: number; x: number; y: number } | null = null;
  const onPress = (e: MouseEvent) => {
    if (swapped && e.detail && Math.hypot(e.clientX - swapped.x, e.clientY - swapped.y) <= 24) {
      const pointer = (e as PointerEvent).pointerType;
      if (pointer === 'touch' || pointer === 'pen' ? e.timeStamp - swapped.time < 400 : e.detail > 1) return e.stopPropagation();
    }
    const swaps = (e.target as Element).closest('[data-testid="test-start"], [data-testid="sim-reset"]');
    swapped = swaps ? { time: e.timeStamp, x: e.clientX, y: e.clientY } : null; // a press elsewhere in between ends the pair
  };
  top.addEventListener('click', onPress, true);
  root.append(tooltip, message);

  let messageTimer: ReturnType<typeof setTimeout> | undefined;

  let menuLevel = game.level;
  // A folded rail opens for the grid's message, once a visit (AC-M20-24).
  let noteOpened = false;
  let wasTesting = false;
  const update = () => {
    const held = document.activeElement as HTMLElement | null;
    const builder = b();
    const level = game.level;
    const session = game.test;
    const testing = !!session;
    const building = game.screen === 'build';
    const inTest = testing && building;
    if (inTest && title.parentElement !== simBar) {
      // The clock takes Levels' place and width, measured (a font can make it wider than its box), so the title stays put.
      const width = levelsBtn.getBoundingClientRect().width;
      clock.style.width = width ? `${width}px` : '';
      clock.after(title, fit);
    } else if (!inTest && title.parentElement === simBar) {
      levelsBtn.after(title);
      gridMenu.takeFit();
    }
    bar.hidden = !building || testing;
    simBar.hidden = !inTest;
    // In the replay only the title and Fit view show; behind the result panel its own buttons take over (AC-M20-28).
    clock.style.visibility = game.replay ? 'hidden' : '';
    legend.hidden = status.hidden = !!game.replay;
    // The panel, not just the result: without the game loop's screens there's no panel, and Back to build must stay.
    simEnd.hidden = !!game.replay || !!game.fixStep || !!root.querySelector('[data-testid="result-panel"]:not([hidden])');
    // A level outside the main pack carries its pack's title, small, under its name (M18, AC-M18-05).
    const packLabel = game.place.kind === 'level' ? packLabelOf(game.level.id) : null;
    const titleText = levelTitle(game.place, game.level, ALL_LEVELS);
    if (title.dataset.text !== titleText) {
      title.dataset.text = titleText;
      // A pack level: its number above its name, "Level 4" or the collection's title and number (AC-M20-20).
      const at = game.place.kind === 'level' ? titleText.indexOf(' · ') : -1;
      const name = el('span', { class: 'name' }, at < 0 ? titleText : titleText.slice(at + 3));
      const found = game.place.kind === 'discover';
      name.title = name.textContent!;
      title.replaceChildren(name);
      if (found) title.prepend(el('span', { class: 'number' }, 'Discover'), el('span', { class: 'sr' }, ' · '));
      if (at >= 0) {
        const number = el('span', { class: 'number' });
        const n = titleText.slice(0, at);
        if (packLabel) number.append(el('span', { 'data-testid': 'level-pack-label' }, packLabel), n.slice(n.lastIndexOf(' ')));
        else number.append(n);
        title.prepend(number, el('span', { class: 'sr' }, ' · '));
      }
    }
    levelsBtn.hidden = game.place.kind === 'custom';
    // In Destroy it's Edit (S4): the same button, in the same place. The longer words take its icon's room. With the monster chosen
    // (S5) it calls it.
    const kind = game.destroy?.run.disaster;
    setLabel(testStart, kind === 'rock' ? W.dropShort : kind === 'monster' ? W.callShort : kind === 'tornado' ? W.twist : kind === 'snow' ? W.snowShort : kind ? W.shake : 'Test');
    if (kind && kind !== 'quake' && kind !== 'tornado') testStart.setAttribute('aria-label', kind === 'rock' ? W.dropName : kind === 'snow' ? W.snowName : W.callName);
    else testStart.removeAttribute('aria-label');
    testStart.querySelector('svg')!.style.display = game.destroy ? 'none' : '';
    testStart.title = game.destroy ? '' : 'Test (T): drive the vehicles across and see if the bridge holds';
    setLabel(levelsBtn, game.place.kind === 'discover' ? 'Bridges' : inSandbox(game.place) ? 'Menu' : 'Levels');
    levelsBtn.disabled = testing;
    toolBuild.setAttribute('aria-pressed', String(builder.tool === 'build'));
    toolSelect.setAttribute('aria-pressed', String(builder.tool === 'select'));
    erase.setAttribute('aria-pressed', String(builder.tool === 'erase'));
    const prices = game.materialPrices;
    const shown = prices.map((p) => p.id);
    // Only the buttons the level shows are on the page (a Stone arch has no Wood button at all, AC-M18-14), in table order.
    const shownKey = shown.join(',');
    if (shownKey !== shownMaterials) {
      shownMaterials = shownKey;
      for (const [i, id] of MATERIAL_IDS.entries()) {
        if (shown.includes(id)) lastSep.before(materials[i]);
        else materials[i].remove();
      }
    }
    bar.classList.toggle('five', shown.length > 4);
    for (const { id, locked, on, text } of prices) {
      const btn = materials[MATERIAL_IDS.indexOf(id)];
      const m = MATERIALS[id];
      btn.disabled = locked;
      btn.title = locked ? 'Locked on this level' : `${m.name}: $${m.costPerMetre}/m, max ${m.maxLength} m`;
      btn.setAttribute('aria-pressed', String(on));
      setText(btn.lastElementChild!, text);
    }
    mirror.setAttribute('aria-pressed', String(game.editor.mirror));
    setText(gridValue, ` grid ${builder.gridSize} m`);
    gridMenu.update(!building || testing || game.compareOpen || game.modalOpen || menuLevel !== level);
    menuLevel = level;
    road.disabled = testing || game.compareOpen || !game.editor.canLayRoad;
    road.title = game.editor.canLayRoad ? 'Lay Road across the gap in 2 m pieces (one undo)' : "There's already road on the bridge. Undo or Clear to lay it again.";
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

    // The Hint button (M8): hidden in the sandbox; disabled on a level without hints, when none are left, and while testing.
    const revealed = game.hintsRevealed();
    help.hidden = hint.hidden = unscored(game.place);
    // With all four revealed and the hints out of sight (the panel hidden, or the rail collapsed) it brings them back (AC-M14-35).
    const hidden = game.hintsCollapsed || root.querySelector<HTMLElement>('.left-rail')?.dataset.collapsed === 'true';
    const label0 = game.hintsAvailable ? hintButtonLabel(revealed, hidden) : 'Hint';
    const count = /^Hint \((.*)\)$/.exec(label0);
    setLabel(hint, count ? 'Hint' : label0);
    setText(hintLeft, count?.[1] ?? '');
    hintLeft.hidden = !count;
    hint.title = game.hintsAvailable ? hintButtonTitle(revealed, hidden) : NO_HINTS_TITLE;
    hint.disabled = testing || !game.hintsAvailable || (revealed >= HINT_COUNT && !hidden) || game.modalOpen;
    clear.disabled = !game.canClear;

    vehicle.hidden = !game.canChooseVehicle;
    const only = game.famous.bridge?.vehicles;
    for (const o of vehicle.options) o.hidden = o.disabled = !!only && !only.includes(o.value as VehicleChoice);
    vehicle.value = game.vehicleChoice;
    vehicle.disabled = testing;
    const slowStart = game.startSpeed !== 1;
    setLabel(startSpeed, slowStart ? 'Slow-mo ¼×' : 'Normal');
    startSpeed.setAttribute('aria-label', slowStart ? 'Speed: Slow-mo ¼×' : 'Speed: Normal');
    startSpeed.setAttribute('aria-pressed', String(slowStart));

    const note = levelNoteText(level, builder.pointerType);
    const key = note + game.gridNote;
    if (levelNote.dataset.text !== key) {
      levelNote.dataset.text = key;
      levelNote.textContent = note;
      if (game.gridNote) {
        const p = el('p', { 'data-testid': 'grid-note' });
        p.innerHTML =
          game.gridNote === 'first'
            ? 'This level starts with a finer <b>0.25&nbsp;m&nbsp;grid</b>. You can change it under <b>View</b>.'
            : 'This level starts on the <b>0.25&nbsp;m&nbsp;grid</b> too.';
        levelNote.append(p);
      }
    }
    levelNote.hidden = !building || testing || !note || game.tourShown;
    if (session) {
      const ended = session.ended;
      pause.disabled = slow.disabled = ended;
      const paused = !ended && session.paused;
      pause.setAttribute('data-testid', paused ? 'sim-play' : 'sim-pause');
      setLabel(pause, paused ? 'Play' : 'Pause');
      setIcon(pause, paused ? 'play' : 'pause', ICON_PX.toolbar);
      pause.title = paused ? 'Play (P)' : 'Pause (P)';
      slow.setAttribute('aria-pressed', String(!ended && session.speed !== 1));
      setText(clock, `${session.time.toFixed(1)} s`);
      const o = session.sim.outcome;
      setText(status, game.outcomeLine);
      status.dataset.outcome = o?.outcome ?? '';
    }

    announce.update(game.tool.changeNumber, game.tool.saidChange);
    const model = hudModel({ cost: game.editor.cost(), budget: level.budget, members: game.editor.design.members.length });
    setText(left, model.left);
    const free = game.place.kind === 'sandbox';
    const copy = free && building && !testing && !game.analysis.open;
    bar.classList.toggle('free-copy', free);
    freeCopy.update(hud, copy);
    const named = free || !!game.destroy || game.place.kind === 'sandbox-save' || game.place.kind === 'discover';
    limit.hidden = meter.hidden = words.hidden = named;
    left.hidden = model.overBudget;
    setText(over, model.over);
    setText(noun, model.members === '1' ? ' member' : ' members');
    fill.style.width = `${model.used}%`;
    meter.classList.toggle('over', model.overBudget);
    setText(cost, model.cost);
    setText(budget, model.budget);
    setText(members, model.members);
    cost.classList.toggle('over', !named && model.overBudget);
    cost.dataset.overBudget = String(!named && model.overBudget);
    over.hidden = !model.overBudget;

    if (!game.gridNote) noteOpened = false;
    else if (!noteOpened) {
      noteOpened = true; // first: opening the rail calls this back at once
      const rail = leftRail(root);
      if (rail.dataset.collapsed === 'true') rail.querySelector<HTMLElement>('[data-testid="left-rail-toggle"]')!.click();
    }

    mirrorTip.hidden = !game.mirrorIntro;
    const r = mirror.getBoundingClientRect();
    mirrorTip.style.cssText = `left:${Math.min(r.left + r.width / 2, innerWidth - 190)}px;top:${r.bottom + 8}px`;
    const now = game.buildLine;
    line.hidden = !now;
    const html = (now?.text ?? '').replace(/^(\w+ picked\.|Changed to \w+\.)/, '<b>$1</b>');
    line.setAttribute('aria-live', game.tool.fixing === 'end' ? 'off' : 'polite');
    if (line.innerHTML !== html) line.innerHTML = html;
    line.classList.toggle('low', now?.at === 'bottom');
    const label = game.pieceLabel;
    tooltip.hidden = !label;
    if (label) {
      setText(tooltip, label.lines.join('\n'));
      tooltip.classList.toggle('invalid', !label.ok);
      tooltip.classList.toggle('over', label.over);
      const bar = top.getBoundingClientRect().bottom;
      placeLabel(tooltip, camera.worldToScreen(label.at), camera.worldToScreen(builder.placing!.from), builder.pointerType === 'touch', {
        x: 4,
        y: bar + 4,
        right: camera.viewport.width - 4,
        bottom: camera.viewport.height - 4,
      });
    }

    const msg = builder.message;
    const age = msg ? Date.now() - msg.at : Infinity;
    if (msg && builder.telling) {
      setText(message, msg.text);
      message.hidden = false;
      clearTimeout(messageTimer);
      if (!msg.stays) messageTimer = setTimeout(update, MESSAGE_MS - age + 10);
    } else {
      message.hidden = true;
      setText(message, '');
    }

    // Focus on something that has gone moves to the bar that has come, not to a button in it (AC-M20-31).
    if (held && held !== document.body && (inTest !== wasTesting || simBar.contains(held))) {
      if (!held.getClientRects().length) (inTest ? simBar : bar).focus({ preventScroll: true });
      else if (held === fit && document.activeElement !== fit) fit.focus({ preventScroll: true });
    }
    wasTesting = inTest;
  };

  update();
  return {
    update,
    dispose() {
      clearTimeout(messageTimer);
      announce.dispose();
      freeCopy.dispose();
      line.remove();
      said.remove();
      mirrorTip.remove();
      gridMenu.dispose();
      bar.remove();
      simBar.remove();
      top.removeEventListener('click', onPress, true);
      tooltip.remove();
      message.remove();
    },
  };
}

/** Each edit is a new announcement even if its words equal the last one. Suppress the duplicate HUD update. */
export function changeAnnouncement(hud: HTMLElement, said: HTMLElement) {
  let spoken = 0;
  let timer: ReturnType<typeof setTimeout>;
  return {
    update(number: number, text: string) {
      if (spoken === number) return;
      spoken = number;
      hud.setAttribute('aria-live', 'off');
      clearTimeout(timer);
      said.textContent = text;
      timer = setTimeout(() => hud.setAttribute('aria-live', 'polite'), 500);
    },
    dispose() { clearTimeout(timer); },
  };
}
