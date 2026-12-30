// M32's words (docs/acceptance/M32-result-lines.md).
export const LINE = {
  otherPieces: 'Other pieces would probably have broken later.',
  somePieces: 'Some pieces would probably have broken later.',
  anotherSupport: 'Another support would probably have given way later.',
  onlyPiece: 'That was probably the only weak spot.',
  onlySupport: 'The support was probably the only weak spot.',
} as const;
export const SEE = 'See which in Force Analysis';
export const hardestPiece = (pct: number) => `Hardest-working piece: ${pct}% of its limit`;
export const hardestSupport = (pct: number) => `Hardest-working support: ${pct}% of what it can hold`;
