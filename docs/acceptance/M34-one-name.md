# M34: one name for each section and for saved bridges (B-102)

**Approved by the user · 2026-12-31 (wording, the button's new name, and changes to older tests). One slice, one PR.**

The game says Sandbox, Free build and Destroy it where the opening screen says Create and Survive. This changes words only.

**Terms:** **Build**, **Discover**, **Create** and **Survive** are the sections. Your saved bridges are **My bridges**. Making an editable duplicate is **Save a copy**. "Export" is kept for a future file or sharing feature.

**Not changed:** saved data, storage keys, IDs, test IDs, code and file names, names players have already given, "Level select" and "Levels".

## Criteria
- **AC-M34-01** `[Browser]`. **Discover.** The bridge screen's button reads **"Save a copy to Create"** (was "Export to Sandbox"). Its dialog says **"It's added to My bridges and opens in Create."** The button is on one line and nothing overlaps at 1024 × 768, 1280 × 720 and 1366 × 768 in the tests' font.
- **AC-M34-02** `[Browser]`. **Saving your own bridge in Create.** The dialog says **"Your copy will be available in Create and Survive. You can keep editing your current bridge."** After saving: **"Copy saved. You can now test it in Survive."** The name filled in is **"My bridge copy 1"** (was "Free build copy 1").
- **AC-M34-03** `[Browser]`. **Create's screen.**
  - The list's heading is **"My bridges"**.
  - A ready-made row says **"Try this bridge in Survive or save a copy to make it your own."** Its button reads **"Try in Survive"** (was "Open a copy") and does what it did.
  - Under Remix a level: **"A level you’ve cleared. Your Build progress stays the same."** ("Earn a star first. Help counts too." still follows when it applies.)
  - Carry on reads **"Carry on testing"** where it read "Carry on destroying".
- **AC-M34-04** `[Browser]`. **Survive.**
  - The screen is named **"Survive"** for a screen reader, and Edit's button reads **"Back to Survive"**.
  - The empty shelf says **"Bridges you save appear here."**
  - Saving a copy says **"It's added to My bridges. Changes to it then save by themselves."**, then **"Saved to My bridges. Changes now save by themselves."**
- **AC-M34-05** `[Browser]`. **After a test in Create,** the result's button back to the list reads **"Create"** (was "Sandbox").
- **AC-M34-06** `[Logic]` + `[Browser]`. **Messages.** "Saved bridges can't be used here." (was "Sandbox saves…"); "You have 100 saved bridges, the most there can be. Delete one in My bridges, then save this copy."; "Saved bridge storage exceeds the 500,000 character limit."
- **AC-M34-07** `[Browser]`. **No old names.** On the screens above, no visible text or accessible name says "Sandbox", "Destroy it", "Free build", "Your bridges" or "campaign". Names you gave your bridges are left alone.
- **AC-M34-08** `[Logic]`. **Size.** The single-file build is at most 200 bytes more than `main`'s 648,107, and within the 650,000 limit.
- **AC-M34-09** `[Manual]`. You check the words in your play session.

## Older criteria this revises
*Revised 2026-12-31 (M34; the user agreed):* wherever an earlier criterion quotes an old wording above, read the new one. This includes S2, S4, S6, S7a, S12, S13, S15, M13, M24, M26 and M27, and M27's note that the screen inside Survive keeps the name "Destroy it". Their other requirements stand.
