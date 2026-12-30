/** Small, distinct silhouettes for Discover's bridge cards. */
export function newPicture(id: string): string {
  const brooklyn = id === 'brooklyn';
  const towers = brooklyn
    ? '<path d="M28 82V16H42V82M102 82V16H116V82" fill="#c6aa87" stroke="#1e1b2e" stroke-width="2"/>'
    : '<path d="M67 82V10H77V82M18 82V60M126 82V60" fill="#c5c9c9" stroke="#1e1b2e" stroke-width="3"/>';
  const cables = brooklyn
    ? 'M0 60L35 16Q72 88 109 16L144 60M35 23L8 60M35 30L58 60M109 23L136 60M109 30L86 60M48 37V60M60 47V60M72 52V60M84 47V60M96 37V60'
    : 'M72 12L20 60M72 22L37 60M72 32L54 60M72 12L124 60M72 22L107 60M72 32L90 60';
  return `<svg class="discover-picture" viewBox="-10 0 164 92" aria-hidden="true"><path d="M-10 78H154V92H-10Z" fill="#7fcfe6"/>${towers}<path d="${cables}" stroke="#3b4a66" stroke-width="1.8" fill="none"/><path d="M-10 60H154" stroke="#1e1b2e" stroke-width="4"/></svg>`;
}
