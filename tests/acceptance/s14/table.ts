// Revised 2026-12-29 (the user, after the play-test): Ravine (was "Sandbox"), and a sixth site, High rocks.
// S14's table of sites, from the criteria's Conventions (docs/acceptance/S14-more-sites.md). No imports, so the logic tests and
// the browser specs both use it, and it loads before src/sandbox/sites.ts exists.
export const SITE_ROWS = [
  { id: 'sandbox', testId: 'sandbox-site-sandbox', name: 'Ravine', source: null, width: 12, road: 6,
    line: '12 m wide. Supports 2 m down each side.' },
  { id: 'sandbox:river', testId: 'sandbox-site-river', name: 'River', source: 'river-crossing', width: 16, road: 8,
    line: '16 m wide. Buy piers to stand in the water.' },
  { id: 'sandbox:soft', testId: 'sandbox-site-soft', name: 'Soft ground', source: 'soft-ground', width: 8, road: 4,
    line: '8 m wide. Supports pull out if they carry too much.' },
  { id: 'sandbox:gorge', testId: 'sandbox-site-gorge', name: 'Deep gorge', source: 'steel-arch', width: 24, road: 12,
    line: '24 m wide. Supports 5 m down the walls.' },
  { id: 'sandbox:wide', testId: 'sandbox-site-wide', name: 'Wide river', source: 'stone-viaduct', width: 24, road: 12,
    line: '24 m wide. Buy piers for a long bridge.' },
  { id: 'sandbox:high', testId: 'sandbox-site-high', name: 'High rocks', source: null, width: 22, road: 11,
    line: '22 m wide. Rocks 9 m up on each side for cables.' },
] as const;

/** `road` above is the number of pieces Lay road places (probed 2026-12-28). */
export const NEW_SITES = SITE_ROWS.slice(1);
/** The two sites where you may build up to 6 m above the road (decision 3). */
export const TALL = ['sandbox:gorge', 'sandbox:wide'];
export const ALL_MATERIALS = ['road', 'wood', 'steel', 'cable', 'masonry'];
export type SiteRow = (typeof SITE_ROWS)[number];
