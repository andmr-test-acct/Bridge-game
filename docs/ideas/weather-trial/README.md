# The earthquake trial (throwaway)

- `trial.patch` applies to commit `70a29df`: `git worktree add <folder> 70a29df`, then in it `git apply <path>/trial.patch`, `npm ci` and `npx vite build --mode single`. The trial is `dist-single/bridge-game.html`.
- It leaves main levels 9 and 10 out of the file, opens every other level, and saves only under its own `bridge-earthquake-trial:` names, so the player's own save isn't touched.
- `scripts/` holds the measuring scripts behind `docs/ideas/2026-12-weather-research.md`. They ran from the root of that worktree and have scratch paths in them. They print no solutions of main levels 9 or 10: keep it that way.
- Not game code: don't build from it. The design is in `docs/architecture/2026-12-weather.md`.
- `wind.ts`, `w1.ts`, `w2.ts` and `s1.ts` are the wind, snow and heat measurements (part 3). Wind isn't in the trial.
- `trial-2.patch` is the second trial (the design round), also against `70a29df` and complete in itself: don't apply `trial.patch` first. It adds Extreme, the bridge's movement, the shaking cards, and Force Analysis with shaking. See `docs/design/weather-design-round.md`.
- `trial-3.patch` is the third trial, complete in itself in the same way: the instant replay replaces the automatic slow motion, and loose anchors look loose.
- `trial-4.patch` is the fourth trial, complete in itself: the replay starts sooner and runs slower.
- `trial-5.patch` is the "Destroy it" trial (`docs/ideas/2026-12-disaster-menu.md`), complete in itself. It saves under `bridge-destroy-trial:`. `scripts/wk.ts` and `wv.cjs` checked it.
- `trial-6.patch` is its second version, complete in itself; checked with `scripts/wv2.cjs`.
- `trial-7.patch` adds fire and the monster, complete in itself; checked with `scripts/wk2.ts` and `wv3.cjs`.
- `main` has moved since (#120, wagons; #121, the failure line's wording), so the patches apply only to `70a29df`.
