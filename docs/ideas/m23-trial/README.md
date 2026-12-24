# M23: the tests chat's throwaway versions

These show one way to build M23, and the tests were proven against them. They aren't finished code. Apply them in order, from the repository's root: `git apply docs/ideas/m23-trial/slice1.patch`, then `slice2.patch`. They change `src/` only and fit `main` at 68d2c25. The patches for earlier tests are in `tests/m23-updates/`.

| Patch | Size added | What it lacks |
|---|---|---|
| `slice1.patch` | 8,981 bytes | Unit tests. The card's pictures are rough. A ring for a pier place that the level doesn't have breaks the page (only the old rivers in earlier tests lack one). The storage notice doesn't make the discovery wait |
| `slice2.patch` | 10,735 more, over the limit of 7,500: the demo and its card 3,354, Help 3,925, the hint offer 1,187, and 2,269 shared (one thing at a time, what each part keeps in the game, styles) | Unit tests. The lines in "What you've learned" aren't approved words. The hint offer covers the top of level 4's build area on a laptop. The demo shows no finger on Undo and Redo, only the button's outline |
