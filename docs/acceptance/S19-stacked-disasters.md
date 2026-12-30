# S19: stronger tries start fresh, and the cards say what came before

**Approved by the user · 2026-12-30** (including choices 1 to 5 below). Written the same day; checked by the Help redesign chat, and its changes are in. Backlog card B-097. The user approved the wording and the rule in the Help and Force Analysis redesign chat (section 5 of `docs/design/2026-12-help-and-forces-wording.md`, branch `claude/bold-archimedes-f3ne9j`), and asked for these criteria here on 2026-12-30.

**In:** when a stronger try starts fresh; the end card's line; two changes to Why did it break?
**Out:** Help in Create, Discover and Survive (next slice); the result lines and All the forces (campaign).

## Words

- **A press:** one disaster you start (the main button or a card's Try button). The run counts its presses **since the bridge was whole**. Reset, a fresh start (AC-S19-01), a press after a collapse, an Edit that changes the bridge, another bridge and a heavier vehicle (S16) start the count again.
- **Something broke:** a piece broke or a support came loose.
- **A disaster's name:** its strength and kind, such as "severe earthquake". An Extreme rock fall is "extreme meteor" and an Extreme snowstorm "extreme avalanche".

## Criteria

- **AC-S19-01** `[Logic]` **When a press starts fresh.** A press first puts the bridge back whole, with a waiting car, when **all** of these are true:
  - it isn't the first press;
  - every earlier press was the same disaster, and this one is stronger than every one of them;
  - nothing broke;
  - the disaster isn't snow.
  - Otherwise it adds to the bridge as it stands, as today.
  - This includes an earthquake pressed again while the ground is still shaking.
  - A fresh Extreme is the same, frame for frame, as pressing Extreme first: same ending, same tally. *Tried 2026-12-30 on a rough version, `main` `dca1f1f`:* 24 bridges, car and truck, all four disasters (monster and rocks at 5 spots). In all 296 cases where Severe held and Extreme started fresh, it matched Extreme alone. Under today's rule, 7 of the car's earthquake and monster cases differ.

- **AC-S19-02** `[Browser]` **What you see when it starts fresh.**
  - Only the car jumps back to the start. There are no new words.
  - The monster or the rocks hit the **same spot**, from the main button too, unless you moved it, with Aim or New spot. A surprise doesn't move it.
  - A car or truck the tornado took is back.
  - The earlier Disaster moment goes, as for any new disaster (AC-S18-02).

- **AC-S19-03** `[Browser]` **The end card's line** starts with the disasters.

  | Presses since the bridge was whole | Line |
  |---|---|
  | One | Severe monster. 14 of 35 pieces broke. No supports came loose. |
  | All alike, several | Severe earthquake, 3 in a row. … |
  | One before, a different name | Severe monster, after a severe snowstorm. … |
  | One before, "extreme" | Severe monster, after an extreme avalanche. … |
  | Two or more before, not all alike | Severe monster, after 3 other disasters. … |
  | It held | Severe monster, after a severe snowstorm · Road open. |

  - "Traffic was off." still ends the line when it applies.
  - Headings, buttons and faces don't change.

- **AC-S19-04** `[Browser]` + `[Logic]` **Why did it break?**
  - **When the first break came in an earlier press,** a line after the first sentence says which:

    | Case | Line |
    |---|---|
    | All presses alike | That was in the first of 3 severe earthquakes. |
    | It reads differently from the last | That was in the severe rock fall, before the severe earthquake. |
    | The same, but that name was pressed more than once | That was in a severe rock fall, before the severe earthquake. |
    | It reads like the last, but not all are alike | That was in an earlier severe earthquake. |

    "first" is "second", "third" and so on when the break came later.
  - **The figures line** no longer names a piece or a percentage. It's the disasters in order, then the tally:

    | Presses | Line starts |
    |---|---|
    | One | Severe earthquake. |
    | All alike | 3 severe earthquakes. |
    | Two | Severe rock fall, then severe earthquake. |
    | Three or more | Severe rock fall, then 2 more disasters. |

    followed by "14 of 35 pieces broke. 1 support came loose."
  - *Measured 2026-12-30 (DejaVu Sans, 1024 × 768 touch and 1280 × 720, longest lines):* the end card is 165 px high and Why did it break? 255 px. Both fit without scrolling.

- **AC-S19-05** `[Build]` **Size.** At most **2,200 bytes** over the merge base. *The rough version added 1,632.* `main` is 639,563 of 650,000 (after M31); M32 may add up to 3,500.

## Choices made here (the wording didn't cover them)

1. "3 other disasters" counts every earlier press, even of the same kind.
2. "That was in an earlier …", when two presses read the same.
3. "then 2 more disasters", so the figures line can't grow without end.
4. A tornado that takes a car breaks nothing, so a stronger tornado then starts fresh and the car is back.
5. "in a severe rock fall", not "the", when there was more than one (from the Help redesign chat).

## Approved criteria this revises (approved with these; applied from the S19 build)

| Criterion | Today | Becomes |
|---|---|---|
| AC-S4-03 | A shake during shaking keeps the damage. | As today, except that a stronger one with nothing broken starts fresh. |
| AC-S4-07 | Try Severe and Try Extreme shake again "from where you are". | Fresh when nothing broke (AC-S19-01). The card's line starts with the disasters. |
| AC-S4-08, AC-S3-06 | Why did it break? shows the "What happened" sentence. | It shows S19's figures line instead. The sentence stays everywhere else. |
| AC-S13-01, AC-S13-02 | The figures are that sentence, word for word. | S19's figures line, and the earlier-press line. |
| AC-S5-04 | A new spot after a hit on a standing bridge; Try keeps the bridge as it is. | A stronger press keeps the spot and starts fresh, if nothing broke. |
| AC-S17-10 | Try Severe and Try Extreme call the tornado "on the bridge as it stands". | Fresh when nothing broke. |
| AC-S10-11 | After Extreme the held line is "Extreme avalanche · Road open." | It names what came before: "Extreme avalanche, after a severe snowstorm · Road open." |
| AC-S5-11, AC-S10-11, AC-S17-10 and S9's card bullet | Why did it break? shows the sentence with "during the monster's visit" (snowstorm, rock fall, tornado). | It shows S19's figures line. The sentence itself (AC-S5-06, S9-05, S10-05, S17-04) is still built, but Destroy it no longer shows it. |

Checked and unchanged: snow stacking (AC-S10-03), the heavier vehicle (S16, already whole).

## For the tests

- Tried on a rough version, 2026-12-30, with S3 to S5, S10, S13, S14 and S16 to S18: the failures were the revisions above, plus two tests to update with no criterion change. S10-12's last check (the end card's line now says "avalanche" when it's read out), and S18's taken-car test (a stronger tornado now starts fresh).
- One unit test expects the old "shakes on harder" (`tests/unit/sandbox/destroy-room.test.ts`).
- S9's tests weren't run.
- "New spot" is the **Random** button. After a hit that broke nothing it only moves the spot while Aim is on, so the test uses Aim.
- "second", "third": tested with an earthquake pressed again while it shakes.
