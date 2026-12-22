// The replay bar (M7): play, slow motion, stepping, marks, the scrubber, the clock, the failure banner, and the
// ways back to the result panel or Build. DOM. Test IDs are part of the M7 contract (docs/acceptance/M07-replay.md).
import type { Game } from '../game';
import { STRESS_COLOURS } from '../render/stress-colours';
import { replayClockText } from './replay-view';
import { setText } from './set-text';
import { iconise } from './chrome';

/** Colour of the `result` mark on the scrubber: dark grey. */
export const RESULT_MARK_COLOUR = '#424242';
const MARK_COLOURS = { failure: STRESS_COLOURS.danger, break: STRESS_COLOURS.warn, result: RESULT_MARK_COLOUR } as const;
/** Width of the scrubber's thumb (px): a range input maps values over the track inset by half of it. */
const THUMB_PX = 48;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text) e.textContent = text;
  return e;
}

function button(testId: string, label: string, title: string, onClick: () => void): HTMLButtonElement {
  const b = el('button', { type: 'button', 'data-testid': testId, title }, label);
  b.addEventListener('mousedown', (e) => e.preventDefault());
  b.addEventListener('click', onClick);
  return b;
}

export interface ReplayBar {
  update(): void;
  dispose(): void;
}

/**
 * `leave` closes the replay: 'result' back to the result panel, 'build' straight back to Build. The app passes it
 * so it can keep the browser history in step.
 */
export function mountReplayBar(root: HTMLElement, game: Game, leave: (to: 'result' | 'build') => void): ReplayBar {
  const p = () => game.replay?.player ?? null;
  const bar = el('div', { class: 'replay-bar', role: 'toolbar', 'aria-label': 'Replay', 'data-testid': 'replay-bar' });

  const pause = iconise(button('replay-pause', 'Pause', 'Pause (P)', () => p()?.pause()));
  const play = iconise(button('replay-play', 'Play', 'Play at normal speed (P)', () => p()?.play()));
  const slow = button('replay-slowmo', 'Slow-mo ¼×', 'Slow motion: a quarter of normal speed (S)', () => p()?.slowMotion());
  const back = iconise(button('replay-step-back', 'Step', 'One frame back (,)', () => p()?.step(-1)));
  const forward = iconise(button('replay-step-forward', 'Step', 'One frame forward (.)', () => p()?.step(1)));
  const prevMark = iconise(button('replay-prev-mark', 'Mark', 'Previous mark', () => p()?.previousMark()));
  const jump = iconise(button('replay-jump-failure', 'Failure', 'Jump to the moment of failure', () => p()?.jumpToFailure()));
  const nextMark = iconise(button('replay-next-mark', 'Mark', 'Next mark', () => p()?.nextMark()));
  const clock = el('span', { class: 'sim-clock replay-clock', 'data-testid': 'replay-clock' });
  const legend = el('span', { class: 'legend stress' });
  legend.innerHTML = '<i class="ok"></i>&lt;60% <i class="warn"></i>60–90% <i class="danger"></i>&gt;90%';
  const close = iconise(button('replay-close', 'Result', 'Back to the result (Esc)', () => leave('result')));
  const toBuild = button('replay-build', 'Back to build', 'Back to building, with the design as it was', () => leave('build'));
  toBuild.classList.add('primary');
  const banner = el('div', { class: 'failure-banner replay-banner', 'data-testid': 'replay-banner', role: 'status' });
  // The Explain button (M9, AC-M9-13). The slot keeps its width when the button is hidden (AC-M7-11).
  const explainSlot = el('span', { class: 'replay-explain-slot', 'data-testid': 'replay-explain-slot' });
  const explain = button('replay-explain', 'Explain', 'Why did it fail? A short explanation, and what to try', () => game.explain());
  explainSlot.append(explain);

  const track = el('div', { class: 'replay-track' });
  const scrubber = el('input', { type: 'range', min: '0', max: '0', step: '1', value: '0', 'data-testid': 'replay-scrubber', 'aria-label': 'Replay position' });
  const marks = el('div', { class: 'replay-marks', 'aria-hidden': 'true' });
  track.append(scrubber, marks);
  scrubber.addEventListener('pointerdown', () => p()?.pause());
  // A key steps from the scrubber's own value, so bring that up to date first: the replay may have moved since the last
  // animation frame (CI failure of AC-M7-05, 2026-12-22).
  scrubber.addEventListener('keydown', () => update());
  scrubber.addEventListener('input', () => {
    const player = p();
    if (!player) return;
    player.pause();
    player.seek(Number(scrubber.value));
    update();
  });

  const controls = el('div', { class: 'replay-controls' });
  controls.append(pause, play, slow, back, forward, prevMark, jump, nextMark, clock, legend, explainSlot, close, toBuild);
  bar.append(banner, controls, track);
  root.append(bar);

  let marksKey = '';
  const update = () => {
    const view = game.replay;
    bar.hidden = !view || game.screen !== 'build';
    if (!view) {
      marksKey = '';
      return;
    }
    const player = view.player;
    const last = player.lastFrame;
    scrubber.max = String(last);
    if (scrubber.value !== String(player.frame)) scrubber.value = String(player.frame);
    setText(clock, replayClockText(player.frame));
    pause.setAttribute('aria-pressed', String(!player.playing));
    play.setAttribute('aria-pressed', String(player.playing && player.speed === 1));
    slow.setAttribute('aria-pressed', String(player.playing && player.speed !== 1));
    jump.hidden = !player.failureMark;
    prevMark.disabled = player.previousMarkFrame === null;
    nextMark.disabled = player.nextMarkFrame === null;
    explain.hidden = !game.canExplain;
    explain.setAttribute('aria-pressed', String(!!game.explanation));
    banner.hidden = !view.banner;
    setText(banner, view.banner ?? '');

    const key = `${last}|${JSON.stringify(player.source.marks)}`;
    if (key !== marksKey) {
      marksKey = key;
      marks.replaceChildren(
        ...player.source.marks.map((m) => {
          const dot = el('span', { class: `replay-mark ${m.kind}`, 'data-testid': 'replay-mark', 'data-kind': m.kind, 'data-frame': String(m.frame) });
          const frac = last > 0 ? m.frame / last : 0;
          // Where the thumb's centre sits for that frame.
          dot.style.left = `calc(${THUMB_PX / 2}px + (100% - ${THUMB_PX}px) * ${frac})`;
          dot.style.backgroundColor = MARK_COLOURS[m.kind];
          dot.title = m.kind === 'result' ? 'Result' : `${m.kind === 'failure' ? 'First failure' : 'Break'}: ${m.member ?? m.anchor ?? ''}`;
          return dot;
        }),
      );
    }
  };
  update();
  return {
    update,
    dispose() {
      bar.remove();
    },
  };
}
