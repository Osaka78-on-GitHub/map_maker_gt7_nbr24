// version:20261221_12
// codename:hitlistvivaldifix
// changelog:name change main-menu-button main-menu-bar
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xMENU.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/
// footnotes below

/* HITLIST 20261221
note:show and hide are too generic for funcnames now
note:may as well do titles on things to get the free fall back
note:bar is the wrong word for main menu button
note:csssoapfix <- aka fix css for tooltips
CHECK: //sss <- space bar??
note: im not sure but, philosophically, i think default menu system states based on FOOTNOTES may be required to solve hitlistvivaldifix in a way that is stable and maintainable. this may simplify the relevant conditional logic. i may be persuaded to try default states, rather than the mental gymnastics coded into v20261221_6
3.  Click Menu button — menu vanishes after first open
4.  ArrowDown (main) — dead after first
last

7.  ArrowDown from last (main) — dead
8.  Escape (main) — dead
9.  Click item (main) — dead (all platforms)
10. Rapid double-click button — vanish
11. Rapid triple-click button — closes, zooms map
12. 10 rapid opens/closes (main) — stuck state
13. Context while main open — both fail
14. Auto-hide — hover doesn't pause timer
15.?Typeahead M — not working, should jump XXD→Menu??
16. Typeahead S — dead after first
17. Main tooltip on hover — dead after first
18. TalkBack click button (main) — fail
19. TalkBack outside click (main) — fail
20. TalkBack "OSM" reads "Ausm" (ctx, minor)
21. Context mobile — highlights, can't see focus
22. Descriptions (info tier) — not implemented
23. FOCUS MODE — WSO/DEVMODE top-right indicator
24. ArrowUp from first (main) — dead (same as #4)
25. Space on item — should not activate (remove)
*/   

// MAIN MENU START
import { mapOSM, mapAerial } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xBASEMAP.js';

// --- SHARED MENU STATE ---
let allOverlays = [];
let allPendingCoords = [];
let activeMenu = null;
let suppressNextClick = false;
let mnMenuAutohide;
const timeout = 34000
// DEFAULT STATE (ds) (aka resting state)
//ref:Main Menu Button.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/MAIN%20MENU%20BUTTON.md
const dsBtn = {
  aria: {
    "aria-controls":     "main-menu-list",
    "aria-expanded":     "false",
    "aria-haspopup":     "menu",
    "aria-keyshortcuts": "M",
  },
  attr: {
    "id":    "main-menu-button",
    "title": "Menu (M)",
    "type":  "button",
  },
  prop: {
    "disabled": false,
    "inert":    false,
    "tabIndex": 0,
  },
};



function closeAllMenus() {
  allOverlays.forEach(o => o.setPosition(undefined));
  allPendingCoords.fill(null);

  if (activeMenu) {
    activeMenu.style.display = 'none';
    activeMenu = null;
  }

  const list = document.querySelector('#mainmenulist');
  if (list) {
    list.style.display = 'none';
    list.inert = true;
  }
}


function fitViewport(el, x, y) {
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  const r = el.getBoundingClientRect();
  if (r.right > window.innerWidth) {
    el.style.left = (x - (r.right - window.innerWidth)) + 'px';
  }
  if (r.bottom > window.innerHeight) {
    el.style.top = (y - (r.bottom - window.innerHeight)) + 'px';
  }
}

// NODES
const nodes = [
  { ID: 1, funcname: "toggleOSM",
    tags: { 
      label: "OpenStreetMap",
      tooltip: "Toggle OpenStreetMap.",
      info: "Toggle split screen with OpenStreetMap and Aerial basemaps.",
    }
  },
  { ID: 2, funcname: "getAltitude",
    tags: { 
      args: "coord, overlay",
      label: "Altitude",
      tooltip: "Find altitude for this co-ordinate.",
      info: "Uses Open-Meteo as the primary source for lookups. Topographical resolution is notated in the search result and dependant on the source. For example, 'DEM90' means 90 meter resolution.",
    }
  },
  { ID: 3, funcname: "SIPxXXD",
    tags: { 
      label: "SIPxXXD",
      tooltip: "SIP dump on live WebRTC datachannel.",
      info: "Live worldwide WebRTC datachannel for 'Simulator Interface Packet GT7 ver 0.0' in raw, plaintext and decoded formats.",
    }
  },
];
const nodeIndex = {};
nodes.forEach(n => nodeIndex[n.funcname] = n);   
// RELATIONS
const relations = [
  { ID: 1,
    members: [
      { type: "fn", ref: 1, role: "item" },
      { type: "fn", ref: 2, role: "item" },
    ],
    tags: { 
      type: "menu",
      mapAerial: true,
      mapOSM: true,
      contextmenu: true
    }
  },
  { ID: 2,
    members: [
      { type: "fn", ref: 3, role: "item" },
    ],
    tags: { type: "menu", mainmenu: true } },
];
// NODES/RELATIONS END
// const actions is 1 to 1 with NODES funcname
const actions = { toggleOSM, getAltitude, SIPxXXD };

function getItemsFor(ctx) {
  const rel = relations.find(r => r.tags[ctx]);
  return rel ? rel.members.map(m => nodes.find(n => n.ID === m.ref).funcname) : [];
}
function getLabel(fn) {
  return nodeIndex[fn]?.tags?.label || fn;
}

function buildItems(ctx) {
  return getItemsFor(ctx)
    .map(fn => {
      const t = nodeIndex[fn].tags;
      const describedBy = t.tooltip ? ` aria-describedby="tip-${fn}"` : '';
      return `<li role="menuitem" tabindex="-1" data-action="${fn}"${describedBy}>${getLabel(fn)}</li>`;
    })
    .join('');
}

function buildTips(ctx) {
  return getItemsFor(ctx)
    .map(fn => {
      const t = nodeIndex[fn].tags;
      return t.tooltip
        ? `<span id="tip-${fn}" role="tooltip" class="tooltip">${t.tooltip}</span>`
        : '';
    })
    .join('');
}

function initTips(container) {
  let activeTip = null;


function show(li) {
  if (activeTip) { activeTip.style.visibility = 'hidden'; activeTip = null; }
  const tipId = li.getAttribute('aria-describedby');
  if (!tipId) return;
  const tip = container.querySelector('#' + tipId);
  if (!tip) return;
  const r = li.getBoundingClientRect();
  const cr = container.getBoundingClientRect();
  const tw = tip.offsetWidth;
  const x = (cr.right + tw <= window.innerWidth)
    ? cr.width
    : -tw;
  const y = r.top - cr.top;
  tip.style.left = x + 'px';
  tip.style.top  = y + 'px';
  fitViewport(tip, x, y);
  tip.style.visibility = 'visible';
  activeTip = tip;
}

  function hide() {
    if (activeTip) { activeTip.style.visibility = 'hidden'; activeTip = null; }
  }
  container.addEventListener('mouseover', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (li) show(li);
  });
  container.addEventListener('mouseout', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (li && !li.contains(e.relatedTarget)) hide();
  });
  container.addEventListener('focusin', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (li) show(li);
  });
  container.addEventListener('focusout', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (li) hide();
  });
}

function dispatch(fn, pool) {
  const node = nodeIndex[fn];
  const args = node?.tags?.args;
  const a = args ? args.split(",").map(k => pool[k.trim()]) : [];
  if (actions[fn]) actions[fn](...a);
}

// --- KEYBOARD NAV (one system, reads activeMenu) ---

function keyboardnavigation(e) {
  if (e.key === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const bar = document.getElementById('main-menu-bar');
    bar.style.display = 'flex';
    clearTimeout(mnMenuAutohide);
    requestAnimationFrame(() => {
      document.querySelector('main-menu-button').focus();
    });
    return;
  }
  
  const btn = document.querySelector('main-menu-button');
  const list = document.querySelector('#mainmenulist');

  // State A: button focused, menu closed
  if (document.activeElement === btn && !activeMenu) {
    if (e.key === 'Enter' || e.key === ' ') { //sss <- CHECK maybe space is wrong here, i dont want to account for space bar acting like ENTER key in this menu system
      e.preventDefault();
      btn.click();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      btn.click();
      const items = [...list.querySelectorAll('[role="menuitem"]')];
      if (items.length) {
        if (e.key === 'ArrowDown') items[0].focus();
        else items[items.length - 1].focus();
      }
      return;
    }
    return;
  }

  // State B/C: menu open
  if (!activeMenu) return;
  const items = [...activeMenu.querySelectorAll('[role="menuitem"]')];
  const cur = items.indexOf(document.activeElement);
  const next = (d) => items[(cur + d + items.length) % items.length].focus();

  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      if (cur === -1) items[0].focus();
      else next(1);
      break;
    case 'ArrowUp':
      e.preventDefault();
      if (cur === -1) items[items.length - 1].focus();
      else next(-1);
      break;
    case 'Home':      e.preventDefault(); items[0].focus(); break;
    case 'End':       e.preventDefault(); items[items.length - 1].focus(); break;
    case 'Escape':    e.preventDefault();
      if (list) { list.style.display = 'none'; list.inert = true; }
      activeMenu = null;
      btn.setAttribute('aria-expanded', 'false');
      btn.focus();
      break;
    case 'Enter':
    case ' ': //sss2??
      e.preventDefault();
      if (cur === -1) {
        if (list) { list.style.display = 'none'; list.inert = true; }
        activeMenu = null;
        btn.setAttribute('aria-expanded', 'false');
      } else {
        document.activeElement.click();
      }
      break;
  }

  // Typeahead 
  if (cur !== -1 && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const letter = e.key.toLowerCase();
    const match = items.find(el => el.textContent.toLowerCase().startsWith(letter));
    if (match) { e.preventDefault(); match.focus(); }
  }
}

document.addEventListener('keydown', keyboardnavigation);
// KEYBOARD NAV END   


// --- Context Menu ---
const cxMenu = document.createElement('div');
cxMenu.className = 'contextmenu';
cxMenu.inert = true;

document.body.appendChild(cxMenu);
initTips(cxMenu);

// --- SINGLE shared listeners (registered once) ---
cxMenu.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = el.dataset.action;
  for (let i = 0; i < allOverlays.length; i++) {
    if (allPendingCoords[i] !== null) {
      const pool = { coord: allPendingCoords[i], overlay: allOverlays[i] };
      dispatch(fn, pool);
      closeAllMenus();
      return;
    }
  }
});

document.addEventListener('click', (e) => {
  if (suppressNextClick) {
    suppressNextClick = false; return;
  }
  if (e.clientY < 60) return;

  if (activeMenu && !activeMenu.contains(e.target)) {
    activeMenu.style.display = 'none';
    activeMenu = null;
  }   

  const bar = document.getElementById('main-menu-bar');
  if (bar && bar.style.display !== 'none' && !bar.contains(e.target)) {
    bar.style.display = 'none';
  }
  allOverlays.forEach(o => {
    if (o.getPosition() && !o.getElement().contains(e.target))
      o.setPosition(undefined);
  });
});

function mainmenu() {
  // --- autohide
  
  const mnMenu = document.getElementById('main-menu-bar');
  mnMenu.addEventListener('focusin', () => {
    clearTimeout(mnMenuAutohide);
});
  mnMenu.addEventListener('focusout', () => {
    mnMenuAutohide = setTimeout(() => {
      mnMenu.style.display = 'none';
    }, timeout);
  });   


  document.addEventListener('pointerdown', (e) => {
    if (e.clientY < 60) {
      mnMenu.style.display = 'flex';
      requestAnimationFrame(() => {
        document.querySelector('main-menu-button').focus();
      });
      clearTimeout(mnMenuAutohide);
    }
  }, { capture: true });



  // --- dropdown
  const list = document.createElement('ul');
  list.id = 'mainmenulist';
  list.setAttribute('role', 'menu');
  list.setAttribute('aria-orientation', 'vertical');
  list.setAttribute('tabindex', '-1');
  list.inert = true;
  mnMenu.appendChild(list);
  initTips(mnMenu);


  function renderMnMenu() {
    list.innerHTML = buildItems('mainmenu');
    mnMenu.querySelectorAll('.tooltip').forEach(t => t.remove());
    mnMenu.insertAdjacentHTML('beforeend', buildTips('mainmenu'));
    list.style.display = 'block';
    list.inert = false;
    activeMenu = mnMenu;
    btn.setAttribute('aria-expanded', 'true');
  }


  function close() {
    list.style.display = 'none';
    list.inert = true;
    activeMenu = null;
    btn.setAttribute('aria-expanded', 'false');
    clearTimeout(mnMenuAutohide);
    mnMenuAutohide = setTimeout(() => {
      mnMenu.style.display = 'none';
    }, timeout);
  }

  list.addEventListener('click', (e) => {
    const li = e.target.closest('[data-action]');
    if (!li) return;
    const fn = li.dataset.action;
    dispatch(fn, {});
    close();
  });

  const btn = document.querySelector('main-menu-button');
  F
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'mainmenulist');
  btn.setAttribute('aria-haspopup', 'true');
  btn.setAttribute('aria-keyshortcuts', 'M');


  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (suppressNextClick) { suppressNextClick = false; return; }
    if (activeMenu === mnMenu) { close(); }
    else {
      closeAllMenus();
      renderMnMenu();
      clearTimeout(mnMenuAutohide);
    }
  });



  // announce on load
  mnMenu.style.display = 'flex';
  mnMenuAutohide = setTimeout(() => {
    mnMenu.style.display = 'none';
  }, timeout);
}
// MAIN MENU END

function contextmenu(map) {

  const overlay = new ol.Overlay({ element: document.createElement('div') }); 
  overlay.getElement().classList.add('overlay');
  map.addOverlay(overlay);

  const idx = allOverlays.length;
  allOverlays.push(overlay);
  allPendingCoords.push(null);

  const ctx = map.getTargetElement().id;

function renderCxMenu(x, y) {
  cxMenu.innerHTML = `<ul role="menu" aria-orientation="vertical" tabindex="-1">${buildItems(ctx)}</ul>${buildTips(ctx)}`;

  cxMenu.style.display = 'block';
  fitViewport(cxMenu, x, y);

  cxMenu.inert = false;
  activeMenu = cxMenu;
  cxMenu.querySelector('[role="menu"]').focus();
}
  function onContextMenu(e) {
    e.preventDefault();
    suppressNextClick = true;
    closeAllMenus();
    allPendingCoords[idx] = e.coordinate;
    renderCxMenu(e.originalEvent.clientX, e.originalEvent.clientY);
  }

  map.on('contextmenu', onContextMenu);

  let pdX, pdY;
  map.on('pointerdown', (e) => {
    if (activeMenu) {
      activeMenu.style.display = 'none';
      activeMenu.inert = true;
      activeMenu = null;
    }
    pdX = e.originalEvent.clientX;
    pdY = e.originalEvent.clientY;
  });
  map.on('pointerup', (e) => {
    const dx = e.originalEvent.clientX - pdX;
    const dy = e.originalEvent.clientY - pdY;
    if (Math.hypot(dx, dy) > 5) suppressNextClick = true;
  }); 
}  
// END CONTEXTMENU

// --- ACTIONS ---
function SIPxXXD() {
  // stub
}

function getAltitude(coord, overlay) {
  const idx = allOverlays.indexOf(overlay);
  const [lng, lat] = ol.proj.toLonLat(coord);
  const sources = [
    { label: 'Open-Meteo: DEM90', url: `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`, parse: d => d.elevation[0] },
  ];
  Promise.allSettled(
    sources.map(s => fetch(s.url).then(r => r.json()).then(s.parse))
  ).then(results => {
    const lines = results.map((r, i) =>
      r.status === 'fulfilled'
        ? `<span aria-hidden="true">⛰️</span> ${r.value.toFixed(1)} meters<br>${sources[i].label}`
        : `? ${sources[i].label}`
    ).join('<br>');
    allPendingCoords[idx] = coord;
    overlay.setPosition(coord);
    overlay.getElement().innerHTML = `<div aria-live="polite">${lines}</div>`;
  });
}

function toggleOSM() {
  const mOSM = document.getElementById('mapOSM');
  const visible = getComputedStyle(mOSM).display !== 'none';
  if (!visible) {
    mOSM.style.display = 'block';
    mOSM.style.flex = '1';
    requestAnimationFrame(() => {
      mapOSM.updateSize();
      const mAER = mapAerial.getView();
      mapOSM.getView().setCenter(mAER.getCenter());
      mapOSM.getView().setZoom(mAER.getZoom());
    });
  } else {
    mOSM.style.display = 'none';
    mapAerial.updateSize();
  }
}
// EXPORT
mainmenu();
contextmenu(mapAerial);
contextmenu(mapOSM);
export const menus = { mainmenu, contextmenu };   

/* FOOTNOTES
<!-- file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/edit/main/wso/notes/MAIN%20MENU%20BUTTON.md -->
# MAIN MENU BUTTON
spec:menu button pattern https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
spec:disclosure navigation menu https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
note:the above spec do not match each other. old v new things i think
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

## VIVALDI MAIN MENU FORMATTING
| Indicator       | Definition    | Justify |
| --------------- | ------------- | ------- |
| `TRIANGLE DOWN` | hint dropdown | Inline  |

## VIVALDI MAIN MENU DROPDOWN
| KEY           | Behaviour or Result    |
| :------------ | :----------------------|
| ENTER         | open menu or open item |
| LOOKAHEAD     | open item              |
| HOME/END      | first/last item        |
| PAGE UP/DOWN  | cycle current menu*1   |
| ARROW UP/DOWN | cycle current menu*2   |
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

## DEFAULT STATES
defintion:'Default State' aka 'ds' should match resting state. As in, ON is FOCUSED. Light is switched on, light is drawing power. Every Dad loves switching lights back to default state.
relevant:btn, mnMenu, list,

for now all defualts should match FOOTNOTES above

//ds     indicates notes on 'Default State(s)'
//dsbtn  indicates notes on 'Default State of btn'

## SHORTHAND
canon  other code must conform
??     im not sure
//xxx  code block edges
//sss  space bar
//www  what im working on right now
//!!!  warning
*/
