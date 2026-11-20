# M9: Physics Explanations, Acceptance Criteria

**Status:** Draft, awaiting approval
**Goal:**
- Failure explanations from a diagnosis engine that works by rules.
- A "Why this works" explanation alongside Show Solution.
- A view comparing the player's design with the solution (§9).

## Diagnosis rules
Each rule has a failing design fixture. When the engine runs on that fixture, it must choose the rule named below.

| ID | Fixture | Expected rule |
|---|---|---|
| **AC-M9-01** `[Logic]` | `long-wood-strut`: a single long wood member in compression | `buckling` |
| **AC-M9-02** `[Logic]` | `shallow-truss`: a deck truss with very little depth, carrying a truck | `bottom-chord-tension` |
| **AC-M9-03** `[Logic]` | `square-unbraced` with a load on it | `mechanism` |
| **AC-M9-04** `[Logic]` | `soil-heavy`: a truck on a bridge that only has soil anchors with low capacity | `anchor-pullout` |
| **AC-M9-05** `[Logic]` | `cable-compression`: a cable placed where a strut is needed | `cable-slack-collapse` |
| **AC-M9-06** `[Logic]` | `long-deck-span`: a deck with no support underneath for a long distance | `deck-overload` |
| **AC-M9-07** `[Logic]` | `deck-gap`: a road deck with a gap in it | `vehicle-fell-gap` |

- **AC-M9-08** `[Logic]` (§9.1). When no specific rule matches, the `generic` fallback card is used. It describes the failure mode, using that member's own force, capacity and utilisation.
- **AC-M9-09** `[Logic]` (§9.1). When more than one rule matches, the one chosen follows a fixed priority order: mechanism, then vehicle-fell-gap, then anchor-pullout, then cable-slack-collapse, then buckling, then bottom-chord-tension, then deck-overload, then generic. The same failure always produces exactly the same explanation text.
- **AC-M9-10** `[Logic]` (§9.1). Every explanation card has four sections: **What happened**, **Why**, **How to think about fixing it** and **See it**. Each rule's **Why** section states its key relationship. For example, the buckling card includes "∝ 1/L²", and the bottom chord card ties chord force to the truss's depth.
- **AC-M9-11** `[Logic]` (§9.1). Every number on a card matches `SimResult.failure` and the static solver's results, once rounded the way the card shows it.
- **AC-M9-12** `[Logic]` (§9.3). Explanations need no network connection: there are no `fetch` or `XMLHttpRequest` calls during diagnosis.

## Explanation UI
- **AC-M9-13** `[Browser]` (§9.1). **Explain** is available from the failure banner, the result screen and the replay, and opens the card for the current failure.
- **AC-M9-14** `[Browser]` (§9.1). **See it** opens Force Analysis with:
  - the *Vehicle at position* load case, set to where the vehicle was when the failure happened;
  - the failed member selected;
  - the free body diagram open for the more heavily loaded end of that member. For an anchor failure it's the anchor joint, and for a mechanism it's the joints that are free to move.

## "Why this works"
- **AC-M9-15** `[Browser]` (§9.2). Alongside Show Solution, the "Why this works" panel shows the level's own written explanation, plus these generated facts:
  - the member carrying the most tension and the member carrying the most compression, each with its force;
  - the highest utilisation and the member where it occurs;
  - the reaction at each anchor.

  All of these values match the static solver's worst-case results for the reference design.
- **AC-M9-16** `[Browser]` (§9.2). The members named in those facts are highlighted on the see-through solution overlay.
- **AC-M9-17** `[Browser]` (§9.2). **Compare with my design** shows the player's last design that failed and the reference solution side by side under the same load case. Changing the load case or the vehicle slider updates both views together.

## Implementation tests expected
- **Unit:**
  - the matching check for each rule;
  - the priority order when several rules match;
  - generating the text for each card;
  - extracting the generated facts;
  - number formatting.
- **Integration:**
  - the simulation result plus the static analysis going into the diagnosis, then the card;
  - the solution plus the static solver going into "Why this works";
  - See it setting up Force Analysis in the right state.
- **E2E:**
  - **WF-07** (learn from failure), extended with Explain and See it;
  - **WF-08** (getting help), extended with "Why this works";
  - **WF-02** (analyse while building), extended with See it.

## Manual sign-off
- [ ] Each of the 7 cards is understandable without outside help, and its **Why** section is no longer than about 4 sentences.
- [ ] After reading a card, you know what to try next, but the card hasn't simply given you the answer.
- [ ] The comparison view makes the difference between your design and the solution clear.
