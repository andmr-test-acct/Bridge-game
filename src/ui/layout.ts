// Shared overlay layout: panels that stack in the top-left corner (toolbar, then
// the Force Analysis bar) live in one column so they can never overlap.

export function topLeftColumn(root: HTMLElement): HTMLElement {
  let col = root.querySelector<HTMLElement>(':scope > .top-left');
  if (!col) {
    col = document.createElement('div');
    col.className = 'top-left';
    root.prepend(col);
  }
  return col;
}
