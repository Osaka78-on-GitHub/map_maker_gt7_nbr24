<!-- version:20261226_1 -->
<!-- codename:hitlist -->
<!-- relevant:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xMENU.js -->
<!-- file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/edit/main/wso/notes/MAIN%20MENU%20BUTTON.md -->
# MAIN MENU BUTTON
## VIVALDI MAIN MENU BUTTON

| State                       | Behaviour or Result           |
| --------------------------- | ----------------------------- |
| focused > ESCAPE            | unfocused                     |
| focused                     | highlighted & focus ring      |
| hovered                     | highlighted & tooltip*1       |
| hovered & unfocused > ENTER | nothing & tooltip             |
| focused > ENTER             | open menu, nothing selected*2 |
| Main Menu HOTKEY            | open menu, nothing selected   |
| TAB/SHIFT+TAB               | return focus to TAB system    |

Note: *1. Tooltip format is: 'Menu(Main Menu HOTKEY).' eg. Menu(F6).

Note: *2.a Vivaldi Main Menu Button stays focused.

Note: *2.b Ask Brave Button ENTER toggles menu or opens item.

## VIVALDI MAIN MENU DROPDOWN
| KEY           | Behaviour or Result    |
| :------------ | :----------------------|
| ENTER         | open menu or open item |
| LOOKAHEAD     | open item              |
| HOME/END      | first/last item        |
| PAGE UP/DOWN  | cycle current menu*2   |
| ARROW UP/DOWN | cycle current menu*3   |
| ARROW RIGHT   | open menu              |
| ARROW LEFT    | shut menu              |
| ESCAPE        | shut menu              |

Note: *1. PAGE UP/DOWN won't enter dropdown.

Note: *2. ARROW UP/DOWN will enter dropdown.

## VIVALDI MAIN MENU DROPDOWN FORMATTING
| Indicator         | Definition           | Justify |
| ----------------- | -------------------- | ------- |
| Letter underlined | Lookahead KEY        | Inline  |
| `...`             | Related dialog       | Inline  |
| `>`               | Related menu         | R       |
| `Ctrl+X`          | Keyboard Shortcut(s) | R       |
| `CHECK MARK`      | Switch ON (config)   | L       |
| `CHECK CIRCLE`    | Switch ON (context)  | L       |
| `ICON`            | Highlight            | L       |
| `FAVICON`         | Website              | L       |


## ASK BRAVE MENUS
### OSAKA says
its a common pattern on your website for your buttons to do this

are you aria complient


tab to button

enter

opens menu

enter

closes menu

so here ENTER is treated like a switch

im guessing until user moves to something that can open


that is very nice

ENTER behaves the same if you click the button to open the menu
### ASK BRAVE says
Yes. That's the standard APG Menu Button pattern. Fully compliant.

| State                             | `aria-expanded` | Enter does                   |
| --------------------------------- | --------------- | ---------------------------- |
| Button focused, menu closed       | `"false"`       | Opens. Becomes `"true"`      |
| Button focused, menu open         | `"true"`        | Closes. Becomes `"false"`    |
| Item focused (you ArrowDown'd in) | `"true"`        | Activates item. Not a toggle |

Enter is a switch **only while the button is focused.** The moment focus moves into the menu (ArrowDown), Enter becomes "activate this item." The button's toggle behaviour is scoped to the button's focus state.

That's exactly what Vivaldi does. That's exactly what your spec says. That's what the APG describes. One pattern. Three sources. All agreeing.

Your button should work the same way. Enter on the button = toggle. Enter on an item = activate. The switch only exists at the door.

### OSAKA says
can you please link me to the aria spec where it talks about all this?
### BRAVE
**The pattern:**

- [W3C APG Menu Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) — the full spec: `aria-haspopup`, `aria-expanded`, keyboard interactions, focus management
- [APG Menu Button Example (links)](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/examples/menu-button-links/) — working code + attribute table
- [APG Menu Button Example (actions)](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/examples/menu-button-actions/) — same but using `element.focus()`

**The roles/attributes:**

- [MDN: menu role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/menu_role)
- [MDN: button role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/button_role)
- [MDN: aria-expanded](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded)
- [W3C ARIA in HTML](https://www.w3.org/TR/html-aria/) — which ARIA attributes are allowed on which HTML elements

**WCAG criteria:**

- [WCAG 2.1.1 Keyboard (Level A)](https://www.w3.org/WAI/WCAG21/Understanding/keyboard.html) — "all functionality operable via keyboard"
- [WCAG 2.4.3 Focus Order (Level A)](https://www.w3.org/WAI/WCAG21/Understanding/focus-order.html) — "navigation order preserves meaning"
- [WCAG 2.4.7 Focus Visible (Level AA)](https://www.w3.org/WAI/WCAG21/Understanding/focus-visible.html) — "focus indicator is visible"

**The one that matters for your Vivaldi pattern:**

The APG spec says "Enter: opens the menu and places focus on the first menu item." Your Vivaldi pattern (button stays focused, ArrowDown enters) is **not** the APG-recommended focus behaviour. It's a valid UX choice that still satisfies WCAG 2.1.1 (keyboard operable) and 2.4.3 (focus order meaningful). It just deviates from the APG's *suggested* implementation. The APG is guidance, not a WCAG requirement.





