// The chrome's look as data (M14e1; docs/acceptance/M14-visual-polish.md, "Conventions (M14e)"): colours, borders, the lip, the
// game's own line icons. The stylesheet reads the colours from CSS custom properties that `applyChrome` sets from CHROME.

export const CHROME = {
  ink: '#1e1b2e',
  muted: '#5b5870',
  panel: '#ffffff',
  grape: '#5a2d82',
  onGrape: '#ffffff',
  tint: '#f1e9f8',
  dim: { colour: '#1e1b2e', alpha: 0.35 },
  lip: { colour: '#1e1b2e', alpha: 0.18, px: 3, pressedPx: 1, pressMovePx: 2 },
  border: 2,
  ring: 2,
  radius: { panel: 14, button: 10, compact: 6 },
  disabledOpacity: 0.4,
  star: '#f5a623',
  starOutline: 1.5,
  warning: { fill: '#fdecea', text: '#b71c1c' },
  banner: { fill: '#fdecea', text: '#8a1c1c' },
  toast: { fill: '#1e1b2e', text: '#ffffff' },
} as const;

export type IconName =
  | 'menu' | 'close' | 'play' | 'pause' | 'stop' | 'step-back' | 'step-forward' | 'mark-prev' | 'mark-next' | 'warning'
  | 'replay' | 'eraser' | 'arrow-left' | 'arrow-right' | 'chevron-down' | 'chevron-right' | 'chevron-left' | 'lock' | 'star-half' | 'undo' | 'redo' | 'fit' | 'pencil' | 'cursor' | 'help' | 'bulb' | 'forces' | 'gauge' | 'road' | 'mirror';

/** Each icon's path data on a 24-unit grid; strokes only. */
export const ICONS: Record<IconName, string> = {
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'M6 6l12 12M18 6L6 18',
  play: 'M7 4l13 8-13 8z',
  pause: 'M8 5v14M16 5v14',
  stop: 'M6 6h12v12H6z',
  'step-back': 'M17 5L7 12l10 7z',
  'step-forward': 'M7 5l10 7-10 7z',
  'mark-prev': 'M6 5v14M19 5L9 12l10 7z',
  'mark-next': 'M18 5v14M5 5l10 7-10 7z',
  warning: 'M12 4L2.5 20h19zM12 10v4M12 17.5v.01',
  replay: 'M12 6L4 12l8 6zM21 6l-8 6 8 6z',
  'arrow-left': 'M20 12H4M10 6l-6 6 6 6',
  'arrow-right': 'M4 12h16M14 6l6 6-6 6',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-right': 'M9 6l6 6-6 6',
  'chevron-left': 'M15 6l-6 6 6 6',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-4',
  redo: 'M15 14l5-5-5-5M20 9H9a5 5 0 0 0 0 10h4',
  fit: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  pencil: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4',
  cursor: 'M5 3l14 8-6 2-3 6z',
  help: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M9 9.5a3 3 0 1 1 4 2.8c-.7.3-1 .8-1 1.7M12 17v.01',
  bulb: 'M9 17c0-3-3-4-3-8a6 6 0 0 1 12 0c0 4-3 5-3 8zM10 21h4',
  forces: 'M2 19h20L17 9H7zM7 9l5 10 5-10M12 2v5M10 5l2 2 2-2',
  gauge: 'M4 18a9 9 0 1 1 16 0zM12 14l4-5',
  road: 'M8 4L4 20M16 4l4 16M12 4v3M12 11v3M12 18v2',
  mirror: 'M12 3v18M9 7v10H3zM15 7v10h6z',
  eraser: 'M8 21l-5-6L14 3l7 7-9 11zM8 9l7 7M12 21h9',
  'star-half': 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1-4.4-4.3 6.1-.9zM12 3v14',
};

/** The icon on each control, by data-testid. A toggle whose icon follows its state lists its closed or default one. */
export const CONTROL_ICONS: Record<string, IconName> = {
  'levels-button': 'chevron-left',
  undo: 'undo',
  redo: 'redo',
  'fit-view': 'fit',
  'tool-erase': 'eraser',
  'tool-build': 'pencil',
  'tool-select': 'cursor',
  'help-button': 'help',
  'hint-button': 'bulb',
  'analysis-toggle': 'forces',
  'test-speed': 'gauge',
  'lay-road': 'road',
  'mirror-toggle': 'mirror',
  'cancel-placement': 'close',
  'compare-close': 'close',
  'fix-close': 'close',
  'forces-close': 'close',
  'replay-close': 'close',
  'test-start': 'play',
  'sim-play': 'play',
  'replay-play': 'play',
  'replay-step-forward': 'step-forward',
  'replay-step-back': 'step-back',
  'sim-pause': 'pause',
  'replay-pause': 'pause',
  'replay-prev-mark': 'mark-prev',
  'replay-next-mark': 'mark-next',
  'replay-jump-failure': 'warning',
  'result-replay': 'replay',
  'result-next': 'arrow-right',
  'level-select-back': 'arrow-left',
  'discover-back': 'arrow-left',
  'hint-more': 'chevron-down',
  'left-rail-toggle': 'chevron-left',
  'level-select-key': 'star-half',
};

export const ICON_PX = { toolbar: 14, other: 16 } as const;
export const ICON_GAP_PX = 4;

/** The icon goes after the words on these (a "next" or "more" control). */
const AFTER = new Set(['test-speed', 'replay-step-forward', 'replay-next-mark', 'result-next', 'hint-more']);

const SVG_NS = 'http://www.w3.org/2000/svg';

export function icon(name: IconName, px: number): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  const attrs: Record<string, string> = {
    'data-icon': name, 'aria-hidden': 'true', width: String(px), height: String(px), viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  };
  for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, v);
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', ICONS[name]);
  path.setAttribute('vector-effect', 'non-scaling-stroke');
  svg.append(path);
  return svg;
}

/** Give a control its icon from CONTROL_ICONS (before the words, or after for the AFTER set); its text stays as it is. */
export function iconise<T extends HTMLElement>(b: T, px: number = ICON_PX.other, name?: IconName): T {
  const id = b.getAttribute('data-testid') ?? '';
  const svg = icon(name ?? CONTROL_ICONS[id], px);
  if (AFTER.has(id)) b.append(svg);
  else b.prepend(svg);
  return b;
}

/** Swap a control's icon for another, leaving the words alone (nothing happens when it already shows that one). */
export function setIcon(b: HTMLElement, name: IconName, px: number = ICON_PX.other): void {
  const cur = b.querySelector('svg[data-icon]');
  if (cur?.getAttribute('data-icon') === name) return;
  const next = icon(name, px);
  if (cur) cur.replaceWith(next);
  else b.prepend(next);
}

/** Write a control's words, keeping its icon; only when they changed (a refresh loop mustn't rewrite text). */
export function setLabel(b: HTMLElement, text: string): void {
  const t = Array.from(b.childNodes).find((n): n is Text => n.nodeType === 3);
  if (t) {
    if (t.data !== text) t.data = text;
  } else if (text) b.prepend(document.createTextNode(text));
}

/** Set the custom properties the stylesheet uses, on the UI root. */
export function applyChrome(root: HTMLElement): void {
  const rgba = (hex: string, a: number) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')}, ${a})`;
  const lip = (px: number) => `0 ${px}px 0 0 ${rgba(CHROME.lip.colour, CHROME.lip.alpha)}`;
  const vars: Record<string, string> = {
    ink: CHROME.ink, muted: CHROME.muted, panel: CHROME.panel, grape: CHROME.grape, tint: CHROME.tint,
    'grape-hover': '#4a2370', dim: rgba(CHROME.dim.colour, CHROME.dim.alpha), lip: lip(CHROME.lip.px), 'lip-down': lip(CHROME.lip.pressedPx),
    'press': `${CHROME.lip.pressMovePx}px`, bw: `${CHROME.border}px`, ring: `inset 0 0 0 ${CHROME.ring}px ${CHROME.grape}`,
    'r-panel': `${CHROME.radius.panel}px`, 'r-button': `${CHROME.radius.button}px`, 'r-compact': `${CHROME.radius.compact}px`,
    off: String(CHROME.disabledOpacity), 'warn-fill': CHROME.warning.fill, 'warn-text': CHROME.warning.text,
    'banner-fill': CHROME.banner.fill, 'banner-text': CHROME.banner.text,
  };
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(`--${k}`, v);
}

/** The star's outline, and its left half (the semi-solid fill): a half-star shape, so nothing is clipped (AC-M14-36). */
const STAR = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1-4.4-4.3 6.1-.9z';
const STAR_LEFT = 'M12 3L9.2 8.6 3.1 9.5l4.4 4.3-1 6.1L12 17z';

/** A drawn star, `px` square: ink outline (1.5 px), `#f5a623` fill when earned, its left half only when earned with help. */
export function starSvg(state: 'solid' | 'assisted' | 'empty', px: number): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  for (const [k, v] of Object.entries({ width: String(px), height: String(px), viewBox: '2 2.2 20 20', fill: 'none', 'aria-hidden': 'true' })) svg.setAttribute(k, v);
  const part = (name: 'fill' | 'outline', d: string, attrs: Record<string, string>) => {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('data-part', name);
    for (const [k, v] of Object.entries(attrs)) path.setAttribute(k, v);
    svg.append(path);
  };
  if (state !== 'empty') part('fill', state === 'assisted' ? STAR_LEFT : STAR, { fill: CHROME.star, stroke: 'none' });
  part('outline', STAR, { fill: 'none', stroke: CHROME.ink, 'stroke-width': String(CHROME.starOutline), 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' });
  return svg;
}
