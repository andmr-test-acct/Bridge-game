// Force Analysis DOM: load-case bar, unstable message, free body diagram panel,
// member hover tooltip and soil-anchor labels. Test IDs are part of the M4 test
// contract (docs/acceptance/M04-force-analysis.md).
import { MATERIALS } from '../core/materials';
import type { Game } from '../game';
import type { LoadCase } from '../physics/static/analyse';
import type { Camera } from '../render/camera';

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

/** "down", "up and to the left", … for a force vector (y up). */
export function direction(fx: number, fy: number): string {
  const mag = Math.hypot(fx, fy);
  if (mag === 0) return 'nowhere';
  const vertical = Math.abs(fy) / mag > 0.38 ? (fy < 0 ? 'down' : 'up') : '';
  const horizontal = Math.abs(fx) / mag > 0.38 ? (fx < 0 ? 'to the left' : 'to the right') : '';
  return vertical && horizontal ? `${vertical} and ${horizontal}` : vertical || horizontal;
}

export interface AnalysisPanel {
  update(): void;
  dispose(): void;
}

export function mountAnalysisPanel(root: HTMLElement, game: Game, camera: Camera): AnalysisPanel {
  const view = () => game.analysis;
  const memberMidpoint = (id: string) => {
    const m = game.editor.design.members.find((q) => q.id === id);
    const pos = game.editor.positions();
    if (!m) return undefined;
    const a = pos.get(m.a)!;
    const c = pos.get(m.b)!;
    return { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 };
  };

  // Load case bar.
  const bar = el('div', { class: 'analysis-bar', 'data-testid': 'analysis-bar' });
  const select = el('select', { 'data-testid': 'load-case', 'aria-label': 'Load case' });
  for (const [value, label] of LOAD_CASES) select.append(el('option', { value }, label));
  select.addEventListener('change', () => view().setLoadCase(select.value as LoadCase));
  const sliderWrap = el('label', { class: 'slider' }, 'Vehicle ');
  const slider = el('input', { type: 'range', min: '0', max: '1', step: '0.01', 'data-testid': 'vehicle-position', 'aria-label': 'Vehicle position' });
  slider.addEventListener('input', () => view().setPosition(Number(slider.value)));
  const sliderLabel = el('span', { 'data-testid': 'vehicle-position-label', class: 'slider-label' });
  sliderWrap.append(slider, sliderLabel);
  const legend = el('span', { class: 'legend' });
  legend.innerHTML = '<i class="t"></i>Tension <i class="c"></i>Compression <i class="s"></i>Slack';
  const scale = el('span', { 'data-testid': 'analysis-scale', class: 'scale' });
  const explainer = el('div', { 'data-testid': 'analysis-explainer', class: 'analysis-explainer' });
  const message = el('div', { 'data-testid': 'analysis-message', class: 'analysis-message', role: 'alert' });
  bar.append(el('span', { class: 'label' }, 'Load case'), select, sliderWrap, legend, scale, explainer, message);

  // Free body diagram.
  const fbd = el('div', { 'data-testid': 'fbd-panel', class: 'fbd-panel' });
  const fbdTitle = el('div', { class: 'fbd-title' });
  const fbdRows = el('div', { class: 'fbd-rows' });
  const sumX = el('div', { 'data-testid': 'fbd-sum-x', class: 'fbd-sum' });
  const sumY = el('div', { 'data-testid': 'fbd-sum-y', class: 'fbd-sum' });
  fbd.append(fbdTitle, fbdRows, sumX, sumY);
  // Hovering a row highlights its member/arrow (AC-M4-24). Delegated, because rows are rebuilt.
  fbdRows.addEventListener('mouseover', (e) => {
    const row = (e.target as HTMLElement).closest<HTMLElement>('[data-testid="fbd-row"]');
    if (row?.dataset.kind && row.dataset.id) view().setHighlight({ kind: row.dataset.kind as 'member' | 'load' | 'reaction', id: row.dataset.id });
  });
  fbdRows.addEventListener('mouseleave', () => view().setHighlight(null));

  const tooltip = el('div', { 'data-testid': 'member-tooltip', class: 'tooltip member-tooltip' });
  const anchorLabels = el('div', { class: 'anchor-labels' });
  root.append(bar, fbd, tooltip, anchorLabels);

  let fbdSig = '';
  const update = () => {
    const v = view();
    const info = v.info();
    bar.hidden = !info.open;
    if (select.value !== info.loadCase) select.value = info.loadCase;
    sliderWrap.hidden = info.loadCase !== 'vehicle' && !game.compareOpen; // the compare view's panes follow it in any load case
    if (Number(slider.value) !== info.vehiclePosition) slider.value = String(info.vehiclePosition);
    sliderLabel.textContent = info.positionText;
    message.textContent = info.message ?? '';
    message.hidden = !info.message;
    explainer.textContent = info.open ? v.explainer() : '';
    const max = v.maxUtilisation;
    const over = info.members.filter((m) => m.utilisation > 1).length;
    scale.textContent = info.stable
      ? over
        ? `Darkest = 100% of capacity · ${over} overloaded (drawn thick)`
        : `Darkest = ${Math.round(max * 100)}% of capacity`
      : '';
    scale.hidden = !info.stable;

    // FBD panel.
    if (info.fbd) {
      fbd.hidden = false;
      fbdTitle.textContent = `Free body diagram: ${info.fbd.joint}`;
      const members = new Map(game.editor.design.members.map((m) => [m.id, m]));
      const rows = [
        ...info.fbd.arrows.flatMap((a) => {
          const row = el('div', { 'data-testid': 'fbd-row', class: `fbd-row ${a.kind}`, 'data-kind': a.kind, 'data-id': a.id });
          if (info.highlight?.kind === a.kind && info.highlight.id === a.id) row.dataset.highlighted = 'true';
          const m = a.kind === 'member' ? members.get(a.id) : undefined;
          const mi = m ? v.memberInfo(m.id) : null;
          const joint = info.fbd!.joint;
          const name =
            a.kind === 'member'
              ? `${a.id} (${MATERIALS[m!.material].name}, ${mi?.state ?? ''})`
              : a.kind === 'load'
                ? info.fbd!.loadTitle
                : 'Support reaction';
          const mag = Math.hypot(a.fx, a.fy);
          const how =
            a.kind === 'member'
              ? mag < 0.005
                ? 'carries no force'
                : mi?.state === 'compression'
                  ? `pushes ${joint} away from ${a.other}`
                  : `pulls ${joint} toward ${a.other}`
              : a.kind === 'load'
                ? `acts ${direction(a.fx, a.fy)}`
                : `pushes ${direction(a.fx, a.fy)}`;
          row.textContent = `${name}: ${kN2(mag)} kN, ${how}  [Fx ${kN2(a.fx)}, Fy ${kN2(a.fy)}]`;
          if (a.kind !== 'load') return [row];
          // What the applied load is made of (AC-M5-26).
          const parts = info.fbd!.loadParts.map((p) =>
            el('div', { 'data-testid': 'fbd-load-part', class: `fbd-load-part ${p.kind}` }, `${p.label}: ${Math.abs(Math.hypot(p.fx, p.fy)).toFixed(2)} kN`),
          );
          return [row, ...parts];
        }),
      ];
      // The same arrows as last time: update the rows where they are. Replacing them would detach the row under the pointer
      // (so a hover on a row you scrolled to is lost) and, with wide text that needs scrolling, jump the panel.
      const sig = `${info.fbd.joint}|` + rows.map((r) => `${r.className}:${r.dataset.id ?? ''}`).join('|');
      if (sig === fbdSig && fbdRows.children.length === rows.length) {
        rows.forEach((fresh, i) => {
          const old = fbdRows.children[i] as HTMLElement;
          if (old.textContent !== fresh.textContent) old.textContent = fresh.textContent;
          if (fresh.dataset.highlighted) old.dataset.highlighted = 'true';
          else delete old.dataset.highlighted;
        });
      } else {
        fbdRows.replaceChildren(...rows);
        fbdSig = sig;
      }
      sumX.textContent = `ΣFx = ${kN2(info.fbd.sumFx)} kN`;
      sumY.textContent = `ΣFy = ${kN2(info.fbd.sumFy)} kN`;
    } else {
      fbd.hidden = true;
    }

    // Member tooltip: on hover with a mouse; on touch, for the member tapped with the Select tool (AC-M12-15).
    const b = game.builder;
    const touch = b.pointerType === 'touch';
    const tapped = touch && b.selection?.kind === 'member' ? b.selection.id : null;
    const hovered = info.open && info.stable ? (touch ? tapped : b.hoveredMember()) : null;
    const mi = hovered ? v.memberInfo(hovered) : null;
    const where = touch && hovered ? memberMidpoint(hovered) : b.pointer?.world;
    if (mi && where) {
      const at = camera.worldToScreen(where);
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
