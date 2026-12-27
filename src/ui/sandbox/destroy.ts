// Destroy it's screen (S4, and the monster in S5): the top bar, the strip, the dock, the disaster chooser, the replay's Skip, the end
// cards and the shelf of bridges. What it shows comes from the room (destroy-room.ts). DOM.
import type { EventKind, EventStrength } from '../../core/event-plan';
import { anchorsWithPiers } from '../../core/level';
import { positionsOf } from '../../core/design';
import { roadLevel } from '../../core/ground';
import { vehicleWord } from '../../core/vehicles';
import { copyName } from '../../sandbox/save-copy';
import type { Game } from '../../game';
import { DESTROY_WORDS as W, DISASTER_NAMES, STRENGTH_NAMES, STRENGTHS } from '../../learning/destroy-words';
import { diagnose } from '../../learning/diagnosis';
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
const KINDS: readonly EventKind[] = ['quake', 'monster', 'rock'];

/** A disaster's icon and name. The monster's is always Rumble, so Rift stays a surprise. */
function named(kind: EventKind): (Node | string)[] {
  if (kind === 'monster') return [monsterFace('rumble', 32), DISASTER_NAMES[kind]];
  if (kind === 'rock') return [rockIcon(false, 32), DISASTER_NAMES[kind]];
  const icon = el('span', { 'aria-hidden': 'true' });
  icon.innerHTML = '<svg viewBox="0 0 26 26"><path d="M2 17h6l3-9 4 12 3-10 2 7h6"/></svg>';
  return [icon, DISASTER_NAMES[kind]];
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
  const copyTitle = 'Save a copy';
  const copyEntries = () => game.sandboxStore?.load(false) ?? { saves: [], reason: "Sandbox saves can't be used here." };

  const section = el('section', { class: 'destroy', 'data-testid': 'destroy-room', 'aria-label': W.name });
  const top = div('top');
  const name = act('bridge', '', openShelf, 'destroy-more');
  const tag = el('span', { class: 'destroy-tag' });
  // One Back: it moves to Edit's bar and home again.
  const backButton = btn('back', W.back, goBack, 'destroy-pale');
  const save = btn('save-copy', copyTitle, () => { if (!reason.textContent) openCopy(); }, 'destroy-pale');
  const menu = btn('menu', W.menu, () => { game.destroy?.leave('menu'); update(); }, 'destroy-pale');
  const reason = el('span', { id: 'destroy-copy-reason', class: 'destroy-copy-reason' });
  save.setAttribute('aria-describedby', reason.id);
  top.append(backButton, name, tag, save, reason, menu);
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
  const dialog = el('dialog', { class: 'remixes destroy-dialog' });
  root.append(section, editBar, dialog);
  let saved: DestroyRoom | null = null;
  let checked: DestroyRoom | null = null;

  function display(id: string, title: string, role: string, ...content: HTMLElement[]) {
    dialog.dataset.testid = 'destroy-' + id;
    dialog.setAttribute('role', role);
    dialog.setAttribute('aria-label', title);
    dialog.replaceChildren(el('h2', {}, title), ...content);
    if (!dialog.open) dialog.showModal();
  }

  function cancelDialog() {
    const room = game.destroy!;
    if (dialog.dataset.testid === 'destroy-copy-form' && room.leaveTo) return askLeave(room);
    dialog.close();
    const target = room.leaveTo === 'menu' ? (room.view === 'edit' ? root.querySelector<HTMLElement>('[data-testid=levels-button]') : menu) : room.leaveTo ? backButton : save;
    room.leaveTo = null;
    target?.focus();
  }

  function leave(room: DestroyRoom) {
    dialog.close();
    game.navigate(room.leaveTo!);
  }

  function askLeave(room: DestroyRoom) {
    const stay = btn('leave-stay', 'Stay', cancelDialog);
    display('leave', 'Leave your changes?', 'alertdialog',
      el('p', {}, "You changed the starter bridge and haven't saved it."), stay,
      btn('leave-go', 'Leave', () => leave(room)),
      btn('leave-save', copyTitle, openCopy, 'primary'));
    stay.focus();
  }

  function openCopy() {
    const room = game.destroy!;
    const { saves, reason } = copyEntries();
    if (saves.length >= 100 || reason) {
      const ok = btn('copy-cancel', 'OK', cancelDialog);
      display('copy-form', copyTitle, 'dialog', el('p', {}, reason ?? 'You have 100 saved bridges, the most there can be. Delete one in Sandbox, then save this copy.'), ok);
      ok.focus();
      return;
    }
    const field = el('input', { type: 'text', 'data-testid': 'destroy-copy-name' });
    field.value = copyName(saves, 'Starter bridge');
    const label = el('label', {}, 'Name');
    label.append(field);
    const error = el('p', { role: 'alert', 'data-testid': 'destroy-copy-error' });
    const confirm = btn('copy-save', 'Save', () => {
      const result = room.save(field.value);
      if (!result.ok) {
        setText(error, result.reason);
        setText(confirm, 'Try again');
        return;
      }
      saved = room;
      if (room.leaveTo) return leave(room);
      dialog.close();
      update();
      name.focus();
    }, 'primary');
    field.onkeydown = e => {
      if (e.key === 'Enter' && !e.repeat && !e.isComposing) { e.preventDefault(); confirm.click(); }
    };
    display('copy-form', copyTitle, 'dialog', el('p', {}, 'It joins your bridges in Sandbox. Changes to it then save by themselves.'), label, error, btn('copy-cancel', W.cancel, cancelDialog), confirm);
    field.focus();
    field.select();
  }

  dialog.oncancel = e => { e.preventDefault(); cancelDialog(); };
  dialog.onkeydown = e => {
    e.stopPropagation();
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement) e.preventDefault();
    if (e.key === 'Tab') {
      const tabs = dialog.querySelectorAll<HTMLElement>('input,button');
      const end = tabs[e.shiftKey ? 0 : tabs.length - 1];
      if (e.target === end) {
        e.preventDefault();
        tabs[e.shiftKey ? tabs.length - 1 : 0].focus();
      }
    }
  };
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
    const pick = (label: string, id: string | null) =>
      button('', label, () => {
        closeShelf();
        game.destroy?.choose(id);
        update();
      });
    shelf.append(el('h2', {}, W.shelf), pick('Starter bridge', null));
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
    if (!room) return;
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
    if (!still || !room || room.view !== 'live' || room.run.disaster === 'quake' || dock.hidden || !chooser.hidden) return;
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
    const watch = act('watch', ending === 'fell' || ending === 'cut' ? W.watch : W.watchClosest, (r) => r.watch());
    const edit = act('edit', W.edit, (r) => r.edit());
    const why = run.firstBreak && act('why', W.why, (r) => r.why());
    const change = act('change', W.change, openShelf);
    const buttons =
      ending === 'held-extreme'
        ? room.bridge.kind === 'starter' ? [change, watch, edit] : [act('starter-again', W.smash, (r) => r.choose(null)), watch, edit, change]
        : ending === 'held' ? [stronger ?? restore, watch, edit]
        : ending === 'damaged' ? [restore, stronger, watch, why]
        : [restore, watch, edit, why];
    const actions = el('div', { class: 'destroy-actions' });
    actions.append(...buttons.filter((b) => !!b));
    actions.children[0].classList.add('primary');
    const held = ending === 'held' || ending === 'held-extreme';
    const line = [held ? W.held(strength!, kind) : W.tally(run.tally), run.traffic ? '' : W.wasOff].join(' ').trim();
    const heading = el('h2', held ? { class: 'destroy-stamp' } : {}, W.endings[ending!]);
    // The face of the monster that came: this is where Rift's surprise lands.
    if (run.look) {
      const face = run.look === 'rocks' || run.look === 'meteor' ? rockIcon(run.look === 'meteor', 48) : monsterFace(run.look, 48);
      face.dataset.testid = 'destroy-card-face';
      heading.prepend(face);
    }
    card.setAttribute('aria-label', kind === 'rock' ? (run.look === 'meteor' ? 'Meteor result' : 'Rock fall result') : W.name);
    card.replaceChildren(heading, el('p', {}, line), actions);
    return `${W.endings[ending!]} ${line}`;
  }

  function fillWhy(room: DestroyRoom) {
    const { sim } = room.run;
    const { card: words } = diagnose({ level: game.vehicleLevel, design: game.editor.design, result: sim.result(), vehicles: sim.vehicles });
    whyCard.replaceChildren(el('h2', {}, W.why), el('p', {}, words.what), el('p', {}, words.why), ...(room.instant ? [el('p', {}, W.instant)] : []), act('see-it', W.seeIt, (r) => r.seeIt(), 'primary'));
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
    if (inRoom) canvas?.setAttribute('aria-label', room.run.disaster === 'rock' ? W.rockScene : room.run.disaster === 'monster' ? W.monsterScene : W.scene);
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
      const why = save.hidden ? undefined : copyEntries().reason;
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
    const aimed = kind !== 'quake';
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
    setText(shake, rock ? (short ? W.dropShort : first ? W.drop : W.dropAgain) : short ? W.callShort : aimed ? (first ? W.call : W.callAgain) : first ? W.shake : W.again);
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
