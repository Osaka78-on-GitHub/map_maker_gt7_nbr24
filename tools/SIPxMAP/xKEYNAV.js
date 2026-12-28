// version:20261229_1
// codename:modprep
// changelog:created file xKEYNAV.js which is formerly KEYNAV section 1:1 from xMENU.js
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xKEYNAV.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/
// ref:CANONxMENU.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/NAMES/CANONxMENU.md
// ref:STATE_TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES
// footnotes below
// ===== xKEYNAV =====
let items, cur, next;
const LUT_hotkey = {
  "m": show_mxbar,
  "o": toggleOSM, //wip
};
const LUT_keynav = {
  btn: {
    "Escape":    () => mxbtn.blur(),
    "Enter":     () => mxbtn.click(),
    "ArrowDown": () => { mxbtn.click(); items[0].focus(); },
    "ArrowUp":   () => { mxbtn.click(); items[items.length - 1].focus(); },
  },
  list: {
    "Escape":    () => { get_ds(); mxbtn.focus(); },
    "Enter":     () => { cur === -1 ? (get_ds(), mxbtn.focus()) : document.activeElement.click(); },
    "ArrowDown": () => { cur === -1 ? items[0].focus() : next(1); },
    "ArrowUp":   () => { cur === -1 ? items[items.length - 1].focus() : next(-1); },
    //"ArrowRight": "", //wip
    //"ArrowLeft" : "", //wip
    "Home":      () => items[0].focus(),
    "End":       () => items[items.length - 1].focus(),
  },
};
function keynav(e) {
  if (!e.ctrlKey && !e.metaKey && !e.altKey) {
    const hk = LUT_hotkey[e.key];
    if (hk) { hk(); return; }
  }
  if (activeMenu && activeMenu.contains(document.activeElement)
    && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const items = [...activeMenu.querySelectorAll('[role="menuitem"]')];
    const match = items.find(el => el.textContent.toLowerCase().startsWith(e.key.toLowerCase()));
    if (match) { e.preventDefault(); match.click(); return; }
  }
  items = [...(activeMenu || mxlist).querySelectorAll('[role="menuitem"]')];
  cur   = items.indexOf(document.activeElement);
  next  = (d) => items[(cur + d + items.length) % items.length].focus();
  const activeList = activeMenu ? activeMenu.querySelector('[role="menu"]') : mxlist;
  const state = !activeList.inert ? 'list' : (document.activeElement === mxbtn ? 'btn' : null);
  const action = state && LUT_keynav[state]?.[e.key];
  if (!action) return;
  e.preventDefault();
  action();
}
document.addEventListener('keydown', keynav);
/* FOOTNOTES
## SHORTHAND
CANON  other code must conform
??     im not sure
//xxx  code block edges
//wip  work in progress
//www  what im working on right now
//!!!  warning
*/
