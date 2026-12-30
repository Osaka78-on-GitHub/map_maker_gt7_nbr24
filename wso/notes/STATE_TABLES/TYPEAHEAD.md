<!--version:20261230_1-->
<!--codename:perfectkeynav-->
<!--changelog:first draft of this doc outlining typeahead for SIPxGT7-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/TYPEAHEAD.md-->
<!--relevant:STATE TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/-->
<!--relevant:STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md-->
<!--relevant:MAIN MENU BUTTON.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/MAIN%20MENU%20BUTTON.md-->

# TYPEAHEAD
This document is a simple summary of what TYPEAHEAD is supposed to do on SIPxGT7.

Typeahead is a common system in pretty much all OS menus that lets the user know
they can jump to a list item and execute that list item with one keystroke.

The whole point of typeahead is: 

If list item is visible to the user, then typeahead can execute that list item.

Example of CSS indicating Typeahead availability.
```css
[role="menuitem"]::first-letter {
  text-decoration: underline;
}
```
## Key
| Key   | Description           |
| ----- | --------------------- |
| >     | sequence of events    |
| ds    | default state of list |
| exec  | execute list item     |
| focus | focus on list         |
| item  | list item             |
| list  | list open             |
| show  | show list             |

## Menu List
| State      | Input     | Resulting State       |
| ---------- | --------- | --------------------- |
| focus/show | TYPEAHEAD | item > exec > list ds |

## RELEVANT
STATE TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/

STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md

MAIN MENU BUTTON.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/MAIN%20MENU%20BUTTON.md

## SPECIFICATION
WAI-ARIA APG Menu Pattern https://www.w3.org/WAI/ARIA/apg/patterns/menu/ ⁠

WAI-ARIA APG Menubar Pattern https://www.w3.org/WAI/ARIA/apg/patterns/menubar/ ⁠

MDN ARIA menu role (keyboard interactions) https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/menu_role


