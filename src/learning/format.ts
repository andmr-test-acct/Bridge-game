// Number and word formats for the explanation cards (M9, Conventions). DOM-free.

/** kN to one decimal place, without a sign: "41.3". */
export const kn = (n: number): string => Math.abs(n).toFixed(1);

/** A whole percentage of a fraction: 0.913 → 91. */
export const pct = (u: number): number => Math.round(u * 100);

/** Metres (or seconds) to at most 2 decimal places, trailing zeros dropped: 2.67, 4, 0.25. */
export const num = (n: number): string => String(Number(n.toFixed(2)) + 0);

/** "J1", "J1 and J2", "J1, J2 and J3". */
export const listAnd = (ids: readonly string[]): string => (ids.length < 2 ? ids.join('') : `${ids.slice(0, -1).join(', ')} and ${ids[ids.length - 1]}`);

export const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** A ratio over the road as a whole percentage, clamped to 0 to 100. */
export const pctAcross = (ratio: number): number => pct(Math.min(1, Math.max(0, ratio)));
