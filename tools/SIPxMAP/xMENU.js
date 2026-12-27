// version:20261227_10
// codename:hitlistvivaldifix
// changelog:conform tooltips section more to tooltips state table, add controllable delay and fibonacci px distance for tooltip show
// bug:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/BUG%20FIX/CLICK%20=%20ENTER%20=%20TAP.md
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xMENU.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/
// ref:MAIN MENU BUTTON.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/MAIN%20MENU%20BUTTON.md
// ref:Main Menu Button.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/MAIN%20MENU%20BUTTON.md
// ref:STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md
// ref:TABINDEX.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/TABINDEX.md
// ref:OPEN LAYERS OVERLAY.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/new/main/wso/notes/STATE_TABLES/OPEN%20LAYERS%20OVERLAY.md
// footnotes below
// MAIN MENU START
import { mapOSM, mapAerial } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xBASEMAP.js';

// --- SHARED MENU STATE ---
let allOverlays = [];
let allPendingCoords = [];
let activeMenu = null;
let suppressNextClick = false;
let mnMenuAutohide;
const timeout = 34000
const bar = document.getElementById('main-menu-bar');
const btn = document.querySelector('#main-menu-button');
const dsBar = {
  attr: {
    "id": "main-menu-bar",
  },
  prop: {
    "inert": false,
  },
  style: {
    "display": "flex",
  },
};
const dsBtn = { // <-CANON
  aria: {
    "aria-controls":     "main-menu-list",
    "aria-expanded":     "false",
    "aria-haspopup":     "menu",
    "aria-keyshortcuts": "M",
  },
  attr: {
    "id":    "main-menu-button",
    "title": "Menu",
    "type":  "button",
  },
  prop: {
    "disabled": false,
    "inert":    false,
    "tabIndex": 0,
  },
};
const dsList = {
  aria: {
    "aria-orientation": "vertical",
    "aria-labelledby":  "main-menu-button",
  },
  attr: {
    "id":   "main-menu-list",
    "role": "menu",
  },
  prop: {
    "inert":    true,
    "tabIndex": 0,
  },
  style: {
    "display": "none",
  },
};
const dsOverlay = {
  attr: {
    "contenteditable": "plaintext-only",
  },
  prop: {
    "tabIndex": 0,
  },
};
function apply(el, ds) {
  if (ds.aria)  Object.entries(ds.aria).forEach(([k, v]) => el.setAttribute(k, v));
  if (ds.attr)  Object.entries(ds.attr).forEach(([k, v]) => el.setAttribute(k, v));
  if (ds.prop)  Object.entries(ds.prop).forEach(([k, v]) => el[k] = v);
  if (ds.style) Object.entries(ds.style).forEach(([k, v]) => el.style[k] = v);
}   
function ds() {//reads default states
  apply(document.getElementById("main-menu-button"), dsBtn);
  apply(document.getElementById("main-menu-list"), dsList);
  apply(document.getElementById("main-menu-bar"), dsBar);
  activeMenu = null;
}

function closeAllMenus() {
  allOverlays.forEach(o => o.setPosition(undefined));
  allPendingCoords.fill(null);
  ds();
  cxMenu.style.display = 'none';
  cxMenu.inert = true;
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
      tooltip: "SIP dump on WebRTC datachannel.",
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
      return `<li role="menuitem" tabindex="0" data-action="${fn}"${describedBy}>${getLabel(fn)}</li>`;
    })
    .join('');
}
//xxx
//xxx
// TOOLTIPS (TT)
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
  let ttTimer = null;
  const DELAY = 1000;
  function show(li, mx, my) {
    if (activeTip) {
      activeTip.style.visibility = 'hidden';
      activeTip = null;
    }
    const tipId = li.getAttribute('aria-describedby');
    if (!tipId) return;
    const tip = container.querySelector('#' + tipId);
    if (!tip) return;
    let x, y;
    if (mx !== undefined) {
      x = mx; y = my + 21; // 21 px below cursor
    } else {
      const r = li.getBoundingClientRect();
      const cr = container.getBoundingClientRect();
      const tw = tip.offsetWidth;
      x = (cr.right + tw <= window.innerWidth)
        ? cr.right
        : cr.left - tw;
      y = r.top;
    }
    fitViewport(tip, x, y);
    tip.style.visibility = 'visible';
    activeTip = tip;
  }

  function hide() {
    clearTimeout(ttTimer);
    if (activeTip) {
      activeTip.style.visibility = 'hidden';
      activeTip = null;
    }
  }

  container.addEventListener('mouseover', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (!li) return;
    clearTimeout(ttTimer);
    ttTimer = setTimeout(() => show(li, e.clientX, e.clientY), DELAY);
  });
  container.addEventListener('mouseout', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (li && !li.contains(e.relatedTarget)) hide();
  });
  container.addEventListener('focusin', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (!li) return;
    clearTimeout(ttTimer);
    ttTimer = setTimeout(() => show(li), DELAY);
  });
  container.addEventListener('focusout', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (li) hide();
  });
}
// END TOOLTIPS
//xxx   
//xxx
function dispatch(fn, pool) {
  const node = nodeIndex[fn];
  const args = node?.tags?.args;
  const a = args ? args.split(",").map(k => pool[k.trim()]) : [];
  if (actions[fn]) actions[fn](...a);
}

// --- KEYBOARD NAVIGATION ---
// KEYNAV
let items, cur, next;
const HOTKEY_LUT = {
  "m": showBar,
  "o": toggleOSM, //wip
};
const KEYNAV_LUT = {
  btn: {
    "Escape":    () => btn.blur(),
    "Enter":     () => btn.click(),
    "ArrowDown": () => { btn.click(); items[0].focus(); },
    "ArrowUp":   () => { btn.click(); items[items.length - 1].focus(); },
  },
  list: {
    "Escape":    () => { ds(); btn.focus(); },
    "Enter":     () => { cur === -1 ? (ds(), btn.focus()) : document.activeElement.click(); },
    "ArrowDown": () => { cur === -1 ? items[0].focus() : next(1); },
    "ArrowUp":   () => { cur === -1 ? items[items.length - 1].focus() : next(-1); },
    //"ArrowRight": "", //wip
    //"ArrowLeft" : "", //wip
    "Home":      () => items[0].focus(),
    "End":       () => items[items.length - 1].focus(),
  },
};
function showBar() {
  activeMenu = bar;
  bar.style.display = 'flex';
  cancelAutohide();
  requestAnimationFrame(() => {
    btn.focus();
  });
}
function KEYNAV(e) {
  // hotkey (any state)
  if (!e.ctrlKey && !e.metaKey && !e.altKey) {
    const hk = HOTKEY_LUT[e.key];
    if (hk) { hk(); return; }
  }
  // typeahead (any state, inside active menu)
  if (activeMenu && activeMenu.contains(document.activeElement)
    && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const items = [...activeMenu.querySelectorAll('[role="menuitem"]')];
    const match = items.find(el => el.textContent.toLowerCase().startsWith(e.key.toLowerCase()));
    if (match) { e.preventDefault(); match.click(); return; }
  }
  // resolve
  items = [...(activeMenu || list).querySelectorAll('[role="menuitem"]')];
  cur   = items.indexOf(document.activeElement);
  next  = (d) => items[(cur + d + items.length) % items.length].focus();

  // where am i
  const activeList = activeMenu ? activeMenu.querySelector('[role="menu"]') : list;
  const state = !activeList.inert ? 'list'
              : (document.activeElement === btn ? 'btn' : null);
  const action = state && KEYNAV_LUT[state]?.[e.key];
  if (!action) return;

  e.preventDefault();
  action();
}
// KEYNAV LISTENER
document.addEventListener('keydown', KEYNAV);
// KEYBOARD NAVIGATION END
// HOTZONE
function hotzone(e) {
  return e.clientY < 89 && e.clientX < 89;
}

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
  if (hotzone(e)) return;

  if (activeMenu === cxMenu && !cxMenu.contains(e.target)) {
    cxMenu.style.display = 'none';
    cxMenu.inert = true;
    activeMenu = null;
  }

  if (bar && !bar.contains(e.target)) {
    ds();
    bar.style.display = 'none';
  }

  allOverlays.forEach(o => {
    if (o.getPosition() && !o.getElement().contains(e.target))
      o.setPosition(undefined);
  });
});   
// --- autohide part a
function startAutohide() {
  clearTimeout(mnMenuAutohide);
  mnMenuAutohide = setTimeout(() => {
    bar.style.display = 'none';
  }, timeout);
}

function cancelAutohide() {
  clearTimeout(mnMenuAutohide);
}   
function mainmenu() {

// --- autohide partb
  bar.addEventListener('focusin', cancelAutohide);
  bar.addEventListener('focusout', startAutohide);

  document.addEventListener('pointerdown', (e) => {
    if (hotzone(e)) {
      bar.style.display = 'flex';
      requestAnimationFrame(() => {
        document.querySelector('#main-menu-button').focus();
      });
      cancelAutohide();
    }
  }, { capture: true });   

  // --- dropdown
  const list = document.createElement('ul');
  list.id = 'main-menu-list';
  list.setAttribute('role', 'menu');
  list.setAttribute('aria-orientation', 'vertical');
  list.setAttribute('tabindex', '0');
  list.inert = true;
  bar.appendChild(list);
  initTips(bar);


  function renderMnMenu() {
    ds();
    list.innerHTML = buildItems('mainmenu');
    bar.querySelectorAll('.tooltip').forEach(t => t.remove());
    bar.insertAdjacentHTML('beforeend', buildTips('mainmenu'));
    list.style.display = "block";
    list.inert = false;
    activeMenu = bar;
    btn.setAttribute("aria-expanded", "true");
  }   


  function close() {
    ds();
    startAutohide();
  }
// list Event Listener

  list.addEventListener('click', (e) => {
    clickList(e);
  });

  function clickList(e) {
    const li = e.target.closest('[data-action]');
    if (!li) return;
    const fn = li.dataset.action;
    dispatch(fn, {});
    close();
  }



  

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (suppressNextClick) { suppressNextClick = false; return; }
    if (!list.inert) { ds(); }
    else {
      closeAllMenus();
      renderMnMenu();
      cancelAutohide();
    }
  });

  // announce on load
  bar.style.display = 'flex';
  startAutohide();
}
// MAIN MENU END

function contextmenu(map) {

  // Overlay for OPEN LAYERS

  const overlay = new ol.Overlay({ element: document.createElement('div') }); 
  overlay.getElement().classList.add('overlay');
  map.addOverlay(overlay);
  apply(overlay.getElement(), dsOverlay);
  overlay.getElement().addEventListener(
    'beforeinput', e => e.preventDefault()
  );


  const idx = allOverlays.length;
  allOverlays.push(overlay);
  allPendingCoords.push(null);

  const ctx = map.getTargetElement().id;

function renderCxMenu(x, y) {
  cxMenu.innerHTML = `<ul role="menu" aria-orientation="vertical" tabindex="0">${buildItems(ctx)}</ul>${buildTips(ctx)}`;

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
## SHORTHAND
CANON  other code must conform
??     im not sure
//xxx  code block edges
//wip  work in progress
//www  what im working on right now
//!!!  warning
*/
