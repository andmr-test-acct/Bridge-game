import { designKey } from '../../core/design';
import { type App, type AppOptions } from '../../app';
import { QUAKE_STRENGTHS, type QuakeStrength } from '../../core/event-plan';
import { Game } from '../../game';
import { EMPTY_ROAD, firstBreak } from '../../learning/event-words';
import { Camera, frameBox } from '../../render/camera';
import { drawDesign } from '../../render/design-renderer';
import { groundOffset } from '../../render/events-draw';
import { drawScenery } from '../../render/scenery-draw';
import { sceneryOf } from '../../render/scenery';
import { sceneryEnv } from '../../render/scenery-env';
import { DisasterCopy, savedBridge, starterBridge, type DisasterBridge } from '../../sandbox/disaster-copy';
import { readOnly } from '../../sandbox/save-index';
import { rulesFor } from '../../sandbox/save-format';
import { el } from '../dom';
import { setText } from '../set-text';
import { bridgePicture } from './bridge-picture';
import { DisasterRun } from './disaster-run';
import { destroyButton as action, mountEnding } from './ending';
import './destroy.css';

type StartEditor = (canvas: HTMLCanvasElement, opts: AppOptions) => App;

export interface DestroyRoute {
  open(bridge: DisasterBridge, result?: { label: string; back(): void }): void;
  resume(): void;
  backFromBrowser(): boolean;
  dispose(): void;
  readonly carry: DisasterBridge | undefined;
}

export function mountDestroy(root: HTMLElement, main: Game, startEditor: StartEditor): DestroyRoute {
  const store = main.sandboxStore;
  let copy: DisasterCopy;
  let carry: DisasterCopy | undefined;
  let source: { label: string; back(): void } | undefined;
  let editor: Game;
  let editing: App | undefined;
  let estimating = false;
  let offEditor: (() => void) | undefined;
  let popping = false;
  let ignorePop = false;
  let run: DisasterRun;
  let playback: ReturnType<DisasterRun['replay']> | undefined;
  let analyse = false;
  let playingStills = false;
  let still = 0;
  let startedReplay = 0;
  let lastShake = -Infinity;
  let previousTime = 0;
  let pending = 0;
  let raf = 0;
  let chosen: QuakeStrength = 'Severe';
  let traffic = true;
  let shownEnding = false;
  let caller: HTMLElement | null = null;
  const camera = new Camera({ minZoom: 5, maxZoom: 400 });
  const room = el('section', { class: 'destroy-room', 'aria-label': 'Destroy it' });
  const canvas = el('canvas', { class: 'destroy-canvas', 'aria-label': 'Bridge in the earthquake' });
  const ctx = canvas.getContext('2d')!;
  const top = el('header', { class: 'destroy-top' });
  const status = el('div', { class: 'destroy-status', role: 'status' });
  const dock = el('div', { class: 'destroy-dock' });
  const editorRoot = el('div', { class: 'destroy-editor' });
  const dialog = el('dialog', { class: 'destroy-dialog' });
  const back = action('back', 'Back', () => layerBack());
  const menu = action('menu', 'Menu', () => leave(() => close(true)));
  const resultBack = action('result-back', '', () => leave(() => close()));
  const name = action('bridge', '', shelf);
  const save = action('save', 'Save a copy', () => saveForm());
  const tag = el('strong');
  const error = el('span', { role: 'alert' });
  const skip = action('skip', 'Skip', () => {
    if (performance.now() - startedReplay >= 800) finishReplay();
  });
  const nextStill = action('next-still', 'Next still', () => {
    if (!playback) return;
    if (++still === 3) return finishReplay();
    playback.player.seek(still === 1 ? playback.mark : playback.player.lastFrame);
    sync();
  });
  top.append(back, name, tag, error, menu, resultBack, save, nextStill, skip);
  const strengths = el('div', { role: 'group', 'aria-label': 'Earthquake strength' });
  const picks = QUAKE_STRENGTHS.map(strength => action(strength.toLowerCase(), strength, () => {
    chosen = strength;
    sync();
  }));
  strengths.append(...picks);
  const shakeButton = action('shake', 'Shake it!', () => shake(), true);
  const trafficButton = action('traffic', 'Traffic on', () => {
    run.traffic = traffic = !traffic;
    sync();
  });
  dock.append(el('strong', {}, 'Earthquake'), strengths, shakeButton, trafficButton,
    action('edit', 'Edit', () => edit()), action('restore', 'Put it back', reset));
  const editFooter = el('div', { class: 'destroy-edit-footer' });
  editorRoot.hidden = true;
  room.append(canvas, editorRoot, top, status, dock, editFooter, dialog);
  const endings = mountEnding(room, {
    reset, edit: () => edit(), stronger: () => {
      chosen = run.strength === 'Strong' ? 'Severe' : 'Extreme';
      shake();
    },
    keep: () => shake(true),
    shelf, starter: () => leave(() => replace(new DisasterCopy(starterBridge()))),
    estimate: () => edit(true), watch: closest => replay(closest), showMoment,
    closeMoment: () => { analyse = false; playback = undefined; endings.show(run, false); sync(); },
  });

  function historyGuard() {
    try { history.pushState({ destroy: true }, ''); } catch { /* the on-screen Back button also works offline */ }
  }

  function makeEditor() {
    const { bridge } = copy;
    const level = { ...bridge.level, name: bridge.name, materials: rulesFor(bridge.level).materials };
    editor = new Game(level);
    editor.place = { kind: 'sandbox-copy' };
    if (bridge.vehicle) editor.vehicleChoice = bridge.vehicle;
    editor.editor.restore(bridge.design);
    editor.shakeCopy = () => { estimating = false; finishEdit(); shake(); };
  }

  function startRun() {
    run = new DisasterRun(editor.vehicleLevel, copy.bridge.design, !!copy.bridge.starter, traffic);
    pending = 0;
    playback = undefined;
    analyse = shownEnding = false;
    endings.hide();
    fit = true;
  }

  function reset() {
    startRun();
    sync();
    shakeButton.focus();
  }

  function replace(next: DisasterCopy) {
    copy = next;
    makeEditor();
    lastShake = -Infinity;
    chosen = 'Severe';
    startRun();
    name.replaceChildren(bridgePicture(copy.bridge.level, copy.bridge.design), copy.bridge.name);
    sync();
  }

  function open(bridge: DisasterBridge, result?: typeof source) {
    show(new DisasterCopy(bridge), result);
  }

  function show(next: DisasterCopy, result?: typeof source) {
    source = result;
    caller = document.activeElement as HTMLElement;
    main.experimentOpen = true;
    for (const child of root.children) (child as HTMLElement).inert = true;
    root.append(room);
    replace(next);
    previousTime = 0;
    raf = requestAnimationFrame(tick);
    historyGuard();
    shakeButton.focus();
  }

  function close(toMenu = false) {
    if (editing) finishEdit();
    if (!source) carry = copy;
    endings.hide();
    dialog.close();
    room.remove();
    main.experimentOpen = false;
    for (const child of root.children) (child as HTMLElement).inert = false;
    cancelAnimationFrame(raf);
    if (toMenu) queueMicrotask(() => main.navigate('menu'));
    else if (source) source.back();
    else caller?.focus();
    source = undefined;
    // Refresh the library, including a copy that was just saved.
    root.dispatchEvent(new Event('sandbox-library-change'));
    if (!popping && (history.state as { destroy?: boolean } | null)?.destroy) {
      ignorePop = true;
      history.back();
    }
  }

  function shake(keepSmashing = false) {
    if (performance.now() - lastShake < 1000 || playback) return;
    lastShake = performance.now();
    shownEnding = false;
    endings.hide();
    run.shake(chosen, keepSmashing);
    sync();
  }

  function edit(estimate = false) {
    if (editing) return;
    estimating = estimate;
    playback = undefined;
    analyse = false;
    endings.hide();
    editorRoot.hidden = false;
    const editCanvas = el('canvas', { class: 'destroy-canvas', 'aria-label': 'Edit your copy' });
    const ui = el('div');
    editorRoot.append(editCanvas, ui);
    editing = startEditor(editCanvas, { ui, game: editor });
    offEditor = editor.subscribe(kind => { if (kind === 'change' && copy.bridge.saveId) collectEdits(); });
    editor.analysis.setOpen(estimate);
    editFooter.append(action('done-edit', estimate ? 'Back to disaster moment' : 'Back to Destroy it', finishEdit),
      action('edit-save', 'Save a copy', () => saveForm()));
    sync();
  }

  function collectEdits() {
    const vehicle = editor.canChooseVehicle ? editor.vehicleChoice : copy.bridge.vehicle;
    setText(error, copy.update(store, editor.editor.design, vehicle));
  }

  function finishEdit() {
    if (!editing) return;
    collectEdits();
    offEditor?.();
    offEditor = undefined;
    editing.dispose();
    editing = undefined;
    editorRoot.replaceChildren();
    editorRoot.hidden = true;
    editFooter.replaceChildren();
    if (estimating && designKey(run.design) === designKey(copy.bridge.design) && run.ending) {
      showMoment();
    } else {
      startRun();
      sync();
      shakeButton.focus();
    }
    estimating = false;
  }

  function renderDialog(label: string, ...children: HTMLElement[]) {
    dialog.setAttribute('aria-label', label);
    dialog.replaceChildren(el('h2', {}, label), ...children);
    if (!dialog.open) dialog.showModal();
  }

  function saveForm(after?: () => void, proposed?: string) {
    if (!store) return;
    if (editing) collectEdits();
    const input = el('input', { type: 'text', maxlength: '40' });
    const names = new Set(store.load(false).saves.map(s => s.name));
    let i = 1;
    do input.value = copy.bridge.name + ' copy ' + i++;
    while (names.has(input.value));
    input.value = proposed ?? input.value;
    const label = el('label', {}, 'Bridge name ');
    const notice = el('p', { role: 'alert' });
    const remove = action('choose-delete', 'Choose one to delete', () => deleteForSpace(input.value, after));
    remove.hidden = true;
    const cancel = action('cancel-save', 'Cancel', () => dialog.close());
    const form = el('form');
    const confirm = el('button', { type: 'submit', class: 'primary' }, 'Save a copy');
    label.append(input);
    form.append(label, notice, remove, cancel, confirm);
    form.onsubmit = e => {
      e.preventDefault();
      const result = copy.save(store, input.value);
      if (!result.ok) {
        setText(notice, result.reason);
        remove.hidden = !result.reason.includes('100 saves');
        setText(confirm, 'Try again');
        return;
      }
      dialog.close();
      setText(error, result.warning ?? '');
      name.replaceChildren(bridgePicture(copy.bridge.level, copy.bridge.design), copy.bridge.name);
      sync();
      after?.();
    };
    renderDialog('Save a copy', form);
    input.select();
  }

  function deleteForSpace(proposed: string, after?: () => void) {
    if (!store) return;
    const list = el('div', { class: 'destroy-shelf' });
    const problem = el('p', { role: 'alert' });
    for (const row of store.load(false).saves) {
      const title = row.name ?? row.reason;
      list.append(action('delete-' + row.id, 'Delete ' + title, () => {
        renderDialog('Delete ' + title + '?', problem,
          action('cancel-delete', 'Cancel', () => deleteForSpace(proposed, after)),
          action('confirm-delete', 'Delete', () => {
            const result = store.remove(row.id);
            if (result.ok) saveForm(after, proposed);
            else setText(problem, result.reason);
          }, true));
      }));
    }
    renderDialog('Choose one to delete', list, action('back-save', 'Back', () => saveForm(after, proposed)));
  }

  function leave(next: () => void) {
    if (editing) collectEdits();
    if (!copy.edited) return next();
    const saveAndLeave = action('save-leave', copy.bridge.saveId ? 'Try again' : 'Save a copy', () => {
      if (!copy.bridge.saveId) return saveForm(next);
      collectEdits();
      if (!copy.edited) next();
    }, true);
    saveAndLeave.disabled = !store || store.load().reason === readOnly;
    renderDialog('Leave your edited copy?', el('p', {}, 'You’ll lose your edits unless you save a copy.'),
      action('stay', 'Stay', () => dialog.close()), action('leave', 'Leave', () => { dialog.close(); next(); }), saveAndLeave);
  }

  function shelf() {
    leave(() => {
      const list = el('div', { class: 'destroy-shelf' });
      const offer = (bridge: DisasterBridge) => {
        const pick = action('pick-bridge', bridge.name, () => { dialog.close(); if (editing) finishEdit(); replace(new DisasterCopy(bridge)); });
        pick.prepend(bridgePicture(bridge.level, bridge.design));
        list.append(pick);
      };
      offer(starterBridge());
      if (store) for (const row of store.load(false).saves) {
        const saved = savedBridge(store, row.id);
        if (saved) offer(saved);
      }
      renderDialog('Choose a bridge', list, action('close-shelf', 'Cancel', () => dialog.close()));
    });
  }

  function replay(closest: boolean) {
    endings.hide();
    playback = run.replay(closest);
    startedReplay = performance.now();
    playingStills = sceneryEnv().reducedMotion;
    still = 0;
    if (!playingStills) playback.player.slowMotion();
    sync();
    skip.focus();
  }

  function finishReplay() {
    playback = undefined;
    endings.show(run, false);
    sync();
  }

  function showMoment() {
    playback = run.replay();
    playback.player.seek(playback.mark);
    analyse = true;
    endings.moment(run);
    sync();
  }

  function layerBack() {
    if (dialog.open) dialog.close();
    else if (editing && editor.modalOpen) return;
    else if (editing) finishEdit();
    else if (analyse) { analyse = false; finishReplay(); }
    else if (playback) finishReplay();
    else leave(() => close());
  }

  function sync() {
    const isReplay = !!playback && !analyse;
    const locked = !store || store.load().reason === readOnly;
    tag.textContent = copy.bridge.saveId ? (source?.label ?? '') : ['Temporary copy', source?.label].filter(Boolean).join(' · ');
    skip.hidden = !isReplay;
    nextStill.hidden = !isReplay || !playingStills;
    name.disabled = isReplay;
    resultBack.hidden = !source;
    resultBack.textContent = source?.label ?? '';
    room.dataset.editing = String(!!editing);
    save.hidden = !!copy.bridge.saveId || !!editing;
    save.disabled = locked;
    save.title = locked ? readOnly : '';
    const editSave = editFooter.querySelector<HTMLButtonElement>('[data-testid=destroy-edit-save]');
    if (editSave) { editSave.hidden = !!copy.bridge.saveId; editSave.disabled = locked; }
    dock.hidden = !!playback || !!editing || shownEnding;
    status.hidden = !!editing;
    for (const [i, pick] of picks.entries()) pick.setAttribute('aria-pressed', String(QUAKE_STRENGTHS[i] === chosen));
    setText(trafficButton, traffic ? 'Traffic on' : 'Traffic off');
    trafficButton.setAttribute('aria-pressed', String(traffic));
    setText(shakeButton, run.quake ? 'Shake again' : 'Shake it!');
    statusLine();
  }

  function statusLine() {
    const failure = run.failure;
    const words = [run.quake ? (run.quake.strength === chosen ? `${chosen} earthquake · Shaking` : `Now: ${run.quake.strength} · Next: ${chosen}`) :
      run.strength && !run.ending ? 'Waiting for the crossing…' : `Ready · ${chosen}`];
    if (!traffic) words.push(EMPTY_ROAD);
    if (failure) words.push('First break: ' + firstBreak(failure));
    if (playback && !analyse) {
      words[0] = failure ? 'Replay · ' + firstBreak(failure) :
        'Replay · Closest call' + (playback.moment?.member ? ` · ${playback.moment.member} at ${Math.round(playback.high * 100)}%` : '');
      if (playingStills) words.push(`Still ${still + 1} of 3`);
    }
    if (run.ending && !playback) words[0] = `${run.strength} earthquake ended`;
    setText(status, words.join(' · '));
    setText(shakeButton, run.quake ? 'Shake again' : 'Shake it!');
  }

  let fit = true;
  function draw() {
    const w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      camera.setViewport(w, h);
      fit = true;
    }
    if (fit) {
      const points = [...editor.editor.positions().values(),
        ...run.sim.vehicles.flatMap(v => v.wheels.flatMap(p => [p, { x: p.x, y: p.y + 5 }]))];
      const start = status.getBoundingClientRect().bottom + 14;
      const end = (dock.hidden ? h - 55 : dock.getBoundingClientRect().top) - 14;
      frameBox(camera, points, { x: 32, y: start, width: Math.max(1, w - 64), height: Math.max(1, end - start) });
      fit = false;
    }
    const shot = playback?.frame();
    const frame = playback?.player.sim ?? run.sim;
    const env = sceneryEnv();
    const event = shot ? shot.event : run.quake;
    const offset = groundOffset(event, env.reducedMotion || analyse);
    const view = camera.snapshot();
    camera.setView({ center: { x: view.center.x - offset.x / view.zoom, y: view.center.y + offset.y / view.zoom } });
    const level = editor.vehicleLevel;
    const scenery = sceneryOf(level, camera, { ...env, look: 'test', gridSize: editor.builder.gridSize, sunAt: null });
    drawScenery(ctx, camera, level, scenery, dpr);
    drawDesign(ctx, camera, editor, scenery.floor.clipY, undefined, {
      sim: frame, traffic: shot?.traffic ?? traffic, mark: playback ? playback.moment : run.first,
    });
    camera.setView({ center: view.center });
  }

  function tick(time: number) {
    const elapsed = previousTime && !document.hidden ? Math.min((time - previousTime) / 1000, 0.1) : 0;
    previousTime = time;
    if (!editing && !dialog.open) {
      if (playback && !analyse && !playingStills) {
        playback.player.advance(elapsed);
        if (!playback.player.playing) finishReplay();
      } else if (!playback && !shownEnding) {
        pending += elapsed;
        while (pending >= run.sim.dt) { pending -= run.sim.dt; run.step(); }
        if (run.ending) {
          shownEnding = true;
          if (run.ending === 'fell' || run.ending === 'cut') replay(false);
          else endings.show(run, true);
          sync();
        }
      }
      statusLine();
    }
    if (!editing) draw();
    raf = requestAnimationFrame(tick);
  }

  dialog.addEventListener('cancel', e => { e.preventDefault(); dialog.close(); });
  const keys = (e: KeyboardEvent) => {
    if (!room.isConnected || e.key !== 'Escape') return;
    if (editing && editor.modalOpen) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) layerBack();
  };
  window.addEventListener('keydown', keys, true);
  return {
    open,
    resume() { if (carry) show(carry); },
    get carry() { return carry?.bridge; },
    backFromBrowser() {
      if (ignorePop) { ignorePop = false; return true; }
      if (!room.isConnected) return false;
      popping = true;
      layerBack();
      popping = false;
      if (room.isConnected) historyGuard();
      return true;
    },
    dispose() {
      window.removeEventListener('keydown', keys, true);
      if (room.isConnected) close();
    },
  };
}
