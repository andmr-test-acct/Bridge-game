# Bridge Builder

A 2D bridge-building puzzle game that runs in your browser. Build a bridge from wood, steel, cable or stone, then watch the traffic try to cross it. The forces are real structural physics, and when a bridge fails, the game explains why.

**[Play the game](https://andmr-test-acct.github.io/Bridge-game/)**

[![The opening screen: the Bridge Builder title above a truck crossing a wooden truss bridge, with signs for Build, Discover, Create and Survive](docs/images/opening.jpg)](https://andmr-test-acct.github.io/Bridge-game/)

## What's in it
The opening screen has four signs. Discover, Create and Survive open once you've passed the first levels.

- **Build:** First bridges, levels that teach you to build one idea at a time, where cheaper bridges earn more stars. Then Bridges of the world, based on real bridges, which open once you've earned enough stars.
- **Discover:** famous bridges, already built. See how one works, change it, and find out if you can do better. It starts with the Sydney Harbour Bridge.
- **Create:** free building, with unlimited spending. You can also remix a level you've passed.
- **Survive:** set an earthquake, a monster, a rock fall, a meteor, a snowstorm or a tornado on a bridge, and see whether it stands.

It works with a mouse or by touch. Your stars and bridges are saved in your browser. The game is still being built, so expect changes.

**Moving the view:** drag with the right mouse button and zoom with the wheel. On a touch screen, drag or pinch with two fingers. For everything else, press **Help** in a level.

## Running it yourself
You need Node.js 22 or newer.

| Command | What it does |
|---|---|
| `npm install` | Install what the game needs |
| `npm run dev` | Start the game locally, at the address it prints |
| `npm run build:single` | Build the whole game as one file, `dist-single/bridge-game.html`, which works offline |
| `npm test` | Run the unit and integration tests |

## How it's made
It's written in TypeScript, and built test-first.
- [The vision](docs/VISION.md)
- [The requirements](docs/REQUIREMENTS.md)
- [What's done](docs/acceptance/README.md), milestone by milestone
- [How it's tested](docs/TESTING.md)

## Copyright
© 2026. All rights reserved. This is a personal project: you're welcome to look, but please ask before reusing anything.
