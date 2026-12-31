// Destroy it's screen (S4, and the monster in S5): the top bar, the strip, the dock, the disaster chooser, the replay's Skip, the end
// cards and the shelf of bridges. What it shows comes from the room (destroy-room.ts). DOM.
import type { EventKind, EventStrength } from '../../core/event-plan';
import { anchorsWithPiers } from '../../core/level';
import { positionsOf } from '../../core/design';
import { roadLevel } from '../../core/ground';
import { vehicleWord } from '../../core/vehicles';
import { copyEntries, copyDialog, showCopyForm, copyTitle } from './copy-form';
import type { Game } from '../../game';
import { READY, STARTER } from '../../sandbox/starter';
import { DESTROY_WORDS as W, DISASTER_NAMES, STRENGTH_NAMES, STRENGTHS, story } from '../../learning/destroy-words';
import type { Camera } from '../../render/camera';
import { monsterFace } from '../../render/monster';
import { rockIcon } from '../../render/rocks';
import { pieceName } from '../../scoring/banner';
import { mountCelebration } from '../celebration';
import { button, el } from '../dom';
import { setText } from '../set-text';
import type { DestroyRoom } from './destroy-room';
import type { DisasterRun } from './disaster-run';
import './destroy.css';

/** A replay's Skip, and a card's buttons, ignore presses for this long after they appear (ms). */
const SKIP_GUARD = 800;
const CARD_GUARD = 500;
/** A press that moves further than this is a drag, not a tap (px). */
const TAP_PX = 10;
/** Below this width the dock has no room for the monster's full words. */
const NARROW = 1100;
const KINDS: readonly EventKind[] = ['quake', 'monster', 'rock', 'snow', 'tornado'];
const AIMED = (kind: EventKind) => kind === 'monster' || kind === 'rock';

/** A disaster's icon and name. The monster's is always Rumble, so Rift stays a surprise. */
function named(kind: EventKind): (Node | string)[] {
  if (kind === 'monster') return [monsterFace('rumble', 32), DISASTER_NAMES[kind]];
  if (kind === 'rock') return [rockIcon(false, 32), DISASTER_NAMES[kind]];
  return [lineIcon(kind === 'tornado' ? FUNNEL : kind === 'snow' ? FLAKE : 'M2 17h6l3-9 4 12 3-10 2 7h6'), DISASTER_NAMES[kind]];
}

const FLAKE = 'M13 13L13 1.5M10 3.3L13 6 16 3.3M13 13L23 7.2M19.9 5.6L19.1 9.5 22.9 10.7M13 13L23 18.7M22.9 15.3L19.1 16.5 19.9 20.4M13 13L13 24.5M16 22.7L13 20 10 22.7M13 13L3 18.8M6.1 20.4L6.9 16.5 3.1 15.3M13 13L3 7.2M3.1 10.7L6.9 9.5 6.1 5.6';
const FUNNEL = 'M2 3Q13 7 24 3L18 12 14 19 16 24 10 22 8 17ZM5 8l15 2M7 13l10 2M9 18l6 1';
const HEAP = 'M2 22q1-7 7-6 0-9 8-7 7 2 5 8 3 2 2 5z';
function lineIcon(path: string) {
  const icon = el('span', { 'aria-hidden': 'true' });
  icon.innerHTML = `<svg viewBox="0 0 26 26"><path d="${path}"/></svg>`;
  return icon;
}

function takenWord(run: DisasterRun, strip = false): string {
  if (!run.taken.length) return '';
  const vehicles = run.sim.vehicles;
  if (vehicles.length === 2 && vehicles.every((v) => v.id === 'truck')) return run.taken.length === 2 ? 'the trucks' : strip ? 'a truck' : 'one truck';
  return 'the ' + vehicleWord(vehicles[run.taken[0].vehicle].id);
}

export function mountDestroy(root: HTMLElement, game: Game, camera: Camera) {
  const div = (id: string, attrs: Record<string, string> = {}) => el('div', { 'data-testid': `destroy-${id}`, class: `destroy-${id}`, ...attrs });
  let since = 0;
  let guard = 0;
  /** A button that acts on the open room, unless it has only just appeared. */
  const act = (id: string, label: string, run: (room: DestroyRoom) => void, cls = '') =>
    button(`destroy-${id}`, label, () => {
      const room = game.destroy;
      if (!room || performance.now() - since < guard) return;
      saved = null;
      run(room);
      update();
    }, cls);
  const goBack = () => void back();
  const btn = (id: string, label: string, run: () => void, cls = '') => button('destroy-' + id, label, run, cls);

  const section = el('section', { class: 'destroy', 'data-testid': 'destroy-room', 'aria-label': W.name });
  const top = div('top');
  const name = act('bridge', '', openShelf, 'destroy-more');
  const tag = el('span', { class: 'destroy-tag' });
  // One Back: it moves to Edit's bar and home again.
  const backButton = btn('back', W.back, goBack, 'destroy-pale');
  const save = btn('save-copy', copyTitle, () => { if (!reason.textContent) openCopy(); }, 'destroy-pale');
  const menu = btn('menu', W.menu, () => { game.destroy?.leave('menu'); update(); }, 'destroy-pale');
  const reason = el('span', { id: 'destroy-copy-reason', class: 'destroy-copy-reason' });
  // Greyed out in its place while a disaster or a replay moves (S20).
  const help = btn('help', 'Help', () => { if (!help.hasAttribute('aria-disabled')) game.setHelp(true); }, 'destroy-pale');
  save.setAttribute('aria-describedby', reason.id);
  top.append(backButton, name, tag, save, reason, help, menu);
  const skip = act('skip', W.skip, (room) => room.toCard());
  // Only Skip and a card's buttons wait before they take a press: each still is meant to be stepped past.
  const nextStill = button('destroy-next-still', W.nextStill, () => {
    game.destroy?.nextStill();
    update();
  });
  const strip = div('status', { role: 'status' });
  const replayBar = el('div', { class: 'destroy-replay' });
  replayBar.append(nextStill, skip);

  const dock = div('dock');
  const disaster = act('disaster', '', openChooser, 'destroy-more destroy-pale');
  disaster.setAttribute('aria-haspopup', 'dialog');
  // Aim and Random, one of them chosen. Pressing Aim again changes nothing: its spot is already where it is.
  const aim = act('aim', W.aim, ({ run }) => run.aim(run.spot.at));
  // A native slider: touch, arrow keys and screen readers all move the spot.
  const slider = el('input', { type: 'range', step: '0.5', 'data-testid': 'destroy-aim-slider', class: 'destroy-aim-slider', 'aria-label': W.aimLabel });
  slider.addEventListener('input', () => {
    game.destroy?.run.aim(Number(slider.value));
    update();
  });
  // Random turns aiming off; pressed again, it moves a ring that shows. It never fires.
  const random = act('new-spot', W.random, ({ run }) => {
    if (run.aiming) run.aimOff();
    else if (run.spot.shown) run.newSpot();
  });
  random.setAttribute('aria-label', W.randomName);
  const seg = (attrs: Record<string, string> = {}) => el('span', { role: 'group', class: 'seg', ...attrs });
  const aiming = seg({ 'aria-label': W.aiming });
  // The slider is last, for Tab; it sits above the pair.
  aiming.append(aim, random, slider);
  const strengths = seg();
  const picks = STRENGTHS.map((s) => act(s, STRENGTH_NAMES[s], (room) => { room.chosen = s; }));
  strengths.append(...picks);
  const shake = act('shake', W.shake, (room) => room.shake(), 'primary');
  const traffic = act('traffic', W.traffic, (room) => room.setTraffic(!room.run.traffic));
  traffic.append(el('i', { class: 'switch' }));
  // Waiting, there's nothing to reset.
  const reset = act('restore', W.restore, (room) => {
    if (room.run.phase !== 'ready') room.putBack();
  });
  const sep = () => el('span', { class: 'sep', 'aria-hidden': 'true' });
  const aimSep = sep();
  dock.append(disaster, strengths, aimSep, aiming, sep(), traffic, sep(), act('edit', W.edit, (room) => room.edit()), reset, sep(), shake);

  const card = div('card', { role: 'region' });
  const whyCard = div('why-card', { role: 'region', 'aria-label': W.why });
  // Like the shelf, not modal: the top bar's Back closes it too.
  const chooser = div('disasters', { role: 'dialog', 'aria-label': W.choose });
  chooser.hidden = true;
  section.append(top, strip, replayBar, dock, chooser, card, whyCard);

  // Edit's own way back, under the toolbar.
  const editBar = el('div', { class: 'destroy-editbar' });
  editBar.append(button('destroy-done-edit', W.done, goBack));
  // Not modal: the top bar's Back closes it too.
  const shelf = div('shelf', { role: 'dialog', 'aria-label': W.shelf });
  shelf.hidden = true;
  top.after(shelf);
  const { dialog, display } = copyDialog(cancelDialog);
  root.append(section, editBar, dialog);
  let saved: DestroyRoom | null = null;
  let checked: DestroyRoom | null = null;

  function cancelDialog() {
    const room = game.destroy!;
    if (dialog.dataset.testid === 'destroy-copy-form' && room.leaveTo) return askLeave(room);
    dialog.close();
    const target = room.leaveTo === 'menu' ? (room.view === 'edit' ? root.querySelector<HTMLElement>('[data-testid=levels-button]') : menu) : room.leaveTo === 'sandbox' ? backButton : room.leaveTo ? name : save;
    room.leaveTo = null;
    target?.focus();
  }

  function leave(room: DestroyRoom) {
    dialog.close();
    const to = room.leaveTo!;
    if (to === 'menu' || to === 'sandbox') game.navigate(to);
    else room.choose(null, to, true);
    update();
  }

  function askLeave(room: DestroyRoom) {
    const stay = btn('leave-stay', 'Stay', cancelDialog);
    display('leave', 'Leave your changes?', 'alertdialog',
      el('p', {}, W.leave(room.copyName)), stay,
      btn('leave-go', 'Leave', () => leave(room)),
      btn('leave-save', copyTitle, openCopy, 'primary'));
    stay.focus();
  }

  function openCopy() {
    const room = game.destroy!;
    showCopyForm(display, copyEntries(game), cancelDialog, value => room.save(value), () => {
      saved = room;
      if (room.leaveTo) return leave(room);
      dialog.close();
      update();
      name.focus();
    }, false, undefined, undefined, room.copyName);
  }

  const celebrate = mountCelebration(root);
  const canvas = document.querySelector('[data-testid=scene-canvas]');

  /** What was last drawn: the view, and the run whose Extreme has had its confetti. */
  let shown = '';
  let rained: DisasterRun | null = null;
  let free = new DOMRect(0, 0, 1, 1);

  function closeShelf() {
    shelf.hidden = true;
    shelf.replaceChildren();
    name.focus();
  }

  function closeChooser(focus = true) {
    chooser.hidden = true;
    chooser.replaceChildren();
    if (focus) disaster.focus();
  }

  function openChooser(room: DestroyRoom) {
    const picks = KINDS.map((kind) => {
      const pick = button(`destroy-pick-${kind}`, '', () => {
        room.run.choose(kind);
        closeChooser();
        update();
      });
      pick.append(...named(kind));
      pick.setAttribute('aria-pressed', String(kind === room.run.disaster));
      return pick;
    });
    chooser.replaceChildren(el('h2', {}, W.choose), ...picks, button('', W.cancel, goBack));
    chooser.hidden = false;
    picks[KINDS.indexOf(room.run.disaster)].focus();
  }

  function openShelf() {
    if (!shelf.hidden) return;
    closeChooser(false);
    const store = game.sandboxStore;
    const { saves, reason } = store?.load(false) ?? { saves: [], reason: "Sandbox saves can't be used here." };
    const at = (s: (typeof saves)[number]) => (s.name === undefined ? 0 : Date.parse(s.updatedAt));
    const pick = (label: string, id: string | null, ready?: string) =>
      button('', label, () => {
        closeShelf();
        game.destroy?.choose(id, ready);
        update();
      });
    shelf.append(el('h2', {}, W.shelf), ...READY.map(b => pick(b.id === STARTER.id ? b.name : b.name + ' · ' + b.level.name, null, b.id)));
    // In the Sandbox screen's order (AC-S2-04).
    const good = saves.filter((s) => s.name !== undefined).sort((a, b) => at(b) - at(a) || (a.id < b.id ? -1 : 1));
    for (const s of good) shelf.append(pick(`${s.name} · ${s.levelName}`, s.id));
    if (!saves.length) shelf.append(el('p', {}, reason ?? W.noSaves));
    const bad = saves.filter((s) => s.name === undefined);
    for (const why of new Set(bad.map((s) => s.reason!))) shelf.append(el('p', {}, W.leftOut(bad.filter((s) => s.reason === why).length, why)));
    shelf.append(button('', W.cancel, goBack));
    shelf.hidden = false;
    shelf.querySelector('button')!.focus();
  }

  /** One layer back; false once Destroy it has closed. */
  function back(): boolean {
    if (dialog.open) cancelDialog();
    else if (!shelf.hidden) closeShelf();
    else if (!chooser.hidden) closeChooser();
    else if (!game.destroy?.back()) return false;
    update();
    return true;
  }

  const onKey = (e: KeyboardEvent) => {
    const room = game.destroy;
    if (!room || game.helpOpen) return; // Help closes itself
    if (dialog.open) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) cancelDialog();
      }
      return;
    }
    if (e.code === 'Space' && room.view !== 'edit') e.preventDefault(); // it pans; it never presses a button
    if (e.key !== 'Escape' || e.repeat) return;
    // In Edit it first does what it always does there.
    const { builder, modalOpen } = game;
    if (room.view === 'edit' && (builder.placing || builder.selection || builder.drag || modalOpen)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    goBack();
  };
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', update); // a turned tablet

  // A tap or click on the scene aims the monster there; a drag or a pinch doesn't.
  let tap: PointerEvent | null = null;
  const onDown = (e: Event) => {
    const p = e as PointerEvent;
    tap = p.isPrimary && !p.button ? p : null;
  };
  const onUp = (e: Event) => {
    const { pointerId, clientX, clientY } = e as PointerEvent;
    const room = game.destroy;
    const still = tap?.pointerId === pointerId && Math.hypot(clientX - tap.clientX, clientY - tap.clientY) < TAP_PX;
    tap = null;
    if (!still || !room || room.view !== 'live' || !AIMED(room.run.disaster) || dock.hidden || !chooser.hidden) return;
    room.run.aim(camera.screenToWorld({ x: clientX - canvas!.getBoundingClientRect().left, y: clientY - canvas!.getBoundingClientRect().top }).x);
    update();
  };
  canvas?.addEventListener('pointerdown', onDown);
  canvas?.addEventListener('pointerup', onUp);

  /** The end card's heading, its line, and its buttons, the main one first. */
  function fillCard(room: DestroyRoom) {
    const { run } = room;
    const { ending, strength } = run;
    const kind: EventKind = run.lastKind;
    const next: EventStrength | null = ending === 'damaged' ? (strength === 'extreme' ? null : 'extreme') : strength === 'strong' ? 'severe' : strength === 'severe' ? 'extreme' : null;
    const restore = act('restore', W.restore, (r) => r.putBack());
    const stronger = next && act('stronger', W.stronger(next), (r) => r.again(next));
    const taken = takenWord(run);
    const watch = act('watch', ending === 'fell' || ending === 'cut' ? W.watch : taken && (ending === 'held' || ending === 'held-extreme') ? W.watchFlight : W.watchClosest, (r) => r.watch());
    const edit = act('edit', W.edit, (r) => r.edit());
    const why = run.firstBreak && act('why', W.why, (r) => r.why());
    const change = act('change', W.change, openShelf);
    const buttons =
      ending === 'held-extreme'
        ? room.bridge.kind === 'starter' ? [change, watch, edit] : [act('starter-again', W.smash, (r) => r.choose(null)), watch, edit, change]
        : ending === 'held' ? [stronger ?? restore, watch, edit]
        : ending === 'damaged' ? [restore, stronger, watch, why]
        : [restore, watch, edit, why];
    const held = ending === 'held' || ending === 'held-extreme';
    const vehicle = room.nextVehicle;
    if (held && vehicle) buttons.splice(1, 0, act('heavier', W.heavier(vehicle), (r) => r.heavier()));
    const actions = el('div', { class: 'destroy-actions' });
    actions.append(...buttons.filter((b) => !!b));
    actions.children[0].classList.add('primary');
    const line = [held ? W.held(run.presses) : `${story(run.presses)}. ${W.tally(run.tally)}`, run.traffic ? '' : W.wasOff].join(' ').trim();
    const title = held && taken ? W.takenEnding(ending === 'held-extreme', taken) : W.endings[ending!];
    const heading = el('h2', held ? { class: 'destroy-stamp' } : {}, title);
    // The face of the monster that came: this is where Rift's surprise lands.
    if (run.look) {
      const face = run.look === 'tornado' ? lineIcon(FUNNEL) : run.look === 'snow' ? lineIcon(FLAKE) : run.look === 'avalanche' ? lineIcon(HEAP) : run.look === 'rocks' || run.look === 'meteor' ? rockIcon(run.look === 'meteor', 48) : monsterFace(run.look, 48);
      face.dataset.testid = 'destroy-card-face';
      heading.prepend(face);
    }
    card.setAttribute('aria-label', kind === 'tornado' ? W.tornadoResult : kind === 'snow' ? (run.look === 'avalanche' ? 'Avalanche result' : 'Snowstorm result') : kind === 'rock' ? (run.look === 'meteor' ? 'Meteor result' : 'Rock fall result') : W.name);
    card.replaceChildren(heading, el('p', {}, line), actions);
    return `${title} ${line}`;
  }

  function fillWhy(room: DestroyRoom) {
    const { lines, figures } = room.whyWords();
    whyCard.replaceChildren(el('h2', {}, W.why), ...lines.map((line) => el('p', {}, line)), el('p', { 'data-testid': 'destroy-why-figures' }, figures), act('see-it', W.seeIt, (r) => r.seeIt(), 'primary'));
  }

  /** The strip's words. From the first break on they don't change until the run ends, so they're read out once. */
  function words(room: DestroyRoom): string {
    const { run, view, clip, chosen } = room;
    if (clip) {
      const { level, editor } = game;
      const { design } = editor;
      const tested = { members: design.members, at: positionsOf(design, anchorsWithPiers(level, design.piers)), road: roadLevel(level) };
      const close = run.closest;
      const what = clip.closest ? W.closest(pieceName(close!.piece, tested), close!.share) : W.replay(run.firstBreak?.name ?? '');
      return clip.still ? `${what} · ${W.still(clip.still)}` : what;
    }
    if (view !== 'live') return strip.textContent!;
    const parts: string[] = [];
    // Waiting, it's the disaster you've chosen; once called, the one that came.
    const kind: EventKind = run.phase === 'ready' ? run.disaster : run.lastKind;
    if (run.ending) parts.push(W.endings[run.ending]);
    else if (!run.traffic) parts.push(kind !== 'quake' ? W.trafficOffMonster : W.trafficOff);
    else if (run.phase === 'ready') parts.push(W.ready(chosen, kind));
    else if (!run.firstBreak && kind === 'tornado' && run.taken.length) parts.push(W.took(takenWord(run, true)));
    else if (!run.firstBreak) parts.push(run.phase === 'shaking' ? W.shaking(run.strength!, chosen, kind) : W.waiting(vehicleWord(run.sim.vehicles[0].id), kind));
    if (run.firstBreak && !run.ending) parts.push(W.firstBreak(run.firstBreak.name));
    return parts.join(' ');
  }

  function update() {
    const room = game.destroy;
    const view = room?.view ?? '';
    const inRoom = !!room && view !== 'edit' && game.screen === 'destroy';
    if (section.hidden !== !inRoom) {
      section.hidden = !inRoom;
      if (!inRoom) canvas?.removeAttribute('aria-label');
    }
    if (inRoom) canvas?.setAttribute('aria-label', room.run.disaster === 'rock' ? W.rockScene : room.run.disaster === 'monster' ? W.monsterScene : room.run.disaster === 'tornado' ? W.tornadoScene : room.run.disaster === 'snow' ? W.snowScene : W.scene);
    editBar.hidden = view !== 'edit' || game.screen !== 'build';
    const bar = editBar.hidden ? top : editBar;
    if (backButton.parentElement !== bar) {
      bar.prepend(backButton);
      if (bar === top) tag.after(save, reason);
      else bar.append(save, reason);
    }
    if (!editBar.hidden) editBar.style.top = `${(root.querySelector('.top-bar')?.getBoundingClientRect().bottom ?? 0) + 8}px`;
    if (!room) {
      if (dialog.open) dialog.close();
      if (dialog.dataset.testid) {
        delete dialog.dataset.testid;
        dialog.replaceChildren();
      }
      checked = saved = null;
      if (shown) celebrate(null);
      if (!shelf.hidden) closeShelf();
      closeChooser(false);
      shown = '';
      rained = null;
      return;
    }
    save.hidden = room.bridge.kind !== 'starter';
    if (checked !== room) {
      checked = room;
      // Only a starter has a Save a copy control. Don't leave a hidden reason
      // in a saved bridge's Edit, where its own storage message explains refusals.
      const why = save.hidden ? undefined : copyEntries(game).reason;
      setText(reason, why ?? '');
      save.setAttribute('aria-disabled', String(!!why));
    }
    if (room.leaveTo && !dialog.open) askLeave(room);
    if (!inRoom) {
      if (shown !== view) celebrate(null);
      shown = view;
      return;
    }
    const { run, clip } = room;
    const live = view === 'live';
    setText(name, room.bridge.name);
    setText(tag, room.bridge.kind === 'starter' ? W.copy : W.save);
    dock.hidden = !live || !shelf.hidden;
    if (!live) closeChooser(false);
    replayBar.hidden = !clip;
    nextStill.hidden = !clip?.still;
    card.hidden = view !== 'card';
    whyCard.hidden = view !== 'why';
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String(STRENGTHS[i] === room.chosen)));
    updateDisaster(run);
    traffic.setAttribute('aria-pressed', String(run.traffic));
    traffic.disabled = run.phase !== 'ready';
    reset.setAttribute('aria-disabled', String(run.phase === 'ready'));
    if (clip || (run.phase !== 'ready' && !run.ending)) help.setAttribute('aria-disabled', 'true');
    else help.removeAttribute('aria-disabled');

    const now = `${view} ${clip?.began ?? ''}`;
    let said = words(room);
    if (now !== shown) {
      since = performance.now();
      guard = clip ? SKIP_GUARD : view === 'card' ? CARD_GUARD : 0;
      shown = now;
      if (view !== 'card') card.replaceChildren();
      if (view === 'card') {
        said = fillCard(room);
        if (run.ending === 'held-extreme' && rained !== run) {
          rained = run;
          celebrate('paper');
        }
      } else if (view === 'why') fillWhy(room);
      if (view !== 'card') celebrate(null);
      const focus = clip ? skip : view === 'card' ? card.querySelector('button') : view === 'why' ? whyCard.querySelector('button') : shake;
      focus?.focus();
    }
    strip.classList.toggle('sr', view === 'card' || view === 'why');
    if (saved === room) said = 'Saved to your bridges. Changes now save by themselves.';
    setText(strip, said);
    if (!dock.hidden) {
      const y = strip.getBoundingClientRect().bottom;
      free = new DOMRect(0, y, window.innerWidth, Math.max(1, dock.getBoundingClientRect().top - y));
    }
  }

  /** The dock's parts that follow the disaster. */
  function updateDisaster(run: DisasterRun) {
    const { disaster: kind, spot, span } = run;
    const aimed = AIMED(kind);
    const rock = kind === 'rock';
    if (disaster.dataset.kind !== kind) {
      disaster.dataset.kind = kind;
      disaster.setAttribute('aria-label', W.disaster(kind));
      disaster.replaceChildren(...named(kind));
      strengths.setAttribute('aria-label', DISASTER_NAMES[kind]);
      slider.setAttribute('aria-label', rock ? W.rockAimLabel : W.aimLabel);
    }
    aimSep.hidden = aiming.hidden = aim.hidden = random.hidden = !aimed;
    aim.setAttribute('aria-pressed', String(run.aiming));
    random.setAttribute('aria-pressed', String(!run.aiming));
    slider.hidden = !aimed || !run.aiming;
    if (!slider.hidden) {
      const { start, end } = span;
      slider.min = String(start.x);
      slider.max = String(end.x);
      slider.value = String(spot.at);
      slider.setAttribute('aria-valuetext', W.aimAt(spot.at - start.x, end.x - start.x));
    }
    const first = run.phase === 'ready';
    const short = aimed && window.innerWidth < NARROW;
    setText(shake, rock ? (short ? W.dropShort : first ? W.drop : W.dropAgain) : short ? W.callShort : aimed ? (first ? W.call : W.callAgain) : kind === 'tornado' ? (first ? W.twist : W.twistAgain) : kind === 'snow' ? (first ? W.snow : W.snowAgain) : first ? W.shake : W.again);
    if (short) shake.setAttribute('aria-label', rock ? W.dropName : W.callName);
    else shake.removeAttribute('aria-label');
    // Not ready while the monster is here: it looks it, and takes no press, but keeps the focus.
    if (run.visiting) shake.setAttribute('aria-disabled', 'true');
    else shake.removeAttribute('aria-disabled');
  }

  update();
  return {
    update,
    back,
    free: () => free,
    dispose() {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', update);
      canvas?.removeEventListener('pointerdown', onDown);
      canvas?.removeEventListener('pointerup', onUp);
      celebrate(null);
      dialog.remove();
      section.remove();
      editBar.remove();
    },
  };
}
