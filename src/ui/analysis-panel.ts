// Force Analysis DOM: load-case bar, unstable message, free body diagram panel,
// member hover tooltip and soil-anchor labels. Test IDs are part of the M4 test
// contract (docs/acceptance/M04-force-analysis.md).
import { MATERIALS } from '../core/materials';
import { unscored, type Game } from '../game';
import type { LoadCase } from '../physics/static/analyse';
import { HELP_LINK } from '../game/help-link';
import type { Camera } from '../render/camera';
import { setText } from './set-text';
import { button, el } from './dom';
import { iconise } from './chrome';
import { FORCES_VIEWS, FORCES_WORDS as W } from '../learning/forces';

const LOAD_CASES: [LoadCase, string][] = [
  ['self-weight', 'Just its own weight'],
  ['vehicle', 'Vehicle in one place'],
  ['envelope', 'Whole crossing'],
];

/** Two decimals, never "-0.00". */
export function kN2(v: number): string {
  return (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);
}

const WORDS = { tension: 'stretched', compression: 'squeezed', slack: 'loose' };

/** You've inspected a piece: the prompt stays away until the page is reloaded (AC-M19-13). */
let inspected = false;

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
  const select = el('select', { 'data-testid': 'load-case', 'aria-label': "What's on the bridge" });
  for (const [value, label] of LOAD_CASES) select.append(el('option', { value }, label));
  select.addEventListener('change', () => view().setLoadCase(select.value as LoadCase));
  const sliderWrap = el('label', { class: 'slider' }, 'Vehicle ');
  const slider = el('input', { type: 'range', min: '0', max: '1', step: '0.01', 'data-testid': 'vehicle-position', 'aria-label': 'Vehicle position' });
  slider.addEventListener('input', () => view().setPosition(Number(slider.value)));
  const sliderLabel = el('span', { 'data-testid': 'vehicle-position-label', class: 'slider-label' });
  sliderWrap.append(slider, sliderLabel);
  const legend = el('span', { class: 'legend', 'data-testid': 'analysis-legend' });
  legend.title = 'Stretched is tension, squeezed is compression, loose is slack.';
  legend.innerHTML = '<i class="t"></i>Blue: being stretched · <i class="c"></i>Red: being squeezed · <i class="s"></i>Grey: loose';
  // On a level with stone (M18a2): one line saying what red and blue mean for stone. It goes where the legend goes.
  const stoneLegend = el('span', { class: 'legend-stone', 'data-testid': 'analysis-legend-stone' }, 'Stone: red is squeezed, as it should be. A little blue (stretched) is allowed, but its limit is low.');
  // Colour mode (AC-M13-16): scaled to the most-loaded member, or against a fixed 100% of capacity.
  const modes = el('span', { class: 'colour-modes', role: 'group', 'aria-label': 'Colour scale' });
  const modeButtons = (
    [
      ['scaled', 'Compare pieces'],
      ['capacity', '% of limit'],
    ] as const
  ).map(([mode, label]) => {
    const b = el('button', { type: 'button', class: 'mode-toggle', 'data-testid': `analysis-mode-${mode}` }, label);
    b.addEventListener('click', () => view().setColourMode(mode));
    return [mode, b] as const;
  });
  modes.append(...modeButtons.map(([, b]) => b));
  const modeNote = el('span', { 'data-testid': 'analysis-mode-note', class: 'scale' });
  const prompt = el('span', { 'data-testid': 'analysis-prompt', class: 'scale' });
  const scale = el('span', { 'data-testid': 'analysis-scale', class: 'scale' });
  const overloaded = el('span', { 'data-testid': 'analysis-overloaded', class: 'scale overloaded' });
  const explainer = el('span', { 'data-testid': 'analysis-explainer' });
  const message = el('div', { 'data-testid': 'analysis-message', class: 'analysis-message', role: 'alert' });
  const compareNote = el('span', { 'data-testid': 'analysis-compare-note', class: 'compare-note' });
  // One flowing paragraph: the bar is short, and each of these on a line of its own would push the explanation out of it.
  const text = el('div', { 'data-testid': 'analysis-text', class: 'analysis-explainer' });
  text.append(prompt, ' ', modeNote, ' ', scale, ' ', overloaded, ' ', explainer);
  bar.append(el('span', { class: 'label' }, "What's on the bridge"), select, message, sliderWrap, compareNote, legend, stoneLegend, modes, text);

  // Free body diagram.
  const fbd = el('div', { 'data-testid': 'fbd-panel', class: 'fbd-panel' });
  const fbdTitle = el('div', { class: 'fbd-title' });
  const fbdRows = el('div', { class: 'fbd-rows' });
  const sumX = el('div', { 'data-testid': 'fbd-sum-x', class: 'fbd-sum' });
  const sumY = el('div', { 'data-testid': 'fbd-sum-y', class: 'fbd-sum' });
  const balanced = el('div', {}, 'These forces cancel out, so the joint stays still.');
  fbd.append(fbdTitle, fbdRows, sumX, sumY, balanced);
  // Hovering a row highlights its member/arrow (AC-M4-24). Delegated, because rows are rebuilt.
  fbdRows.addEventListener('mouseover', (e) => {
    const row = (e.target as HTMLElement).closest<HTMLElement>('[data-testid="fbd-row"]');
    if (row?.dataset.kind && row.dataset.id) view().setHighlight({ kind: row.dataset.kind as 'member' | 'load' | 'reaction', id: row.dataset.id });
  });
  fbdRows.addEventListener('mouseleave', () => view().setHighlight(null));

  const tooltip = el('div', { 'data-testid': 'member-tooltip', class: 'tooltip member-tooltip' });
  const anchorLabels = el('div', { class: 'anchor-labels' });
  root.append(bar, tooltip, anchorLabels);

  // The strip (M23, AC-M23-64): two simple views, and everything above under All the forces.
  const strip = el('section', { class: 'forces-panel strip-panel', 'data-testid': 'forces-panel', 'aria-label': W.name });
  const tabs = FORCES_VIEWS.map((v, i) => button(`forces-${v}`, W.views[i], () => view().setView(v)));
  const close = iconise(button('forces-close', W.close, () => view().setOpen(false)));
  const head = el('div', { class: 'forces-head' });
  const source = el('span', { class: 'forces-source', 'data-testid': 'forces-source' });
  // "What does this mean?" for the view, and for the label; in levels only (M32).
  let viewEntry = '';
  const viewHelp = button('forces-help', HELP_LINK, () => game.helpLink.open(viewEntry), 'help-link');
  const sourceHelp = button('forces-source-help', '?', () => game.helpLink.open('Estimate or test?'), 'help-link mark');
  sourceHelp.ariaLabel = HELP_LINK;
  head.append(el('b', {}, W.name), ...tabs, el('i'), source, sourceHelp, close);
  const said = el('div', { class: 'sr', 'aria-live': 'polite' });
  const title = el('h2', { 'data-testid': 'forces-title' });
  const words = el('p', { 'data-testid': 'forces-text' });
  const lines = el('div');
  const stone = stoneLegend.cloneNode(true) as HTMLElement; // today's line, in the second view too
  stone.removeAttribute('data-testid');
  lines.append(title, words, stone);
  const gauge = el('div', { class: 'forces-scale', 'data-testid': 'forces-scale', 'aria-hidden': 'true' });
  gauge.innerHTML = '<i data-testid="forces-scale-limit"></i><b data-testid="forces-scale-pointer"></b>';
  const pointer = gauge.lastElementChild as HTMLElement;
  const key = el('div', { class: 'forces-key', 'data-testid': 'forces-key' });
  const simple = el('div', { class: 'forces-body' });
  // The view's link goes under its scale, or under the key when there's no scale: the header has no room for it.
  const middle = el('div', { class: 'forces-col' });
  middle.append(gauge);
  const side = el('div', { class: 'forces-col' });
  side.append(key);
  simple.append(lines, middle, side);
  const all = el('div', { class: 'forces-all' });
  strip.append(head, simple, all, said);
  root.append(strip);
  let keyFor = '';
  let qualified = false;
  const updateStrip = () => {
    const f = view().forces();
    strip.hidden = !f;
    // The compare view keeps the bar across the top.
    if (game.compareOpen) {
      if (bar.parentElement !== root) root.append(bar);
    } else if (bar.parentElement !== all) all.append(bar, fbd);
    if (!f) return void setText(said, '');
    FORCES_VIEWS.forEach((v, i) => {
      tabs[i].setAttribute('aria-pressed', String(v === f.view));
      tabs[i].disabled = f.moving && v !== f.view && !view().moment;
    });
    // While it can move, the load case stays: another one may hold (cables that go slack).
    const detailed = f.view === 'all';
    const full = detailed && !f.moving;
    strip.classList.toggle('all', detailed);
    simple.hidden = full;
    all.hidden = !detailed;
    source.hidden = f.moving;
    const levels = !unscored(game.place) && !game.destroy;
    viewEntry = f.moving ? 'This bridge can move' : f.view === 'hard' ? 'How hard?' : f.view === 'pull' ? 'Stretched or squeezed?' : '';
    viewHelp.hidden = !levels || !viewEntry;
    sourceHelp.hidden = !levels || f.moving;
    const recorded = f.source === 'test' || f.source === 'disaster';
    source.style.borderStyle = recorded ? 'solid' : 'dashed';
    const leavesOut = !!game.destroy && !recorded;
    setText(source, leavesOut ? W.leavesOut[0] : W[f.source ?? 'estimate']);
    if (leavesOut) {
      source.setAttribute('role', 'note'); // so that it can have a name of its own
      source.setAttribute('aria-label', W.leavesOut[1]);
    } else if (qualified) {
      source.removeAttribute('role');
      source.removeAttribute('aria-label');
    }
    qualified = leavesOut;
    setText(title, f.title);
    if (words.innerHTML !== f.text) words.innerHTML = f.text;
    const hard = f.view === 'hard';
    gauge.hidden = !hard || f.moving;
    middle.hidden = gauge.hidden;
    const under = gauge.hidden ? side : middle;
    if (viewHelp.parentElement !== under) under.append(viewHelp);
    pointer.hidden = f.share === null;
    pointer.style.left = `${Math.min(1.1, f.share ?? 0) * 90.9}%`;
    key.hidden = f.moving;
    stone.hidden = hard || f.moving || !game.level.materials.includes('masonry');
    if (keyFor !== f.view) {
      keyFor = f.view;
      // A swatch for each colour; near the limit it's striped.
      key.innerHTML = (hard ? W.hardKey : W.pullKey)
        .map(([k, words, ...colours]) => `<span data-key="${k}">${colours.map((c) => `<i style="background:${c}"></i>`).join('')}${words}</span> `)
        .join('');
    }
    // Read out when a piece is picked, not while the mouse passes over others.
    const hover = !detailed && view().hoveredPiece;
    const spoken = f.picked && hover ? view().forces(false)! : f;
    setText(said, (f.moving || (!detailed && f.picked)) ? `${spoken.title} ${spoken.text.replace(/<\/?b>/g, '')}` : '');
    if (!detailed && (f.picked || hover)) game.tour.seen = true;
  };

  let fbdSig = '';
  const update = () => {
    const v = view();
    const info = v.info();
    updateStrip();
    bar.hidden = !info.open || view().simple;
    if (select.value !== info.loadCase) select.value = info.loadCase;
    // An unstable design has no solution to show: only the load case and the warning (AC-M13-25).
    const unstable = info.stable === false;
    // The compare view's slider shows only on Vehicle at position; on the other cases the bar says so (AC-M13-18).
    sliderWrap.hidden = unstable || info.loadCase !== 'vehicle';
    setText(compareNote, game.compareOpen && info.loadCase === 'envelope' ? 'Whole crossing: each bridge at its own hardest moment' : '');
    compareNote.hidden = !game.compareOpen || info.loadCase !== 'envelope' || unstable;
    legend.hidden = unstable;
    stoneLegend.hidden = unstable || !game.level.materials.includes('masonry');
    modes.hidden = text.hidden = unstable;
    setText(modeNote, info.colourMode === 'capacity' ? 'Darker means closer to breaking.' : "Darkest is your hardest-working piece, even if it's safe.");
    if (Number(slider.value) !== info.vehiclePosition) slider.value = String(info.vehiclePosition);
    setText(sliderLabel, info.positionText);
    setText(message, info.message ?? '');
    message.hidden = !info.message || !game.compareOpen; // the strip says it itself
    setText(explainer, info.open && !unstable ? v.explainer() : '');
    for (const [mode, b] of modeButtons) b.setAttribute('aria-pressed', String(info.colourMode === mode));
    const max = v.maxUtilisation;
    const over = info.members.filter((m) => m.utilisation > 1).length;
    // The scale label stays exactly as AC-M13-16 words it; the overload note is its own element beside it (AC-M4-21).
    setText(scale, info.stable ? (info.colourMode === 'capacity' ? 'Darkest = 100% of the limit' : `Darkest = ${Math.round(Math.min(max, 1) * 100)}% of the limit`) : '');
    setText(overloaded, info.stable && over ? `${over} over the limit (drawn thick)` : '');
    overloaded.hidden = !info.stable || !over;
    scale.hidden = !info.stable;

    // FBD panel.
    if (info.fbd) {
      fbd.hidden = false;
      setText(fbdTitle, `Forces at joint ${info.fbd.joint}`);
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
              ? `${a.id} (${MATERIALS[m!.material].name}, ${mi ? WORDS[mi.state] : ''})`
              : a.kind === 'load'
                ? 'Weight here'
                : 'From the support';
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
          setText(row, `${name}: ${kN2(mag)} kN, ${how}  [Fx ${kN2(a.fx)}, Fy ${kN2(a.fy)}]`);
          if (a.kind !== 'load') return [row];
          // What the applied load is made of (AC-M5-26).
          const parts = info.fbd!.loadParts.map((p) =>
            el('div', { 'data-testid': 'fbd-load-part', class: `fbd-load-part ${p.kind}` }, `${p.kind === 'self-weight' ? "The bridge's own weight" : p.label}: ${Math.abs(Math.hypot(p.fx, p.fy)).toFixed(2)} kN`),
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
      setText(sumX, `ΣFx = ${kN2(info.fbd.sumFx)} kN`);
      setText(sumY, `ΣFy = ${kN2(info.fbd.sumFy)} kN`);
      balanced.hidden = kN2(info.fbd.sumFx) !== '0.00' || kN2(info.fbd.sumFy) !== '0.00';
    } else {
      fbd.hidden = true;
    }

    // Member tooltip: on hover with a mouse; on touch, for the member tapped with the Select tool (AC-M12-15).
    const b = game.builder;
    const touch = b.pointerType === 'touch';
    const tapped = touch && b.selection?.kind === 'member' ? b.selection.id : null;
    const hovered = info.open && info.stable && !v.simple ? (touch ? tapped : b.hoveredMember()) : null;
    const mi = hovered ? v.memberInfo(hovered) : null;
    const where = touch && hovered ? memberMidpoint(hovered) : b.pointer?.world;
    if (mi && where) {
      const at = camera.worldToScreen(where);
      inspected = game.tour.seen = true;
      setText(tooltip, `${hovered}: ${WORDS[mi.state]} ${Math.abs(mi.force).toFixed(1)} kN · can take ${mi.capacity.toFixed(1)} kN · ${Math.round(mi.utilisation * 100)}% used`);
      tooltip.style.transform = `translate(${Math.round(at.x + 14)}px, ${Math.round(at.y - 34)}px)`;
      tooltip.hidden = false;
    } else {
      tooltip.hidden = true;
    }

    prompt.hidden = inspected || !info.stable || game.compareOpen || b.tool === 'erase'; // with Erase on, a tap erases
    setText(prompt, `${b.pointerType === 'mouse' ? 'Hover over' : 'Tap'} a piece to see how hard it's working.`);

    // Soil anchor labels.
    const labels = info.reactions
      .filter((r) => r.capacity !== null)
      .map((r) => {
        const anchor = game.level.anchors.find((a) => a.id === r.id)!;
        const at = camera.worldToScreen(anchor);
        const label = el('div', { 'data-testid': `anchor-label-${r.id}`, class: 'anchor-label' });
        setText(label, `Soft ground: ${Math.hypot(r.fx, r.fy).toFixed(1)} kN of ${r.capacity!.toFixed(1)} kN (${Math.round(r.utilisation! * 100)}%)`);
        label.classList.toggle('over', r.utilisation! > 1);
        // Percentages in translate refer to the label's own width, so clamp without reading layout.
        const x = `${Math.round(at.x - 60)}px`;
        const w = camera.viewport.width;
        label.style.transform = `translate(${at.x >= 0 && at.x <= w ? `clamp(0px, ${x}, calc(${w}px - 100%))` : x}, ${Math.round(at.y + 20)}px)`;
        return label;
      });
    anchorLabels.replaceChildren(...labels);
  };

  update();
  return {
    update,
    dispose() {
      bar.remove();
      strip.remove();
      fbd.remove();
      tooltip.remove();
      anchorLabels.remove();
    },
  };
}
