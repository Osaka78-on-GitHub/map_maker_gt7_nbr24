<!--version:20261226_1-->
<!--codename:perfecttooltip-->
<!--changelog:drafted document-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/edit/main/wso/notes/STATE_TABLES/TOOLTIP.md-->
<!--relevant:MAIN MENU BUTTON.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/MAIN%20MENU%20BUTTON.md-->
<!--relevant:STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md-->
# STATE TABLE
## MAIN MENU BUTTON
This document is a simple, canonical state to state table for 
any TOOLTIP on SIPxGT7. 
It touches Tooltips, Main Menu Bar/Button/List, Context Menu, Info and more.

| Key    | Description                 |
| ------ | --------------------------- |
| >      | sequence of events          |
| cursor | mouse cursor position       |
| delay  | hover/focus stop timer      |
| ds     | default state               |
| FOCUS  | static focus on TT item     |
| GO     | hover/focus move after stop |
| HOVER  | static hover on TT item     |
| PF     | preformatted TT position    |
| show   | static at cursor stop       |
| TT     | tooltip                     |

| State | Input | Resulting State               |
| ----- | ----- | ----------------------------- |
| ds    | HOVER | delay > static show at cursor |
| ds    | FOCUS | delay > static show at PF     |
| show  | GO    | ds                            |

## CSS
- FOCUS TT should have a 1 ch gap between item and TT
- FOCUS TT should be centered to the item

## FOOTNOTES
### RELEVANT
MAIN MENU BUTTON.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/MAIN%20MENU%20BUTTON.md

STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md


