# KEYNAV SIPxGT7
## NOTES
### Conditional Logic
While working on the logic for keynav, 
I really started to notice Ask Brave loves adding s##t.
I kept telling him to stop it 
and told him to use what is already in the code for logical pivots.
He gave me this beautiful table.
I wrote at the top what to do with it.

The reason why its 1 is it went straight to the top of the HITLIST
and soon after KEYNAV was pretty much done.

### This Beautiful Table

1. utilise this idea for keynav logic

| Signal         | Already in your HTML     |
| -------------- | ------------------------ |
| What's focused | `document.activeElement` |
| Container      | `[role="menu"]`          |
| Items          | `[role="menuitem"]`      |
| Open/closed    | `.inert`                 |
| Focusable      | `tabindex="0"`           |

### Resulting Code
```js
// version:20261229_24
// codename:modprep
// changelog:seems good. if you find a bug let me know at Github Issues. look at the version number 24, that was how many shots it took to get the ball in the menu ArrowDown hole. thats like a quadruple bogey or something. so dont expect too much from me
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xKEYNAV.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/
// ref:CANONxMENU.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/NAMES/CANONxMENU.md
// ref:STATE_TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES
// issues:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/issues
// footnotes below
// ===== xKEYNAV =====
let x, items, cur, next, pass;
const LUT_keynav = {
  menu: {
    "Escape":    () => { pass(); },
    "Enter":     () => { x.click(); },
    "ArrowDown": () => {
      x.click();
      const el = document.getElementById(x.getAttribute('aria-controls'));
      el.hidden = false;
      el.focus();
    },
  },
  menuitem: {
    "Escape":    () => { pass(); },
    "Enter":     () => { cur === -1 ? pass() : x.click(); },
    "ArrowDown": () => { cur === -1 ? items[0].focus() : next(1); },
    "ArrowUp":   () => { cur === -1 ? items[items.length - 1].focus() : next(-1); },
    //"ArrowRight": "", //wip
    //"ArrowLeft" : "", //wip
    "Home":      () => items[0].focus(),
    "End":       () => items[items.length - 1].focus(),
  },
};
function keynav(e, { hotkeys, pass: p }) {
  x = document.activeElement;
  pass = p;
  // hotkey
  if (!e.ctrlKey && !e.metaKey && !e.altKey) {
    const hk = hotkeys[e.key];
    if (hk) { hk(); return; }
  }
  const container = x.closest('[role="menu"]');
  const state = container && !container.inert ? 'menuitem'
    : (x.getAttribute('aria-haspopup') === 'menu' ? 'menu' : null);
  if (!state) return;
  // typeahead
  if (container && container.contains(x)
    && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const items = [...container.querySelectorAll('[role="menuitem"]')];
    const match = items.find(el => el.textContent.toLowerCase().startsWith(e.key.toLowerCase()));
    if (match) { e.preventDefault(); match.click(); return; }
  }
  // keynav
  items = container ? [...container.querySelectorAll('[role="menuitem"]')] : [];
  cur   = items.indexOf(x);
  next  = (d) => items[(cur + d + items.length) % items.length].focus();
  const action = state && LUT_keynav[state]?.[e.key];
  if (!action) return;
  e.preventDefault();
  action();
}
// ===== EXPORT =====
export { keynav };
/* FOOTNOTES
## SHORTHAND
CANON  other code must conform
??     im not sure
//xxx  code block edges
//wip  work in progress
//www  what im working on right now
//!!!  warning
*/
```
