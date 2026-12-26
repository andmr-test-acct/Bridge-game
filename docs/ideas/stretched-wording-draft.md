# "Stretched", not "pulled", in the rest of the game

**Approved by the user, 2026-12-26: all 19 lines. The criterion is now in [M23-toolbar.md](../acceptance/M23-toolbar.md) (AC-M23-93); this file keeps the notes for the build.** The user agreed to the change itself, with the toolbar slice. This lists every line, so they can approve the exact words. Force Analysis already says it (AC-M23-69).

**The rule:** a piece is *squeezed* or *stretched*. "Pull" stays for what a cable, a force or the ground does, and "pulled apart" stays, because it says what stretching does.

## The criterion
- **AC-M23-93** `[Logic]`. **A piece is squeezed or stretched.** The lines below read as in the last column. No other words, numbers, hints or prices change.

## The lines

| # | Where you read it | Today | New |
|---|---|---|---|
| 1 | After a fall | … was **pulled too hard** and snapped. | … was **stretched too far** and snapped. |
| 2 | Help me fix it, stone (title) | Stone is weak when it's **pulled** | Stone is weak when it's **stretched** |
| 3 | Help me fix it, a piece snapped | This piece was **pulled** harder than its material can take … how hard each piece is **pulled** depends on the shape of your bridge. | This piece was **stretched** harder than its material can take … how hard each piece is **stretched** depends on the shape of your bridge. |
| 4 | The same, The physics | … it broke because it was **pulled** harder than its material can take. | … it broke because it was **stretched** harder than its material can take. |
| 5 | Help me fix it, the road broke | … it was **pulled or pushed** harder than it can take. | … it was **stretched or squeezed** harder than it can take. |
| 6 | Help me fix it, the bottom broke (title) | A bridge is **pulled** hardest along the bottom | A bridge is **stretched** hardest along the bottom |
| 7 | The same, the text | … that's where its bottom edge is **pulled** hardest. A taller bridge is **pulled** much less … | … that's where its bottom edge is **stretched** hardest. A taller bridge is **stretched** much less … |
| 8 | The Stone card | Strong when it's squeezed, weak when it's **pulled**. | Strong when it's squeezed, weak when it's **stretched**. |
| 9 | River crossing, a hint's Why? | … squeezed along the top and **pulled** along the bottom. | … squeezed along the top and **stretched** along the bottom. |
| 10 | Heavy river, a hint's Why? | The same as 9 | The same as 9 |
| 11 | Railway truss, a hint's Why? | … the less they are squeezed and **pulled**. | … the less they are squeezed and **stretched**. |
| 12 | Railway truss, a hint's Why? | The bottom of a bridge is **pulled**. | The bottom of a bridge is **stretched**. |
| 13 | Railway truss, why it works | … the less they are squeezed and **pulled**. | … the less they are squeezed and **stretched**. |
| 14 | Railway truss, about the real bridge | … each piece is only squeezed or **pulled**. | … each piece is only squeezed or **stretched**. |
| 15 | Stone arch, a hint | Stone is strong when squeezed but weak when **pulled**. | Stone is strong when squeezed but weak when **stretched**. |
| 16 | Stone arch, a hint's Why? | A flat stone frame gets **pulled** instead, and snaps. | A flat stone frame gets **stretched** instead, and snaps. |
| 17 | Stone arch, why it works | Stone holds only a little when **pulled** … | Stone holds only a little when **stretched** … |
| 18 | Stone viaduct, a hint | … stone snaps when **pulled**. | … stone snaps when **stretched**. |
| 19 | Stone viaduct, why it works | Stone holds only a little when **pulled** … | Stone holds only a little when **stretched** … |

**What stays:** "pulled apart"; "stone can take a small pull"; cables that "can pull, but not push"; and ground supports that "pull out".

## For whoever builds it
- **Built with the toolbar,** after the size limit goes up. About 70 more bytes, estimated from the letters, not measured.
- Line 1 is `failureLine` in `src/scoring/banner.ts`. The sandbox's Destroy it will show the same sentence.
- Internal names (`stone-pulled`, `stonePulled`) stay.
- **Criteria to mark when it's built:** AC-M23-30, the wording in AC-M9 and AC-M13's cards, AC-M18-12, the M18 level texts, AC-M19's hints, and Help me fix it's titles.
- **Tests that hold these words:** `m09/cards`, `m18/stone-diagnosis`, `m18/railway-truss-level`, `m23/fixes-game`, `unit/scoring/banner`, `support/cards-m13.ts`, and the fixtures `m13/m9-cards`, `m18/diagnosis-baseline`, `m18/wording-b2`, `m19/hint-wording`, `m23/words` and `m23/fix-words`. They change in a patch, kept apart from the toolbar tests chat's work.
- M18c's new bridges (delayed) should use the same rule.
