# Play-test: remixes on the laptop, then everything owed on the iPad

Remixes are AC-S1-23. The iPad part also covers M20c (items 9 to 14), M20a (8 to 10), M20b (9 to 11) and M21 (4). Use the test file from the design-review chat, `bridge-game-test-3.html` (it replaces the earlier ones): the game on `main` at 2b4e692, plus a "Test menu" on the right edge with ready-made saves and two loading times. The menu isn't part of the game. It can't be pressed while the Remixes window is open: close that first.

## Remixes on the laptop (about ten minutes)
Double-click the file.
1. Test menu, "Stars, but no remixes yet". **Without reading on, find Remixes.** Can you say which bridge will open, where your changes go, and how to get back to the original Sandbox?
2. With the keyboard only: make a remix from Road, name it, add a piece, change the vehicle, test it, go back and open it again. Are the bridge and vehicle as you left them?
3. Test menu, "Long list, with a damaged and a newer one". Tell the two called Twin apart, rename one, start to delete it and cancel, then delete it. Reload: is the other still there?
4. In the same list, is it clear what's wrong with the damaged and the newer one? Open "Wooden try", a good one.
5. Press the browser's own Back button in the list, and while making a remix. Does it go where you expect?
6. Test menu, "Saving a remix fails", then try to make one. Is the message clear? Press "Saving remixes works again" afterwards.
7. VoiceOver on: listen to a row in the list, and to the choices for Wider gap (Best and Last aren't available there).

## Open it on the iPad
An iPad doesn't run a game from the Files app, so your computer serves it over your own Wi-Fi. Nothing goes on the internet.
1. On a Mac, make a new folder called `bridge-test`, and put the file in it, alone. Anyone on your Wi-Fi can open what's in that folder while this runs.
2. Open Terminal, type `cd ` with a space after it, drag the folder onto the window and press Enter. Then type `python3 -m http.server 8000` and press Enter. If your Mac offers to install developer tools, say yes and try again.
3. Find the Mac's address: System Settings, Wi-Fi, Details. It looks like 192.168.1.23.
4. On the iPad, on the same Wi-Fi, open Safari at `http://192.168.1.23:8000/bridge-game-test-3.html`, with your own numbers.
5. For the Home Screen: Share, then Add to Home Screen.
6. When you've finished, press Ctrl + C in Terminal.

## Results on the iPad (the user, 2026-12-24, test file 3)
By the numbers in the table below.
- **Fine:** 1, 3, 4, 5, 7, 9, 10 and 13.
- **2 (loading times):** within both targets: opening 110 ms (at most 200), level selection 261 ms (at most 1,000). One reading; AC-M20-16's list asks for three.
- **6 (double taps): left as it is (the user, 2026-12-24).** On the user's iPad a double tap on Test starts the test and ends it again, and it still did with a fix tried in test file 4. The user: "let's not forcefully ignore a button in this case. can we go back to the original?" So the fix and its test were taken out. An accidental double tap costs one more tap on Test. AC-M20-31 still says a double tap counts once: a note that this doesn't hold on every iPad waits for the user's agreement. Watch for it with the new players.
- **Two more points from the user:**
  - **The "Earned with help" notice** on the level selection had an outlined star with a line down it, not the half-filled one the cards use (and AC-M14-33 asks for). Fixed, with a check added to its test, in `docs/ideas/ipad-fixes.patch` (delete it when it's in).
  - **Undo and Redo are hard to find, and Fit view stands out too much.** Mock-ups in `docs/design/mockups/toolbar-undo-options.png`: (A) Undo and Redo with borders, one View button for Fit view and the grid sizes; (B) the same, but Fit view and its arrow without a border. **The user chose A (2026-12-24).** Built, with its criteria and tests revised, in the same patch. **Tried on the iPad with test file 5 (2026-12-24): "all work well".** Waiting for a yes to a pull request.
- **8 (VoiceOver):** no sound possible at the moment; to follow.
- **11 and 12 (Remixes):** wait for the fixes from the user's play-test (AC-S1-24 to 30).
- **From the Home Screen:** 1, 3 and 4 are fine too.

## Check on the iPad, in landscape
| # | Save to choose | Do | Look for |
|---|---|---|---|
| 1 | New player | Look at the opening | The title fits its boards. The buttons are easy to hit |
| 2 | Every star, all your own | Tap "Choose a level", then open the Test menu. Close the page fully and repeat, three times | Opening at most 200 ms, level selection at most 1,000 ms |
| 3 | the same | Look at all the cards (they fit on one screen, so nothing scrolls yet). Go into a level and back five times | Smooth. No level opens by accident. No flicker or missing picture |
| 4 | the same | Open any level | Every button is easy to hit and nothing is cut off. You can read the small text |
| 5 | the same | Open **View**, choose a grid size, open it again and tap the scene. Then View, **Fit view** | It closes, and no stray piece appears |
| 6 | the same | *Settled, no need to repeat: see the results above* | |
| 7 | the same | Stone arch: take all four hints, use the solution, and pass | Everything in the win panel shows without scrolling, and you can read it |
| 8 | 4 levels passed | VoiceOver on, swipe through the cards | The names make sense, and no locked level is named |
| 9 | any | Settings, Accessibility, Motion, Reduce Motion on | The opening and the level selection look the same |
| 10 | the three under "Safer saves" | Damaged bridge: open First crossing. The other two: look around | The notice reads well and is in nobody's way |
| 11 | "Stars, but no remixes yet" | Make a remix from Road by finger, with the on-screen keyboard. Edit, test, reopen. Rename it | You can reach the name box and the buttons while typing. Closing the keyboard places no piece |
| 12 | "Long list…" | Scroll by finger. Rename a Twin, cancel deleting it, then delete it. Then VoiceOver on a few rows | Nothing opens by accident. The other Twin is still there. The rows make sense |
| 13 | any | In a bridge that's too weak, open Force Analysis. Tap a piece, choose Erase, tap a piece, then Undo | The first tap only inspects. With Erase it goes, and Undo brings it back |

Do 1, 3 and 4 in Safari with its toolbar showing, and again from the Home Screen.

Choose "Put my own save back" when you finish, on each device.
