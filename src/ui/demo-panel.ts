// The demos (M23, AC-M23-12 and 37): the game's own drawing of Level 1's gap, its words and its buttons, and an outline on the real button that
// each part is about. A part plays once, then waits for you (AC-M23-20). What each shows at each moment is in src/learning/demo.ts.
// The Stone arch's walkthrough uses the same card (M27): its pictures go round, so it has no title and no "Play again". DOM.
import type { Game } from '../game';
import { DEMO_LEVEL, demoAt, firstAt, PART, stillOf } from '../learning/demo';
import { bold, demoFor, WORDS, type DemoKind } from '../learning/intros';
import { Camera } from '../render/camera';
import { drawComparePane } from '../render/compare-view';
import { stoneFrame, stoneOverlay } from './stone-walkthrough';
import { sceneryEnv } from '../render/scenery-env';

export interface DemoPanel {
  update(): void;
  dispose(): void;
}

/** Nothing worked out about the bridge, so it's drawn in its own colours. */
const PLAIN = { stable: true, freeJoints: [], members: [], vehicle: null, s: null, critical: null, figures: {}, figureMembers: {} };
const GRAPE = '#5a2d82';
const PARTS = { first: WORDS.first, faster: WORDS.demo, stone: WORDS.stone };
const TITLES = { first: WORDS.firstTitle, faster: WORDS.demoTitle, stone: '' };

export function mountDemoPanel(root: HTMLElement, game: Game): DemoPanel {
  const card = document.createElement('div');
  card.className = 'demo-card';
  card.dataset.testid = 'demo';
  card.innerHTML = `<button data-testid=demo-skip>${WORDS.skip}</button><h2></h2><div role=status></div><canvas></canvas><div class=demo-row><button data-testid=demo-back>${WORDS.back}</button><span data-testid=demo-dots aria-hidden=true><i></i><i></i><i></i></span><button data-testid=demo-again>${WORDS.playAgain}</button><button class=primary data-testid=demo-next>${WORDS.next}</button><button class=primary data-testid=demo-done>${WORDS.startBuilding}</button></div>`;
  const [skip, , words, , row] = card.children as unknown as HTMLElement[];
  const [back, dots, again, next, done] = row.children as unknown as HTMLElement[];
  const canvas = card.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const camera = new Camera({ minZoom: 5, maxZoom: 400 });
  root.append(card);

  let start = 0;
  let frame = 0;
  /** The part you're on. */
  let page = 0;
  let part = -1;
  /** The demo that's up. */
  let shown: DemoKind | null = null;
  /** Outline the button of this part, or none, fill in its dot, and say its words once. */
  const turnTo = (to: number) => {
    if (to === part) return;
    part = to;
    const kind = game.demoKind;
    // The other demo's outlines go too: which one was up is no longer known once it's closed.
    for (const { control } of Object.values(PARTS).flat()) root.querySelector(`[data-testid=${control}]`)?.removeAttribute('data-point');
    PARTS[kind].forEach(({ title, text, control }, i) => {
      if (i === to) root.querySelector(`[data-testid=${control}]`)?.setAttribute('data-point', '');
      dots.children[i].classList.toggle('on', i === to);
      if (i === to) words.innerHTML = `<b${kind === 'stone' ? ' class=step' : ''}>${title}</b><p>${bold(demoFor(text, game.builder.pointerType))}</p>`;
    });
  };
  const press = (x: number, y: number) => {
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, 7);
    ctx.fillStyle = `${GRAPE}80`;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();
  };
  const draw = () => {
    cancelAnimationFrame(frame);
    if (card.hidden) return;
    const played = (performance.now() - start) / 1000;
    const still = sceneryEnv().reducedMotion;
    const stone = game.demoKind === 'stone';
    const over = stone ? still : still || played >= PART;
    const now = stone ? stoneFrame(page, played, still) : (game.demoKind === 'first' ? firstAt : demoAt)(over ? stillOf(page) : page * PART + played);
    turnTo(page);
    // What's out of sight keeps its place, so nothing moves.
    const see = (e: HTMLElement, yes: boolean) => (e.style.visibility = yes ? '' : 'hidden');
    see(back, page > 0);
    see(again, over && !still && !stone); // a still picture has nothing to play, and the Stone arch's go round
    see(skip, page < 2);
    next.hidden = page > 1;
    done.hidden = page < 2;
    const { clientWidth: w, clientHeight: h } = canvas;
    const dpr = devicePixelRatio;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    camera.setViewport(w, h);
    camera.setView({ zoom: w / 13, center: { x: 4, y: 0.2 } });
    drawComparePane(ctx, camera, DEMO_LEVEL, now.design, PLAIN, dpr);
    ctx.strokeStyle = GRAPE;
    if (now.mirror) {
      // Where the pieces are reflected.
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (stone) stoneOverlay(ctx, camera, page, played, still, press);
    if (now.finger) {
      const { x, y } = camera.worldToScreen(now.finger);
      press(x, y);
    }
    if (now.button) {
      // The button itself, as it is in the toolbar.
      ctx.fillStyle = '#fff';
      ctx.fillRect(w / 2 - 40, 12, 80, 34);
      ctx.strokeRect(w / 2 - 40, 12, 80, 34);
      ctx.fillStyle = '#1e1b2e';
      ctx.font = '600 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(now.button, w / 2, 34);
      press(w / 2 + 42, 48);
    }
    if (!over) frame = requestAnimationFrame(draw);
  };
  const go = (to: number) => {
    const held = card.contains(document.activeElement);
    start = performance.now();
    page = to;
    draw();
    // With the keyboard, the focus stays on what goes on.
    if (held && (page > 1 || !page)) (page ? done : next).focus();
  };
  const begin = () => go(0);
  skip.onclick = done.onclick = () => game.closeDemo();
  again.onclick = () => go(page);
  back.onclick = () => go(page - 1);
  next.onclick = () => go(page + 1);
  // The keyboard stays on the page, as with the toolbar's buttons.
  card.onmousedown = (e) => e.preventDefault();
  // Esc is the demo's while it plays, unless a question is open over it.
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !game.demoShown || game.modalOpen) return;
    game.closeDemo();
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  window.addEventListener('keydown', onKey, true);

  card.hidden = true;
  return {
    update() {
      const kind = game.demoShown ? game.demoKind : null;
      if (kind === shown) return;
      // Closed, opened, or "Your first bridge" closed with Level 2's still to play: start again.
      shown = kind;
      turnTo(-1);
      card.hidden = !kind;
      // The card has its name from the moment it shows; the words follow with the first frame.
      const heading = card.querySelector('h2')!;
      heading.textContent = kind && TITLES[kind];
      heading.hidden = kind === 'stone';
      cancelAnimationFrame(frame);
      if (kind) frame = requestAnimationFrame(begin); // once the layout has given it its place
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey, true);
      card.remove();
    },
  };
}
