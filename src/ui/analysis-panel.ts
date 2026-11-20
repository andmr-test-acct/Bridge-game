// Force Analysis DOM: load-case bar, unstable message, free body diagram panel,
// member hover tooltip and soil-anchor labels. Test IDs are part of the M4 test
// contract (docs/acceptance/M04-force-analysis.md).
import { MATERIALS } from '../core/materials';
import type { Game } from '../game';
import type { LoadCase } from '../physics/static/analyse';
import type { Camera } from '../render/camera';
import { topLeftColumn } from './layout';

const LOAD_CASES: [LoadCase, string][] = [
  ['self-weight', 'Self-weight'],
  ['vehicle', 'Vehicle at position'],
  ['envelope', 'Worst case'],
];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text) e.textContent = text;
  return e;
}

/** Two decimals, never "-0.00". */
export function kN2(v: number): string {
  return (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export interface AnalysisPanel {
  update(): void;
  dispose(): void;
}

export function mountAnalysisPanel(root: HTMLElement, game: Game, camera: Camera): AnalysisPanel {
  const view = () => game.analysis;

  // Load case bar.
  const bar = el('div', { class: 'analysis-bar', 'data-testid': 'analysis-bar' });
  const select = el('select', { 'data-testid': 'load-case', 'aria-label': 'Load case' });
  for (const [value, label] of LOAD_CASES) select.append(el('option', { value }, label));
  select.addEventListener('change', () => view().setLoadCase(select.value as LoadCase));
  const sliderWrap = el('label', { class: 'slider' }, 'Vehicle ');
  const slider = el('input', { type: 'range', min: '0', max: '1', step: '0.01', 'data-testid': 'vehicle-position', 'aria-label': 'Vehicle position' });
  slider.addEventListener('input', () => view().setPosition(Number(slider.value)));
  sliderWrap.append(slider);
  const legend = el('span', { class: 'legend' });
  legend.innerHTML = '<i class="t"></i>Tension <i class="c"></i>Compression <i class="s"></i>Slack';
  const message = el('div', { 'data-testid': 'analysis-message', class: 'analysis-message', role: 'alert' });
  bar.append(el('span', { class: 'label' }, 'Load case'), select, sliderWrap, legend, message);

  // Free body diagram.
  const fbd = el('div', { 'data-testid': 'fbd-panel', class: 'fbd-panel' });
  const fbdTitle = el('div', { class: 'fbd-title' });
  const fbdRows = el('div', { class: 'fbd-rows' });
  const sumX = el('div', { 'data-testid': 'fbd-sum-x', class: 'fbd-sum' });
  const sumY = el('div', { 'data-testid': 'fbd-sum-y', class: 'fbd-sum' });
  fbd.append(fbdTitle, fbdRows, sumX, sumY);

  const tooltip = el('div', { 'data-testid': 'member-tooltip', class: 'tooltip member-tooltip' });
  const anchorLabels = el('div', { class: 'anchor-labels' });
  topLeftColumn(root).append(bar);
  root.append(fbd, tooltip, anchorLabels);

  const update = () => {
    const v = view();
    const info = v.info();
    bar.hidden = !info.open;
    if (select.value !== info.loadCase) select.value = info.loadCase;
    sliderWrap.hidden = info.loadCase !== 'vehicle';
    if (Number(slider.value) !== info.vehiclePosition) slider.value = String(info.vehiclePosition);
    message.textContent = info.message ?? '';
    message.hidden = !info.message;

    // FBD panel.
    if (info.fbd) {
      fbd.hidden = false;
      fbdTitle.textContent = `Free body diagram: ${info.fbd.joint}`;
      const members = new Map(game.editor.design.members.map((m) => [m.id, m]));
      fbdRows.replaceChildren(
        ...info.fbd.arrows.map((a) => {
          const row = el('div', { 'data-testid': 'fbd-row', class: `fbd-row ${a.kind}` });
          const m = a.kind === 'member' ? members.get(a.id) : undefined;
          const mi = m ? v.memberInfo(m.id) : null;
          const name =
            a.kind === 'member'
              ? `${a.id} (${MATERIALS[m!.material].name}, ${mi?.state ?? ''})`
              : a.kind === 'load'
                ? info.loadCase === 'self-weight'
                  ? 'Applied load (self-weight)'
                  : 'Applied load (self-weight + vehicle)'
                : 'Support reaction';
          row.textContent = `${name}: ${kN2(Math.hypot(a.fx, a.fy))} kN  [Fx ${kN2(a.fx)}, Fy ${kN2(a.fy)}]`;
          return row;
        }),
      );
      sumX.textContent = `ΣFx = ${kN2(info.fbd.sumFx)} kN`;
      sumY.textContent = `ΣFy = ${kN2(info.fbd.sumFy)} kN`;
    } else {
      fbd.hidden = true;
    }

    // Member tooltip on hover.
    const hovered = info.open && info.stable ? game.builder.hoveredMember() : null;
    const mi = hovered ? v.memberInfo(hovered) : null;
    if (mi && game.builder.pointer) {
      const at = camera.worldToScreen(game.builder.pointer.world);
      tooltip.textContent = `${hovered}: ${cap(mi.state)} ${Math.abs(mi.force).toFixed(1)} kN · capacity ${mi.capacity.toFixed(1)} kN · ${Math.round(mi.utilisation * 100)}% used`;
      tooltip.style.transform = `translate(${Math.round(at.x + 14)}px, ${Math.round(at.y - 34)}px)`;
      tooltip.hidden = false;
    } else {
      tooltip.hidden = true;
    }

    // Soil anchor labels.
    const labels = info.reactions
      .filter((r) => r.capacity !== null)
      .map((r) => {
        const anchor = game.level.anchors.find((a) => a.id === r.id)!;
        const at = camera.worldToScreen(anchor);
        const label = el('div', { 'data-testid': `anchor-label-${r.id}`, class: 'anchor-label' });
        label.textContent = `Soil anchor: ${Math.hypot(r.fx, r.fy).toFixed(1)} kN of ${r.capacity!.toFixed(1)} kN (${Math.round(r.utilisation! * 100)}%)`;
        label.classList.toggle('over', r.utilisation! > 1);
        label.style.transform = `translate(${Math.round(at.x - 60)}px, ${Math.round(at.y + 20)}px)`;
        return label;
      });
    anchorLabels.replaceChildren(...labels);
  };

  update();
  return {
    update,
    dispose() {
      bar.remove();
      fbd.remove();
      tooltip.remove();
      anchorLabels.remove();
    },
  };
}
