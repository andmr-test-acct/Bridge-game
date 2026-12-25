import { DISASTER_ESTIMATE, DISASTER_MOMENT, ENDING, breakDetail, firstBreak } from '../../learning/event-words';
import { mountCelebration } from '../celebration';
import { button, el } from '../dom';
import type { DisasterRun } from './disaster-run';

export const destroyButton = (id: string, label: string, run: () => void, primary = false) =>
  button('destroy-' + id, label, run, primary ? 'primary' : '');

export function mountEnding(room: HTMLElement, actions: {
  reset(): void; edit(): void; stronger(): void; keep(): void; shelf(): void; starter(): void; estimate(): void;
  watch(closest: boolean): void; showMoment(): void; closeMoment(): void;
}) {
  const celebrate = mountCelebration(room);
  const card = el('section', { class: 'destroy-card', 'aria-label': 'Earthquake result' });
  const heading = el('h2');
  const title = el('p');
  const buttons = el('div', { class: 'destroy-actions' });
  card.append(heading, title, buttons);
  let readyAt = 0;
  card.addEventListener('click', e => {
    if (performance.now() >= readyAt) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  const analysis = el('section', { class: 'destroy-card', 'aria-label': 'Force Analysis' });
  const detail = el('p');
  analysis.append(el('h2', {}, 'Force Analysis'),
    el('div', { class: 'destroy-actions' },
      'From your test · ' + DISASTER_MOMENT),
    detail, el('p', {}, DISASTER_ESTIMATE),
    destroyButton('estimate', 'Estimate', actions.estimate),
    destroyButton('close-analysis', 'Back', actions.closeMoment));
  room.append(card, analysis);
  card.hidden = analysis.hidden = true;
  return {
    show(run: DisasterRun, fresh: boolean) {
      if (!run.ending) return;
      const ending = run.ending;
      const held = ending === 'held' || ending === 'extreme';
      const failure = run.failure;
      heading.textContent = ENDING[ending];
      heading.classList.toggle('held-stamp', held);
      title.textContent = failure ? firstBreak(failure) + '.' : held ? `${run.strength} earthquake · Road open` : 'Traffic can’t cross.';
      const next = run.strength === 'Strong' ? 'Severe' : 'Extreme';
      buttons.replaceChildren(
        ending === 'extreme' ? destroyButton('starter-again', 'Now try to smash the starter bridge', actions.starter, true) :
        held ? destroyButton('stronger', 'Try ' + next, actions.stronger, true) :
        destroyButton('restore-result', 'Put it back', actions.reset, true),
        destroyButton('watch', held ? 'Watch the closest call' : 'Watch again', () => actions.watch(held)),
        destroyButton('edit-result', 'Edit', actions.edit),
      );
      if (failure) buttons.append(destroyButton('why', 'Why did it break?', actions.showMoment));
      if (ending === 'damaged' && run.strength !== 'Extreme') buttons.append(destroyButton('stronger', 'Try ' + next, actions.stronger));
      if (ending === 'extreme') buttons.append(destroyButton('change-result', 'Change bridge', actions.shelf));
      if (!held && run.canKeepSmashing) buttons.append(destroyButton('keep', 'Keep smashing', actions.keep));
      card.hidden = false;
      analysis.hidden = true;
      readyAt = performance.now() + 500;
      if (fresh && ending === 'extreme') celebrate('paper');
      card.querySelector('button')?.focus();
    },
    moment(run: DisasterRun) {
      const failure = run.failure;
      if (!failure) return;
      detail.textContent = breakDetail(failure);
      card.hidden = true;
      analysis.hidden = false;
      analysis.querySelector('button')?.focus();
    },
    hide() { card.hidden = analysis.hidden = true; celebrate(null); },
  };
}
