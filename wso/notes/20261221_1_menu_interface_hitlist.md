# HITLIST MENU UI TESTING
## files
|             |                      |                 |
| ----------- | -------------------- | --------------- |
| styles.css  | version:20261220_9   | codename:keynav |
| index.html  | version:20261221_1   | codename:xsync  |
| xBASEMAP.js | version:20261221_1.3 | codename:xsync  |
| xMENUS.js   | version:20261221_1.3 | codename:xsync  |

NOTE I need a FOCUS MODE so i can see what is in focus
NOTE and what is highlighted at the same time
NOTE with WSO or DEVMODE in TOP RIGHT on EVERY PAGE
1. M key — bar shows, button focused
  - MAINMENU
  - mobile   na
  - desktop  fail F5 yes. no after first
  - talkback na
3. M key again — button still focused, nothing breaks
  - test for M key always wakes and focuses mainmenu
  - MAINMENU
  - mobile   na
  - desktop  fail F5 yes. no after first
  - talkback na
4. Click button — menu opens, nothing pre-highlighted
  - MAINMENU
  - mobile   fail F5 yes. after no, menu vanish on press
  - desktop  fail F5 yes. after no, menu vanish on press
  - talkback fail
  - CONTEXTMENU
  - mobile   it highlights but cant see focus
  - desktop  pass
  - talkback fail
5. ArrowDown — first item highlighted 
  - MAINMENU
  - mobile   na
  - desktop  fail
  - talkback na
  - CONTEXTMENU
  - mobile   na
  - desktop  pass
  - talkback na
6. ArrowDown again — second item, first un-highlighted
  - MAINMENU
  - mobile   na
  - desktop  fail
  - talkback na
  - CONTEXTMENU
  - mobile   na
  - desktop  pass
  - talkback na
7. ArrowUp from first — wraps to last
  - MAINMENU
  - mobile   na
  - desktop  fail
  - talkback na
  - CONTEXTMENU
  - mobile   na
  - desktop  fail, hits first
  - talkback na
8. ArrowUp from last — wraps to first <- not desirable

8.1. DownArrow from last — wraps to first
  - MAINMENU
  - mobile   na
  - desktop  fail
  - talkback na
  - CONTEXTMENU
  - mobile   na
  - desktop  pass
  - talkback na
9. Home — jumps to first <- good idea lets do it

10. End — jumps to last  <- good idea lets do it

11. Enter on focused item — activates + closes
  - MAINMENU
  - mobile   na
  - desktop  need a test thing (hook up toggleOSM)
  - talkback na
  - CONTEXTMENU
  - mobile   na
  - desktop  pass
  - talkback na
12. Space on focused item — activates + closes <- no way

13. Click item — activates + closes
  - MAINMENU
  - mobile   fail
  - desktop  fail
  - talkback fail
  - CONTEXTMENU
  - mobile   pass
  - desktop  pass
  - talkback pass (talkback 'OSM' says 'Ausm')
14. Escape — closes, focus returns to button
  - MAINMENU
  - mobile   na
  - desktop  fail
  - talkback na
  - CONTEXTMENU
  - mobile   na
  - desktop  pass Esacape close
  - talkback na
15. Outside click — closes
  - MAINMENU
  - mobile   pass
  - desktop  pass
  - talkback fail
  - CONTEXTMENU
  - mobile   pass
  - desktop  pass
  - talkback fail, but i think that is good (it seems like talk back wants to hold the text there and readit at all costs, the context menu will try to select even if you click outside and read or enter. you pretty much have to toggle talkback off to get out of the open context menu
16. Auto-hide timer — mainmenu disappears after 34s
  - MAINMENU
  - mobile   pass
  - desktop  pass
  - talkback pass
16. Auto-hide timer — mainmenu stays forever on hover
  - MAINMENU
  - desktop fail
  
17.0 - NOTICE CRITICAL M for MAINMENU
17.0 - TYPEAHEAD M for MAINMENU not working (critical)
17.0 - TYPEAHEAD M should be underlined (critical)
17.0 - TYPEAHEAD M should jump from XXD to Menu (critical)
17.0 - MAINMENU BUTTON is not a standard bar or some other main menu you've seen before. MAINMENU BUTTON  is a special custom menu, i am building from scratch. It is absolutely critical that this button is rock solid for my plans, and meets aria spec and passes talkback simultaneously. It is not some pipedream thing. between this and the context menu the entire site opens up. there is not going to be some other standard bar menu or someshit that fixes things later. THIS IS ABSOULUTELY CRITICAL TO GET ROCK SOLID AND ABSOULUTELY PERFECT. At the moment this button is holding the entire project up. 


17. Typeahead O — jumps to OpenStreetMap
  - mobile   na
  - desktop  pass
  - talkback na
18. Typeahead A — jumps to Altitude
  - mobile   na
  - desktop  pass
  - talkback na
19. Typeahead S — jumps to SIPxXXD
  - mobile   na
  - desktop  fail F5 yes, after no
  - talkback na
Q Is typeahead watching particular keys, or is it knowing the label and watching the key of the label, ie do i have to think about typeahead for every label alteration to infinity, or does a program solve that??

21. Rapid double-click button — no duplicate, no vanish
  - MAINMENU
  - mobile   fail vasish
  - desktop  fail vanish
  - talkback fail cant even click it once
  - CONTEXTMENU
  - mobile   pass opens the thing
  - desktop  pass opens broswer contextmenu, desirable
  - talkback pass opens the thing
22. Rapid triple-click button — same
  - MAINMENU
  - mobile   same shit as desktop below
  - desktop  fail clicks button off, doesnt open the dropdown and zooms the map. what it should do is not close and toggle the dropdown open and closed
  - talkback opens random shit that has absolutely nothing to do with the button and you end up in a ditch of ###
  - CONTEXTMENU
  - mobile   pass opens thing and zooms map
  - desktop  pass opens and closes browser context
  - talkback pass im guessing its fine


23. Context while main open — main closes, ctx opens
  - mobile   fail
  - desktop  fail
  - talkback na no long press i know of

24. Main while ctx open — ctx closes, main opens
  - mobile   pass
  - desktop  pass
  - talkback na no long press i know of

25. Ctx — right-click center — appears at cursor
  - mobile   pass
  - desktop  pass
  - talkback na no long press i know of

26. Ctx — right-click bottom-right — fits viewport
  - mobile   pass but looks like 1 px gap
  - desktop  pass
  - talkback na no long press i know of
27. Context menu — right-click top-left corner — fits viewport
  - mobile   pass
  - desktop  pass
  - talkback na no long press i know of

28. Ctx — hover item — tooltip right of menu
  - mobile   na
  - desktop  pass
  - talkback na
29. Context menu — near right edge — tooltip flips left
  - mobile   na
  - desktop  pass
  - talkback na

30. Ctx — near bottom edge — tooltip flips above
  - mobile   na
  - desktop  pass
  - talkback na

31. Main — hover item — tooltip right of menu
  - mobile   na
  - desktop  fail F5 yes. no after first
  - talkback na

33. Basemap drag contextmenu dies
  - mobile   pass you can fernangle it to drag and live
  - desktop  pass
  - talkback pass
33.1. Basemap drag Overlay survives in position
  - mobile   pass
  - desktop  pass
  - talkback pass
34. Resize vp, menu open — visible, tip repositions
not testable, cant physically hover and resize simultan
34. Resize vp, contextmenu open — maintains position
  - mobile   na
  - desktop  pass
  - talkback na

36. 10 rapid opens/closes — no lag, no stuck state
  - MAINMENU
  - mobile   fail
  - desktop  fail
  - talkback fail
  - CONTEXTMENU
  - mobile   pass
  - desktop  pass
  - talkback na




40. TalkBack — swipe to item — hears label + tooltip
  - mobile  na
  - desktop  na
  - talkback pass
41. TalkBack — double-tap item — activates
  - mobile   na
  - desktop  na
  - talkback pass

# FUTURE TESTS
45. No tooltip in LUT — no broken aria-describedby

46. ARIA whatever that entails each named aspect

37. Menu open + 60Hz datachannel — no stutter


38. Long label (30+ chars) — breaks 21ch?




53. and left the desciptions hanging

54. what else



57. hover

58. focus

59. what else??
60. 

