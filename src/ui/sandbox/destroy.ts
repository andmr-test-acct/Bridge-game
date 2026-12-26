// Destroy it's screen (S4): the top bar, the strip, the dock, the replay's Skip, the end cards and the shelf of bridges. What it shows
// comes from the room (destroy-room.ts). DOM.
import type { EventStrength } from '../../core/event-plan';
import { anchorsWithPiers } from '../../core/level';
import { positionsOf } from '../../core/design';
import { roadLevel } from '../../core/ground';
import { vehicleWord } from '../../core/vehicles';
import type { Game } from '../../game';
import { DESTROY_WORDS as W, STRENGTH_NAMES, STRENGTHS } from '../../learning/destroy-words';
import { diagnose } from '../../learning/diagnosis';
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

export function mountDestroy(root: HTMLElement, game: Game) {
  const div = (id: string, attrs: Record<string, string> = {}) => el('div', { 'data-testid': `destroy-${id}`, class: `destroy-${id}`, ...attrs });
  let since = 0;
  let guard = 0;
  /** A button that acts on the open room, unless it has only just appeared. */
  const act = (id: string, label: string, run: (room: DestroyRoom) => void, cls = '') =>
    button(`destroy-${id}`, label, () => {
      const room = game.destroy;
      if (!room || performance.now() - since < guard) return;
      run(room);
      update();
    }, cls);
  const goBack = () => void back();

  const section = el('section', { class: 'destroy', 'data-testid': 'destroy-room', 'aria-label': W.name });
  const top = div('top');
  const name = act('bridge', '', openShelf);
  const tag = el('span', { class: 'destroy-tag' });
  // One Back: it moves to Edit's bar and home again.
  const backButton = button('destroy-back', W.back, goBack);
  top.append(backButton, name, tag, button('destroy-menu', W.menu, () => game.navigate('menu')));
  const skip = act('skip', W.skip, (room) => room.toCard());
  const nextStill = act('next-still', W.nextStill, (room) => room.nextStill());
  const strip = div('status', { role: 'status' });
  const replayBar = el('div', { class: 'destroy-replay' });
  replayBar.append(nextStill, skip);

  const dock = div('dock');
  const strengths = el('div', { role: 'group', 'aria-label': W.dock });
  const picks = STRENGTHS.map((s) => act(s, STRENGTH_NAMES[s], (room) => { room.chosen = s; }));
  strengths.append(...picks);
  const shake = act('shake', W.shake, (room) => room.shake(), 'primary');
  const traffic = act('traffic', '', (room) => room.setTraffic(!room.run.traffic));
  dock.append(el('strong', {}, W.dock), strengths, shake, traffic, act('edit', W.edit, (room) => room.edit()), act('restore', W.restore, (room) => room.putBack()));

  const card = div('card', { role: 'region' });
  const whyCard = div('why-card', { role: 'region', 'aria-label': W.why });
  section.append(top, strip, replayBar, dock, card, whyCard);

  // Edit's own way back, under the toolbar.
  const editBar = el('div', { class: 'destroy-editbar' });
  editBar.append(button('destroy-done-edit', W.done, goBack));
  // Not modal: the top bar's Back closes it too.
  const shelf = div('shelf', { role: 'dialog', 'aria-label': W.shelf });
  shelf.hidden = true;
  top.after(shelf);
  root.append(section, editBar);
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

  function openShelf() {
    if (!shelf.hidden) return;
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
    // Newest first, as on the Sandbox screen; saves of the same moment by number, the later one first.
    const good = saves.filter((s) => s.name !== undefined).sort((a, b) => at(b) - at(a) || +b.id.slice(1) - +a.id.slice(1));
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
    if (!shelf.hidden) closeShelf();
    else if (!game.destroy?.back()) return false;
    update();
    return true;
  }

  const onKey = (e: KeyboardEvent) => {
    const room = game.destroy;
    if (!room) return;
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

  /** The end card's heading, its line, and its buttons, the main one first. */
  function fillCard(room: DestroyRoom) {
    const { run } = room;
    const { ending, strength } = run;
    const next: EventStrength | null = ending === 'damaged' ? (strength === 'extreme' ? null : 'extreme') : strength === 'strong' ? 'severe' : strength === 'severe' ? 'extreme' : null;
    const restore = act('restore', W.restore, (r) => r.putBack());
    const stronger = next && act('stronger', W.stronger(next), (r) => r.shake(next));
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
    const line = [held ? W.held(strength!) : W.tally(run.tally), run.traffic ? '' : W.wasOff].join(' ').trim();
    const heading = el('h2', held ? { class: 'destroy-stamp' } : {}, W.endings[ending!]);
    card.setAttribute('aria-label', W.name);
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
    if (run.ending) parts.push(W.endings[run.ending]);
    else if (!run.traffic) parts.push(W.trafficOff);
    else if (run.phase === 'ready') parts.push(W.ready(chosen));
    else if (!run.firstBreak) parts.push(run.phase === 'shaking' ? W.shaking(run.strength!, chosen) : W.waiting(vehicleWord(run.sim.vehicles[0].id)));
    if (run.firstBreak && !run.ending) parts.push(W.firstBreak(run.firstBreak.name));
    return parts.join(' ');
  }

  function update() {
    const room = game.destroy;
    const view = room?.view ?? '';
    const inRoom = !!room && view !== 'edit' && game.screen === 'destroy';
    if (section.hidden !== !inRoom) {
      section.hidden = !inRoom;
      if (inRoom) canvas?.setAttribute('aria-label', W.scene);
      else canvas?.removeAttribute('aria-label');
    }
    editBar.hidden = view !== 'edit' || game.screen !== 'build';
    const bar = editBar.hidden ? top : editBar;
    if (backButton.parentElement !== bar) bar.prepend(backButton);
    if (!editBar.hidden) editBar.style.top = `${(root.querySelector('.top-bar')?.getBoundingClientRect().bottom ?? 0) + 8}px`;
    if (!room) {
      if (shown) celebrate(null);
      if (!shelf.hidden) closeShelf();
      shown = '';
      rained = null;
      return;
    }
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
    replayBar.hidden = !clip;
    nextStill.hidden = !clip?.still;
    card.hidden = view !== 'card';
    whyCard.hidden = view !== 'why';
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String(STRENGTHS[i] === room.chosen)));
    setText(shake, run.phase === 'ready' ? W.shake : W.again);
    setText(traffic, W.traffic(run.traffic));
    traffic.setAttribute('aria-pressed', String(run.traffic));
    traffic.disabled = run.phase !== 'ready';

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
    setText(strip, said);
    if (!dock.hidden) {
      const y = strip.getBoundingClientRect().bottom;
      free = new DOMRect(0, y, window.innerWidth, Math.max(1, dock.getBoundingClientRect().top - y));
    }
  }

  update();
  return {
    update,
    back,
    free: () => free,
    dispose() {
      window.removeEventListener('keydown', onKey, true);
      celebrate(null);
      section.remove();
      editBar.remove();
    },
  };
}
