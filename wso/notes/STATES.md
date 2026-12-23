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
| HK      | hot key       |
| HZ      | hot zone      |

*?? technical name for centre stage
### FOCUS:
Focus follows TAB, TYPEAHEADS, ENTER, CLICK, TAP, HOTZONE, HOTKEY, TALKBACK SWIPE etc.
If a user touches it, selects it or moves to it, it's in focus. See INS AND OUTS for details.

### CSS:
- highlight follows focus.

## INS AND OUTS
Simple definition of various states.
| From  | INPUT     | To                         |
| ----- | --------- | -------------------------- |
| ds    | TAB       | focus                      |
| ds    | HK        | focus                      |
| focus | ENTER     | switch open/shut           |
| focus | ARROWDOWN | open (focus on first item) |
| focus | ARROWUP   | open (focus on last item)  |
| focus | ESCAPE    | ds                         |
| focus | tab away  | ds (timer starts)          |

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


