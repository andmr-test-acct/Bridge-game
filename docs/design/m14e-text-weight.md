# M14e1 text weight: three options to pick by eye

Asked 2026-12-09 after the M14e1 play-test: the text feels thin. Pictures are in `docs/design/mockups/m14e-text-weight-*.jpg` (laptop and iPad landscape, 2x, three options stacked or side by side, labelled). Built from `origin/claude/bridge-m14e1-build` (5b2ecab); the options are injected with `addStyleTag`-style CSS, no source edits.

## The options
- **Today:** 14 px system-ui, body 400, buttons 12 to 13 px, some 600, titles 700.
- **Option 1:** `#ui` body 500; buttons, selects, labels and toolbar 600; titles (`.level-title`, `.level-number`, `result-title`, `card-title`, `.screen-card h1/h2`) 800. Existing 600s stay.
- **Option 1+2:** option 1 plus `ui-rounded` first in the font stack.

## Fonts the pictures used
- Container has no SF fonts. **system-ui stand-in: Inter** (static Medium, SemiBold, ExtraBold present, so 500/600/800 all render distinctly). This is close to how SF looks on a Mac.
- **ui-rounded stand-in: Nunito** (500 to 800, embedded for the mock-up only). It is rounder and a little different in width to SF Rounded, so **option 2 is not shown faithfully**. Judge it on your Mac or iPad (snippet below).
- Fit numbers were run twice: with Inter as system-ui, and with the browser tests' pinned font, DejaVu Sans (only Book and Bold, so 500 shows as regular and 600 and 800 as bold). `ui-rounded` does nothing in DejaVu, so option 1+2 is only run with Inter/Nunito.

## Try it on your Mac or iPad
Paste in the browser console on the game page (Option 1+2; drop the first line for Option 1):
```js
document.head.insertAdjacentHTML('beforeend',`<style>#ui,#ui button,#ui select,#ui input{font-family:ui-rounded,system-ui,-apple-system,sans-serif}#ui{font-weight:500}#ui button,#ui select,#ui input,#ui label,#ui .toolbar,#ui .toolbar *{font-weight:600}#ui .level-title,#ui .level-number,#ui [data-testid=result-title],#ui [data-testid=result-title]>*,#ui [data-testid=card-title],#ui .screen-card h1,#ui .screen-card h2{font-weight:800}</style>`)
```
(As a bookmarklet: `javascript:` plus the line above. On iPad, Safari's "Web Inspector" needs a Mac; use the bookmarklet.)

## Fit check (vs today; 19 walked states per viewport)
"Held panels" are those AC-M14-30/34/35 pin to 0.5 px. Every number is a width or height change in CSS px.

| Font / option | Overflow or wrap | Toolbar rows (laptop, 1024 mouse, iPad) | Held panels that change |
|---|---|---|---|
| Inter, option 1 | none | 3, 4, 2: unchanged; no row passes the toolbar edge | sim bar +5.9 w (laptop, 1024, iPad); menu card +2.3 w. Buttons grow 0.5 to 2.4 w (Force Analysis +2.4, Mirror +1.2); no heights change |
| Inter, option 1+2 (Nunito) | none | laptop **3 to 4 rows**; 1024 and iPad unchanged | sim bar -32.5 w; menu card -7.7 w; top bar +2 h and replay bar -36 h on laptop; stand-in widths are not SF's, so treat as indicative |
| DejaVu, option 1 | iPad: "Cancel" in the clear dialog overflows by 1 px | laptop 3, 1024 mouse 4 unchanged; **iPad 2 to 3 rows** in 13 of 19 states | sim bar **+24.4 w**; hint button **+11.0 w**; result panel (failure) **+33 h** laptop, **+49 h** iPad (text wraps one more line). Other buttons +3 to +12 w, heights unchanged |

Where the sim bar grows: Pause +5.9, Play +4, Slow-mo +8.7, Reset +5.7 (DejaVu); about +1 each in Inter. The hint button is the one the 0.5 px hold in AC-M14-35 pins.

So: with real fonts, option 1 never overflows or adds a toolbar row, but widens the sim bar by about 6 px and the menu card by 2 px. In the pinned test font, option 1 would break three held boxes, add an iPad toolbar row and wrap the failure panel.

## Recommendation
**Option 1 on its own, then try 1+2 on the Mac/iPad.** It is a clear change in the pictures (titles, buttons and body all look firmer) at no size cost in real fonts. Two guards:
1. **Re-baseline, don't squeeze.** The held boxes grow in DejaVu, so the criteria's baseline boxes (sim bar width, hint button, failure result panel, iPad toolbar rows) must be re-measured as a deliberate revision, or the weights set only where the held boxes are safe (leave the sim bar and hint button at today's weight, apply 500 body and 800 titles). Cheapest: give the sim bar buttons and hint button a fixed `min-width`, and let the failure banner have one more line of height.
2. **Choose a rounded font by eye on Apple, with a fallback check.** `ui-rounded` only exists on Apple; elsewhere it falls through, so every other device shows option 1. Nothing to guard there, but the 0.5 px tests run in DejaVu and cannot see SF Rounded.
Option 1 alone avoids the toolbar-rows risk that appeared with the wider stand-in.

## Open questions
1. Pick option 1 or option 1+2 after trying the snippet on your Mac/iPad (recommend: 1, then 1+2 only if you like the rounded look).
2. Allow M14e1's panel-size baselines (sim bar, hint button, failure result panel, iPad toolbar rows) to be revised for the new weights (recommend: yes, as a marked revision), or must every box stay within 0.5 px (recommend: no, then keep the weights off the sim bar and hint button).
3. Should the weight change apply to the whole UI or only buttons, labels and titles (recommend: whole UI at 500; it is what makes body text feel less thin).
