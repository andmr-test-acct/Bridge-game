// Write an element's text only when it changed. Replacing a text node on every refresh collapses any selection inside
// it, which broke copying text out of panels (AC-M13-21, decision 18).
export function setText(el: Element, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}
