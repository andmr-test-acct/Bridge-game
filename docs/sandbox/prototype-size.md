# Sandbox disasters phase 1 size

Throwaway branch `codex/sb-prototype`. The measured code is `77f8b247e1ef4f2dbe05c206c7b2117364de5a5c`.

| Single-file build | Bytes |
|---|---:|
| Base `origin/main` at `3deb568f591061719df880788fd7c2034fba4f20` | 459,289 |
| Phase 1 prototype | 485,363 |
| **Increase** | **26,074** |

Both counts are from `npm run build:single` and `wc -c dist-single/bridge-game.html`.
They use the same local dependencies and count the raw HTML, with its inline JS and CSS.

## Split

| Piece | Approx. bytes added |
|---|---:|
| Engine and earthquake | 5,570 |
| Destroy it controls | 7,474 |
| End cards and replay | 1,739 |
| Held ending and paper confetti | 1,173 |
| Landing | 2,323 |
| Starter bridge | 1,165 |
| Campaign route, save and leave dialogues | 5,339 |
| Words and Force Analysis | 1,232 |
| **Attributed** | **26,015** |

The estimates subtract minified JS bytes by source using separate source-map builds.
Shared files are grouped by their main change. For Destroy it and endings, the split
uses the mapped function or line. The inline CSS grew by 2,714 bytes, divided by
minified selector size. The starter figure comes from a separate rebuild with empty
starter data. The remaining 59 bytes are unassigned bundler output and rounding
in the attribution. Use the measured total for the size raise.

## Coverage and checks

- Engine and earthquake reuse the current simulation, vehicle drawing and replay frames.
  The campaign row includes copy saving and recovery, and reuse of the current editor.
- Door and row pictures are drawn from bridge data. The prototype uses schematic door
  pictures. Allow roughly 0.5–1 KB for more detailed canvas illustrations if wanted.
- The main lane's Force Analysis colour-key redesign and stress stripes are outside this
  measurement. The disaster source label and estimate wording are included.
- Starter, traffic on, shake at frame 0. Strong held without a break. Severe cut the
  road with 14 breaks. Chromium also showed the Severe replay and saved a starter copy.
- Chromium verified the Level 2 unlock and the edited-copy prompt, return, focus and
  unchanged campaign progress. iPad opening time was not measured (0 build bytes).
- The one `npm test` run had 843 passes and two fake-DOM failures when mounting pictures.
  Both failed tests passed on a targeted rerun after the mount fix. Lint, typecheck and trace passed.
