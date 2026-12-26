// What's new, on the screen (M23): a level's card with its rings and "What's new here?", the card beside a result that says a material is
// unlocked, the burst and message for building below the road, and a support's small card. The game says which one shows, and the words and
// pictures are data (src/learning/intros.ts); layout-dom puts the two big cards at the top of the scene. DOM.
import type { Game } from '../game';
import { FIX_WORDS } from '../learning/fix-words';
import { bold, earnedWords, forPointer, WORDS, type Intro } from '../learning/intros';
import type { Camera } from '../render/camera';
import { CONFETTI_COLOURS } from '../render/effects';
import { anchorSizePx } from '../render/looks';
import { sceneryEnv } from '../render/scenery-env';
import { tagBoxOf } from '../render/structure';
import { badge } from './badge';
import { mountCelebration } from './celebration';
import type { Rect } from './layout';
import { leftRail } from './layout-dom';

/** The unlock follows the result panel after this long; at once with Reduce Motion (AC-M23-05). */
const UNLOCK_DELAY_MS = 500;
/** A support's card is this far from what it's about, which clears the footing. */
const BESIDE_PX = 22;

export interface IntroPanel {
  /** What shows, and its words. */
  update(): void;
  /** What sits on the scene, once the camera and the panels are where they'll be. */
  place(free: Rect): void;
  dispose(): void;
}

export function mountIntroPanel(root: HTMLElement, game: Game, camera: Camera): IntroPanel {
  const box = document.createElement('div');
  box.innerHTML =
    `<button data-testid=intro-again>${WORDS.again}</button><div class=intro-card data-testid=intro-card></div><div class=intro-card data-testid=fix-note></div><div class="intro-card party" data-testid=badge-card></div><div class="intro-card party" data-testid=unlock-card></div>` +
    '<div class="message discovery" data-testid=discovery></div><div class=burst data-testid=discovery-burst><svg viewBox="0 0 60 60"><path d="M30 14V2M30 46V58M14 30H2M46 30H58M19 19L10 10M41 41L50 50M41 19L50 10M19 41L10 50"/></svg></div><div class=support-card data-testid=support-card></div><div></div><div class=intro-card data-testid=hint-offer></div>';
  const [again, card, note, medal, unlock, discovery, burst, support, rings, offer] = box.children as unknown as HTMLElement[];
  leftRail(root).append(again);
  const celebrate = mountCelebration(root);
  root.append(box);
  box.setAttribute('aria-live', 'polite'); // what comes is read out, once
  again.onclick = () => game.askIntro();
  card.onclick = (e) => (e.target as Element).closest('button') && game.closeIntro();
  medal.onclick = (e) => {
    if (!(e.target as Element).closest('button')) return;
    const held = medal.contains(document.activeElement);
    game.closeBadge();
    if (held) root.querySelector<HTMLElement>('.result-panel .primary')!.focus();
  };
  offer.onclick = (e) => (e.target as Element).closest('button') && game.closeOffer();
  note.onclick = (e) => {
    const b = (e.target as Element).closest('button');
    if (!b) return;
    if (b.dataset.testid === 'fix-note-select') game.pickPiece();
    else game.closeFixNote();
  };
  // The keyboard stays on the page, as with the toolbar's buttons.
  again.onmousedown = card.onmousedown = medal.onmousedown = offer.onmousedown = note.onmousedown = (e) => e.preventDefault();

  /** Show this, or hide without any. Written only when it changes, so that the words aren't read out again. */
  const show = (e: HTMLElement, html: string | null | undefined | false) => {
    e.hidden = !html;
    if (e.dataset.html !== (html ||= '')) e.innerHTML = e.dataset.html = html;
  };
  const words = ({ picture, unlock: label, title }: Intro, text: string) => `${picture}<div>${label ? `<i>${WORDS.unlocked}</i> ` : ''}<b>${title}</b><p>${text}</p></div>`;

  /** A card for something earned: its picture, and paper confetti along its edges. */
  const party = (picture: string, { title, text }: { title: string; text: string }) =>
    Array.from({ length: 24 }, (_, i) => `<s style="left:${3 + ((i * 41) % 94)}%;${i % 2 ? 'top' : 'bottom'}:${4 + ((i * 5) % 9)}px;background:${CONFETTI_COLOURS[i % 3]};rotate:${i * 47}deg"></s>`).join('') +
    `${picture}<div><b>${title}</b><p>${text}</p></div>`;
  /** What the last celebration was for: each is once. */
  let cheered: unknown[] = [];

  let timer: ReturnType<typeof setTimeout> | undefined;
  let due = false;
  const update = () => {
    const held = document.activeElement;
    const inCard = card.contains(held);
    const intro = game.introShown;
    show(card, intro && `${words(intro, forPointer(intro.text, game.builder.pointerType))}<button class=primary data-testid=intro-ok>${intro.unlock ? WORDS.tryIt : WORDS.gotIt}</button>`);
    // The tip that came to Build from Help me fix it (M23, AC-M23-48).
    const tip = game.fixNote;
    show(note, tip && `<div><b>${tip.title}</b><p>${tip.text}</p></div>${game.canPickPiece ? '<button class=primary data-testid=fix-note-select>Select a piece</button>' : ''}<button data-testid=fix-note-ok>${FIX_WORDS.ok}</button>`);
    show(rings, game.introRings.map(() => '<div class=intro-ring data-testid=intro-ring></div>').join(''));
    again.hidden = !game.introHere || !!intro || game.demoShown || !!game.test || game.analysis.open;
    // Closed or asked for with the keyboard: the focus goes to the other one.
    if (!intro && inCard) again.focus();
    else if (intro && held === again) card.querySelector('button')!.focus();

    const [won, earned] = game.replay ? [] : [game.badgeCard, game.unlock];
    if (!earned && !won) {
      clearTimeout(timer);
      timer = undefined;
      due = false;
    } else
      timer ??= setTimeout(
        () => {
          due = true;
          update();
        },
        sceneryEnv().reducedMotion ? 0 : UNLOCK_DELAY_MS,
      );
    show(medal, due && won && `${party(badge('').outerHTML, won)}<button class=primary data-testid=badge-ok>${won.button}</button>`);
    show(unlock, due && earned && party(earned.picture, earnedWords(earned)));
    const what = due && (won ? 'badge' : earned?.unlock);
    if (!game.result || game.replay) celebrate(null);
    else if (what && (cheered[0] !== game.result || cheered[1] !== what)) {
      cheered = [game.result, what];
      celebrate(what);
    }

    burst.hidden = !game.discovery;
    show(discovery, game.discovery && WORDS.discovery);
    const { title, text, close } = WORDS.offer;
    show(offer, game.offerShown && `<div><b>${title}</b><p>${bold(text)}</p></div><button class=primary data-testid=hint-offer-close>${close}</button>`);
    root.querySelector('[data-testid=hint-button]')?.toggleAttribute('data-point', game.offerShown);
    const about = game.supportCard;
    show(support, about && `<b>${about.title}</b> ${about.text}`);
  };

  /** The point of a support, or the top of a pier, on the screen, and how far it reaches each side; null for one the level doesn't have. */
  const find = (id: string) => {
    const slot = game.level.pierSlots?.find((s) => s.id === id);
    const p = slot ?? game.level.anchors.find((a) => a.id === id);
    return p && { ...camera.worldToScreen(p), slot, k: slot ? camera.zoom / 2 : anchorSizePx(camera.zoom) };
  };
  const at = (x: number, y: number) => `left:${x}px;top:${y}px;`;
  const HIDE = 'display:none';
  /** A circle round a support's triangle, small enough to clear a "32 kN" label; a frame round a pier's price tag. */
  const ring = (id: string) => {
    const p = find(id);
    if (!p) return HIDE;
    const r = 1.3 * p.k + 4;
    const b = !p.slot ? { x: p.x - r, y: p.y + 0.55 * p.k - r, w: 2 * r, h: 2 * r } : tagBoxOf(game.level, p.slot, camera);
    const spare = p.slot ? 7 : 0;
    return b ? `${at(b.x - spare, b.y - spare)}width:${b.w + 2 * spare}px;height:${b.h + 2 * spare}px;${p.slot ? '' : 'border-radius:50%'}` : HIDE;
  };

  const place = (free: Rect) => {
    game.introRings.forEach((id, i) => ((rings.children[i] as HTMLElement).style.cssText = ring(id)));
    if (game.discovery) {
      const p = camera.worldToScreen(game.discovery);
      burst.style.cssText = at(p.x, p.y);
    }
    const p = game.supportCard && find(game.supportCard.id);
    if (!p) return;
    // Beside it, on the side away from the gap if there's room, and on the scene.
    const { offsetWidth: w, offsetHeight: h } = support;
    const sides = [p.x - p.k - BESIDE_PX - w, p.x + p.k + BESIDE_PX];
    if (p.x > free.x + free.width / 2) sides.reverse();
    const x = sides[0] > free.x && sides[0] + w < free.x + free.width ? sides[0] : sides[1];
    support.style.cssText = at(x, Math.max(free.y + 4, Math.min(p.y, free.y + free.height - h - 4)));
  };

  update();
  return {
    update,
    place,
    dispose() {
      clearTimeout(timer);
      celebrate(null);
      again.remove();
      box.remove();
    },
  };
}
