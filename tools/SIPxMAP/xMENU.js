// version:20261227_12
// codename:hitlistvivaldifix
// changelog:ASK BRAVE renamed funcnames and constnames from old new list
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
let autohide_mxmenu;
const autohide_ms = 34000
const mxbar = document.getElementById('main-menu-bar');
const mxbtn = document.querySelector('#main-menu-button');
const ds_mxbar = {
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
const ds_mxbtn = { // <-CANON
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
const ds_mxlist = {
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
const ds_overlay = {
  attr: {
    "contenteditable": "plaintext-only",
  },
  prop: {
    "tabIndex": 0,
  },
};
function set_ds(el, ds) {
  if (ds.aria)  Object.entries(ds.aria).forEach(([k, v]) => el.setAttribute(k, v));
  if (ds.attr)  Object.entries(ds.attr).forEach(([k, v]) => el.setAttribute(k, v));
  if (ds.prop)  Object.entries(ds.prop).forEach(([k, v]) => el[k] = v);
  if (ds.style) Object.entries(ds.style).forEach(([k, v]) => el.style[k] = v);
}   
function get_ds() {//reads default states
  set_ds(document.getElementById("main-menu-button"), ds_mxbtn);
  set_ds(document.getElementById("main-menu-list"), ds_mxlist);
  set_ds(document.getElementById("main-menu-bar"), ds_mxbar);
  activeMenu = null;
}

function hide_menus() {
  allOverlays.forEach(o => o.setPosition(undefined));
  allPendingCoords.fill(null);
  get_ds();
  cxdiv.style.display = 'none';
  cxdiv.inert = true;
}   


function fit(el, x, y) {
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
const xpool = { toggleOSM, getAltitude, SIPxXXD };

function getItems(ctx) {
  const rel = relations.find(r => r.tags[ctx]);
  return rel ? rel.members.map(m => nodes.find(n => n.ID === m.ref).funcname) : [];
}
function getLabel(fn) {
  return nodeIndex[fn]?.tags?.label || fn;
}

function makeItems(ctx) {
  return getItems(ctx)
    .map(fn => {
      const t = nodeIndex[fn].tags;
      const describedBy = t.tooltip ? ` aria-describedby="TT-${fn}"` : '';
      return `<li role="menuitem" tabindex="0" data-action="${fn}"${describedBy}>${getLabel(fn)}</li>`;
    })
    .join('');
}
//xxx
//xxx
// TOOLTIPS (TT)
function makeTT(ctx) {
  return getItems(ctx)
    .map(fn => {
      const t = nodeIndex[fn].tags;
      return t.tooltip
        ? `<span id="TT-${fn}" role="tooltip" class="tooltip">${t.tooltip}</span>`
        : '';
    })
    .join('');
}

function initTT(container) {
  let activeTT = null;
  let timeoutTT = null;
  const TTms = 1000;
  function showTT(li, mx, my) {
    if (activeTT) {
      activeTT.style.visibility = 'hidden';
      activeTT = null;
    }
    const TTdesc = li.getAttribute('aria-describedby');
    if (!TTdesc) return;
    const TT = container.querySelector('#' + TTdesc);
    if (!TT) return;
    let x, y;
    if (mx !== undefined) {
      x = mx; y = my + 5; // 5 px below cursor
    } else {
      const r = li.getBoundingClientRect();
      const cr = container.getBoundingClientRect();
      const tw = TT.offsetWidth;
      x = (cr.right + tw <= window.innerWidth)
        ? cr.right
        : cr.left - tw;
      y = r.top;
    }
    fit(TT, x, y);
    TT.style.visibility = 'visible';
    activeTT = TT;
  }

  function hideTT() {
    clearTimeout(timeoutTT);
    if (activeTT) {
      activeTT.style.visibility = 'hidden';
      activeTT = null;
    }
  }

  container.addEventListener('mouseover', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (!li) return;
    clearTimeout(timeoutTT);
    timeoutTT = setTimeout(() => showTT(li, e.clientX, e.clientY), TTms);
  });
  container.addEventListener('mouseout', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (li && !li.contains(e.relatedTarget)) hideTT();
  });
  container.addEventListener('focusin', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (!li) return;
    clearTimeout(timeoutTT);
    timeoutTT = setTimeout(() => showTT(li), TTms);
  });
  container.addEventListener('focusout', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (li) hideTT();
  });
}
// END TOOLTIPS
//xxx   
//xxx
function dispatch(fn, pool) {
  const node = nodeIndex[fn];
  const args = node?.tags?.args;
  const a = args ? args.split(",").map(k => pool[k.trim()]) : [];
  if (xpool[fn]) xpool[fn](...a);
}

// --- KEYBOARD NAVIGATION ---
// KEYNAV
let items, cur, next;
const hotkey_LUT = {
  "m": show_mxBar,
  "o": toggleOSM, //wip
};
const keynav_LUT = {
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
function show_mxBar() {
  activeMenu = mxbar;
  mxbar.style.display = 'flex';
  autohide_off();
  requestAnimationFrame(() => {
    mxbtn.focus();
  });
}
function keynav(e) {
  // hotkey (any state)
  if (!e.ctrlKey && !e.metaKey && !e.altKey) {
    const hk = hotkey_LUT[e.key];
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
  items = [...(activeMenu || mxlist).querySelectorAll('[role="menuitem"]')];
  cur   = items.indexOf(document.activeElement);
  next  = (d) => items[(cur + d + items.length) % items.length].focus();

  // where am i
  const activeList = activeMenu ? activeMenu.querySelector('[role="menu"]') : mxlist;
  const state = !activeList.inert ? 'list'
              : (document.activeElement === mxbtn ? 'btn' : null);
  const action = state && keynav_LUT[state]?.[e.key];
  if (!action) return;

  e.preventDefault();
  action();
}
// KEYNAV LISTENER
document.addEventListener('keydown', keynav);
// KEYBOARD NAVIGATION END
// HOTZONE
function hotzone(e) {
  return e.clientY < 89 && e.clientX < 89;
}

// --- Context Menu ---
const cxdiv = document.createElement('div');
cxdiv.className = 'contextmenu';
cxdiv.inert = true;

document.body.appendChild(cxdiv);
initTT(cxdiv);

// --- SINGLE shared listeners (registered once) ---
cxdiv.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = el.dataset.action;
  for (let i = 0; i < allOverlays.length; i++) {
    if (allPendingCoords[i] !== null) {
      const pool = { coord: allPendingCoords[i], overlay: allOverlays[i] };
      dispatch(fn, pool);
      hide_menus();
      return;
    }
  }
});
document.addEventListener('click', (e) => {
  if (suppressNextClick) {
    suppressNextClick = false; return;
  }
  if (hotzone(e)) return;

  if (activeMenu === cxdiv && !cxdiv.contains(e.target)) {
    cxdiv.style.display = 'none';
    cxdiv.inert = true;
    activeMenu = null;
  }

  if (mxbar && !mxbar.contains(e.target)) {
    get_ds();
    mxbar.style.display = 'none';
  }

  allOverlays.forEach(o => {
    if (o.getPosition() && !o.getElement().contains(e.target))
      o.setPosition(undefined);
  });
});   
// --- autohide part a
function autohide_on() {
  clearTimeout(autohide_mxmenu);
  autohide_mxmenu = setTimeout(() => {
    mxbar.style.display = 'none';
  }, autohide_ms);
}

function autohide_off() {
  clearTimeout(autohide_mxmenu);
}   
function mxmenu() {

// --- autohide partb
  mxbar.addEventListener('focusin', autohide_off);
  mxbar.addEventListener('focusout', autohide_on);

  document.addEventListener('pointerdown', (e) => {
    if (hotzone(e)) {
      mxbar.style.display = 'flex';
      requestAnimationFrame(() => {
        document.querySelector('#main-menu-button').focus();
      });
      autohide_off();
    }
  }, { capture: true });   

  // --- dropdown
  const mxlist = document.createElement('ul');
  mxlist.id = 'main-menu-list';
  mxlist.setAttribute('role', 'menu');
  mxlist.setAttribute('aria-orientation', 'vertical');
  mxlist.setAttribute('tabindex', '0');
  mxlist.inert = true;
  mxbar.appendChild(mxlist);
  initTT(mxbar);


  function show_mxList() {
    get_ds();
    mxlist.innerHTML = makeItems('mainmenu');
    mxbar.querySelectorAll('.tooltip').forEach(t => t.remove());
    mxbar.insertAdjacentHTML('beforeend', makeTT('mainmenu'));
    mxlist.style.display = "block";
    mxlist.inert = false;
    activeMenu = mxbar;
    mxbtn.setAttribute("aria-expanded", "true");
  }   


  function close() {
    get_ds();
    autohide_on();
  }
// list Event Listener

  mxlist.addEventListener('click', (e) => {
    clickList(e);
  });

  function clickList(e) {
    const li = e.target.closest('[data-action]');
    if (!li) return;
    const fn = li.dataset.action;
    dispatch(fn, {});
    close();
  }



  

  mxbtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (suppressNextClick) { suppressNextClick = false; return; }
    if (!mxlist.inert) { get_ds(); }
    else {
      hide_menus();
      show_mxList();
      autohide_off();
    }
  });

  // announce on load
  mxbar.style.display = 'flex';
  autohide_on();
}
// MAIN MENU END

function cxmenu(map) {

  // Overlay for OPEN LAYERS

  const overlay = new ol.Overlay({ element: document.createElement('div') }); 
  overlay.getElement().classList.add('overlay');
  map.addOverlay(overlay);
  set_ds(overlay.getElement(), ds_overlay);
  overlay.getElement().addEventListener(
    'beforeinput', e => e.preventDefault()
  );


  const idx = allOverlays.length;
  allOverlays.push(overlay);
  allPendingCoords.push(null);

  const ctx = map.getTargetElement().id;

function show_cxList(x, y) {
  cxdiv.innerHTML = `<ul role="menu" aria-orientation="vertical" tabindex="0">${makeItems(ctx)}</ul>${makeTT(ctx)}`;

  cxdiv.style.display = 'block';
  fit(cxdiv, x, y);

  cxdiv.inert = false;
  activeMenu = cxdiv;
  cxdiv.querySelector('[role="menu"]').focus();
}
  function on_cxmenu(e) {
    e.preventDefault();
    suppressNextClick = true;
    hide_menus();
    allPendingCoords[idx] = e.coordinate;
    show_cxList(e.originalEvent.clientX, e.originalEvent.clientY);
  }

  map.on('contextmenu', on_cxmenu);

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
mxmenu();
cxmenu(mapAerial);
cxmenu(mapOSM);
export const menus = { mxmenu, cxmenu };   

/* FOOTNOTES
## SHORTHAND
CANON  other code must conform
??     im not sure
//xxx  code block edges
//wip  work in progress
//www  what im working on right now
//!!!  warning
*/   
