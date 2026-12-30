# S16: try a heavier vehicle

**Approved by the user, 2026-12-29** (every recommendation). Backlog card B-089. Built after [S15](S15-ready-bridges.md) is on `main`.

When your bridge holds in Destroy it, the card offers the next heavier vehicle as well as a stronger disaster.

**In:** one new button on the two held cards.
**Out:** the damaged, cut and fell cards; a vehicle picker outside Edit; new vehicles; strengths.

## Decisions (the user, 2026-12-29)

1. **The order.** Car, truck, heavy truck, monster truck, truck convoy, train (the picker's order). After the train there's no button.
2. **What one tap does.** Switches the vehicle and calls the same disaster, at the same strength and spot, at once, as "Try Severe" does.
3. **Traffic off.** The button turns Traffic on, so the heavier vehicle is on the bridge.
4. **Which cards.** Only "Your bridge held!" and "It held at Extreme!". Today's main button stays the highlighted one.
5. **Size:** at most **1,000 bytes** over the merge base (580,000 overall).
6. **Your own saved bridge** keeps the heavier vehicle, as it does with Edit's picker. *Added 2026-12-29 (the user's choice).*

## Criteria

- **AC-S16-01** `[Browser]` **The button.** On the held and held-extreme cards, after today's main button, is "Try a truck", "Try a heavy truck", "Try a monster truck", "Try a truck convoy" or "Try a train": the next after the vehicle that just crossed. With the train there's none. Every other card button keeps its words, order and action. It shows on the ready-made bridges and your own.
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, the button's place and the order also hold on the held cards whose heading names a vehicle the tornado took ([AC-S17-10](S17-tornado.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, one other button's words change: when the tornado took a vehicle and the bridge held, "Watch the closest call" reads "Watch it fly" ([AC-S17-10](S17-tornado.md)).
- **AC-S16-02** `[Browser]` **One tap.** It calls the same kind of disaster at the same strength and spot, with the heavier vehicle and Traffic on, on the bridge put back whole. It ignores presses for the card's first 0.5 s.
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: "the same kind of disaster" includes a snowstorm.
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, "the same kind of disaster" includes a tornado.
- **AC-S16-03** `[Browser]` + `[Logic]` **The vehicle stays.** Reset, Shake it!, Edit's picker and Save a copy then use it. It isn't a change to the bridge: on its own it never asks the leave question. Opening another bridge uses that bridge's vehicle. Your own saved bridge is saved with the heavier vehicle. *Revised 2026-12-29 (the user's choice).* Nothing is written to `bridge-game.progress`.
- **AC-S16-04** `[Browser]` **It fits.** At 1024 × 768 and 1180 × 820 (touch), 1280 × 720, 1280 × 800 and 1366 × 768 with the tests' wide font, with the longest labels: the card is wholly on screen, every button is at least 44 px tall, and no label is cut off.
- **AC-S16-05** `[Build]` **Size.** At most 1,000 bytes over the merge base with `main` (`compare-size.sh`), and within the overall limit.
- **AC-S16-06** `[Manual]` **Your play-test.** Is the button easy to find and understand? Is it fun to work up to the train?

## Changes to approved criteria

- **AC-S4-07** (`S4-destroy-it.md`): the held and held-extreme rows gain this button. Applies from the S16 build.
