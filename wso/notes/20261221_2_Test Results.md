# HITLIST
- note:show and hide are too generic for funcnames now
- note:may as well do titles on things to get the free fall back
- note:bar is the wrong word for main menu button
- note:csssoapfix <- aka fix css for tooltips



---

**HIT LIST — MENU UI TEST 20261221**

**A. "Works on F5, dead after first" (one bug, four symptoms)**

1. M key — works on fresh load, dead after first use
2. Typeahead S — works on fresh load, dead after first use
3. Main menu tooltip on hover — works on fresh load, dead after first use
4. Click button to open — works on fresh load, menu vanishes on press after first

**B. Main menu keyboard nav dead (desktop)**

5. ArrowDown — no response
6. ArrowDown again — no response
7. ArrowUp from first (ctx) — hits first instead of last
8. ArrowUp from last — wraps to first (not desirable)
8.1. ArrowDown from last (main) — no response
9. Escape (main) — no response

**C. Main menu click/rapid interactions broken**

10. Click item (main) — no response (mobile, desktop, talkback)
11. Rapid double-click button — vanish (desktop), vanish (mobile)
12. Rapid triple-click button — closes button, zooms map (desktop)
13. 10 rapid opens/closes (main) — stuck state (mobile, desktop, talkback)

**D. Context while main open**

14. Context while main open — both fail (mobile, desktop)

**E. Auto-hide**

15. Hover on main menu — timer doesn't pause, menu disappears

**F. Typeahead M (critical)**

16. M not underlined as typeahead key
17. M doesn't jump from SIPxXXD to Menu button
18. M typeahead not working at all

**G. TalkBack main menu**

19. Click button (main) — fail
20. Outside click (main) — fail
21. TalkBack "OSM" reads "Ausm" (context menu, minor)

**H. Context menu mobile**

22. Click button — highlights but can't see focus state

**I. 1px gap**

23. Context menu bottom-right — 1px gap to viewport edge (mobile)

---

**OPEN QUESTIONS**

24. Typeahead: is it watching specific keys or reading the label? (Answer: it reads `textContent` of the `<li>`. Change the label, the typeahead key changes automatically. No per-label config needed.)

25. Descriptions (`info` tier) — still not implemented (Phase 2)

26. FOCUS MODE — WSO/DEVMODE indicator top-right on every page showing what's focused

---

**FUTURE TESTS (not yet testable)**

27. No tooltip in LUT — no broken aria-describedby
28. ARIA full spec pass on each named aspect
29. Menu open + 60Hz datachannel — no stutter
30. Long label (30+ chars) — breaks 21ch?

---

**WHAT ELSE TO TEST (your 54/57/58/59)**

31. Focus ring on `<ul>` (blue) — does it appear on open, disappear on close?
32. Hover on button — does it change colour? (You have `button:hover`)
33. Hover on item while another item is focused — both visible?
34. Tab out of button (menu closed) — goes to next element on page?
35. Tab into button from previous element — focus ring appears?
36. Focus on item, then click outside — item un-highlights?
37. Focus on item, press M — what happens?
38. Two overlays open + menu open — all three coexist?
39. Menu open, scroll page (if scrollable) — menu stays fixed?
40. Print (Ctrl+P) with menu open — does it break the print layout?

---

**40 items. 6 root patterns (A–F) + 1 critical (G) + 1 minor (H) + 1 cosmetic (I).**

The "F5 yes, after no" pattern (A) is almost certainly the `mnMenu.inert` or `activeMenu` state not resetting on close. Fix that one thing and items 1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13 likely all clear.

That's the list. Go analyze through it whenever you're ready.

