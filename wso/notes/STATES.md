<!--version:20261223_1-->
<!--codename:ds-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md-->
<!--relevant:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/MAIN%20MENU%20BUTTON.md-->
# STATES.md

The purpose of this document is to SYNC the SYNC LIST across the entirity of SIPxGT7.

## SYNC LIST
- TAB Stops, aka Sequential Focus Navigation
- Talkback
- ARIA
- Typeahead
- Hotkeys
- Keyboard not Mouse
- Touch
- Mouse and Keyboard
- Standard Mobile Browser
- Standard Desktop Browser

Sync List sorted by priority, top down.

**As Jesus says, the first will be last and the last will be first in the Kingdom of Heaven. And as Nick Cave says, nobody will be old in God's hotel.*
### Relevant:
- MAIN MENU BUTTON https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/MAIN%20MENU%20BUTTON.md

### Footnotes below

## DEFAULT STATES
### Defintion of DEFAULT STATE:
'Default State' aka 'ds' should match resting state. As in, ON is IN FOCUS. Light is switched on, light is drawing power. Every Dad loves switching lights OFF, that is OFF is back to default state.

| KEYWORD | MEANING       |
| ------- | ------------- |
| ds      | default state |
| CAPS    | user input    |
| focus   | in focus      |
| show    | centre stage* |
| hide    | hidden        |
| open    | open/execute  |
| shut    | close/exit    |
| pass    | see below     |
| HK      | hot key       |
| HZ      | hot zone      |

*?? technical name for centre stage


### PASS
Pass is open/shut, show/hide etc to minimal logical way. 

Examples of "pass":
- ENTER on a button > open the next thing's default state.
- Generally, pass focus to the next whole thing.
- You "pass" the ball to your teammate, with the expectation your teammate will make a good decision about what to do with the ball. You don't pass the ball to your teammate and try to make his decisions for him. There is such a thing in sport as a good pass.

### TAB STOPS
At all costs maintain the standard OS and Browser TAB STOP systems. Use the TAB STOPS as an ANCHOR. ALWAYS retain at least one ANCHOR for the sake of SIPxGT7's own default state. Being ANCHORED is KEY to a great PASS (See below). DO NOT ABUSE or NEGLECT the TAB STOP system in any way. 
### FOCUS:
Focus follows TAB, TYPEAHEADS, ENTER, CLICK, TAP, HOTZONE, HOTKEY, SWIPE etc.
If a user touches it, selects it or moves to it, it's in focus. See INS AND OUTS for details.

### CSS:
- highlight follows focus.

## INS AND OUTS
Simple definition of various states.
| From  | INPUT     | To                         |
| ----- | --------- | -------------------------- |
| ds    | TAB       | focus                      |
| ds    | HK        | focus                      |
| focus | ESCAPE    | shut > pass focus          |
| focus | ENTER     | open/shut > pass focus*    |
| focus | ARROWDOWN | open > focus first item    |
| focus | ARROWUP   | open > focus last item     |
| focus | tab away  | ds (timer starts)          |

*TBD

# FOOTNOTES
## SPEC
- HTML STANDARD https://html.spec.whatwg.org/multipage/interaction.html
- SEQUENTIAL FOCUS NAVIGATION https://html.spec.whatwg.org/multipage/interaction.html#sequential-focus-navigation-and-the-sequence-navigation-heap
- APG KEYBOARD INTERFACE https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/
- WCAG 2.4.3 FOCUS ORDER https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html
- WCAG 2.4.7 FOCUS VISIBLE https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html
- WCAG 2.1.1 KEYBOARD https://www.w3.org/WAI/WCAG21/Understanding/keyboard.html
- APG MENU BUTTON https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
- APG DISCLOSURE https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
- TALKBACK GESTURES https://support.google.com/accessibility/android/answer/6151827
- TALKBACK SHORTCUTS https://dequeuniversity.com/screenreaders/talkback-shortcuts


