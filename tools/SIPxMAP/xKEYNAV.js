// version:20261229_13
// codename:modprep
// changelog:hesitantly testing arrowkey down logic on menu LUT_keynav, note change of state table for main menu button, now arrowup on main menu button is not accounted for at all, down arrow on focused main menu button should open the drop down and focus the entire list. then menuitem logic can take over  on next keypress
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xKEYNAV.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/
// ref:CANONxMENU.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/NAMES/CANONxMENU.md
// ref:STATE_TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES
// footnotes below
// ===== xKEYNAV =====
let x, items, cur, next, pass;
const LUT_keynav = {
  menu: {
    "Escape":    () => { pass(); },
    "Enter":     () => { x.click(); },
    "ArrowDown": () => {
      const el = document.getElementById(x.ariaControls);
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
  if (!container) return;
  const state = container && !container.inert ? 'menuitem' : (!container ? 'menu' : null);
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
