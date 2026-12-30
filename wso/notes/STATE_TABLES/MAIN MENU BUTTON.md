<!--version:20261230_3-->
<!--codename:perfectbutton-->
<!--changelog:moved TYPEAHEAD to its own specification-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/MAIN%20MENU%20BUTTON.md-->
<!--relevant:STATE TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/-->
<!--relevant:MAIN MENU BUTTON.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/MAIN%20MENU%20BUTTON.md-->
<!--relevant:STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md-->
<!--relevant:TYPEAHEAD.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/TYPEAHEAD.md-->


# STATE TABLE
## MAIN MENU BUTTON
This document is a simple, canonical state to state table for 
the MAIN MENU BUTTON on SIPxGT7. 
It touches Main Menu Bar, Button and List as well as the entire menu system.

| Key   | Description             |
| :---- | :---------------------- |
| >     | sequence of events      |
| AH    | autohide button         |
| CLICK | CLICK = ENTER = TAP     |
| ds    | default state of button |
| exec  | execute                 |
| focus | focus on button         |
| HZ    | hot zone                |
| HK    | hot key                 |
| item  | list item               |
| list  | list open               |
| pass  | pass focus              |
| show  | show button             |

## SIMPLE STATE TABLE
| State      | Input        | Resulting State     |
| ---------- | ------------ | ------------------- |
| ds         | F5           | show > AH           |
| ds         | CLICK HZ     | focus               |
| ds         | HK           | focus               |
| focus      | ESCAPE       | show > AH           |
| focus      | CLICK button | list                |
| focus      | ARROWDOWN    | list                |
| focus/show | TYPEAHEAD    | see TYPEAHEAD SPEC* |
| show       | TAB          | focus               |
| show       | CLICK button | list                |
| show       | focus in     | AH stop             |
| show       | focus out    | AH start            |
| show       | hover        | AH stop > show      |
| show       | AH           | timeout > hide      |
| show/list  | CLICK NOT HZ | hide                |
| show/list  | TAB          | pass                |
| list       | ESCAPE       | focus > shut list   |
| list       | CLICK button | focus > shut list   |
| list       | CLICK item   | exec > show > AH    |
| list       | TYPEAHEAD    | exec > show > AH    |
| list       | ARROWDOWN    | next item           |
| list       | ARROWUP      | prev item           |
| list       | HOME         | first item          |
| list       | END          | last item           |
| list       | PAGE UP      | list PAGE UP        |
| list       | PAGE DOWN    | list PAGE DOWN      |

## FOOTNOTES
### RELEVANT

MAIN MENU BUTTON.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/MAIN%20MENU%20BUTTON.md

TYPEAHEAD.md* https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/TYPEAHEAD.md

STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md

STATE TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/
