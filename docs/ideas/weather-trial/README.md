# The earthquake trial (throwaway)

- `trial.patch` applies to commit `70a29df`: `git worktree add <folder> 70a29df`, then in it `git apply <path>/trial.patch`, `npm ci` and `npx vite build --mode single`. The trial is `dist-single/bridge-game.html`.
- It leaves main levels 9 and 10 out of the file, opens every other level, and saves only under its own `bridge-earthquake-trial:` names, so the player's own save isn't touched.
- `scripts/` holds the measuring scripts behind `docs/ideas/2026-12-weather-research.md`. They ran from the root of that worktree and have scratch paths in them. They print no solutions of main levels 9 or 10: keep it that way.
- Not game code: don't build from it. The design is in `docs/architecture/2026-12-weather.md`.
- `wind.ts`, `w1.ts`, `w2.ts` and `s1.ts` are the wind, snow and heat measurements (part 3). Wind isn't in the trial.
