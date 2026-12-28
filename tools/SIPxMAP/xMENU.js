// version:20261228_5
// codename:modprep
// changelog:conforming layout order to CANONXMENU, updated ds_cxdiv to take advantage of set_ds, added function findDA and findMI, change name clickLI to clickrunner
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xMENU.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/
// ref:CANONxMENU.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/NAMES/CANONxMENU.md
// ref:STATE_TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES
// footnotes below
// ===== IMPORTS =====
import { mapOSM, mapAerial } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xBASEMAP.js';
// ===== TOP LEVEL SCOPE =====
let activeMenu = null;
let allCoords = [];
let allOverlays = [];
let clickSuppressNext = false;
let autohide_id;
const autohide_ms = 34000
// ===== xDS =====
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
const ds_mxbtn = {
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
const ds_cxdiv = {
  attr: {
    "class": "contextmenu",
  },
  prop: {
    "inert": true,
  },
  style: {
    "display": "none",
  },
};
const ds_cxlist = {
  aria: {
    "aria-orientation": "vertical",
  },
  attr: {
    "role": "menu",
  },
  prop: {
    "tabIndex": 0,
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
const noderelations = [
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
const nodepool = { toggleOSM, getAltitude, SIPxXXD };
// ===== xDO =====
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
function getAltitude(coord, overlay) {
  const idx = allOverlays.indexOf(overlay);
  const [lng, lat] = ol.proj.toLonLat(coord);
  const sources = [ {
    label: 'Open-Meteo: DEM90',
    url: `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`,
    parse: d => d.elevation[0]
  }, ];
// wip function overlayformat
  Promise.allSettled(
    sources.map(s => fetch(s.url).then(r => r.json()).then(s.parse))
  ).then(results => {
    const lines = results.map((r, i) =>
      r.status === 'fulfilled'
        ? `<span aria-hidden="true">⛰️</span> ${r.value.toFixed(1)} meters<br>${sources[i].label}`
        : `? ${sources[i].label}`
    ).join('<br>');
// wip function overlayrender
    allCoords[idx] = coord;
    overlay.setPosition(coord);
    overlay.getElement().innerHTML = `<div aria-live="polite">${lines}</div>`;
    overlay.getElement().focus();
  });
}
function SIPxXXD() {
  // stub
}
// ===== xSHOW =====
const mxbar = document.getElementById('main-menu-bar');
const mxbtn = document.querySelector('#main-menu-button');
const mxlist = document.createElement('ul');
const cxdiv = document.createElement('div');
set_ds(mxlist, ds_mxlist);
set_ds(cxdiv, ds_cxdiv);
mxbar.appendChild(mxlist);
document.body.appendChild(cxdiv);
TTinit(mxbar);
TTinit(cxdiv);
function show_mxbar() {
  activeMenu = mxbar;
  mxbar.style.display = 'flex';
  autohide_off();
  requestAnimationFrame(() => {
    mxbtn.focus();
  });
}
function show_mxlist() {
  get_ds();
  mxlist.innerHTML = makeItems('mainmenu');
  mxbar.querySelectorAll('.tooltip').forEach(t => t.remove());
  mxbar.insertAdjacentHTML('beforeend', TTmake('mainmenu'));
  mxlist.style.display = "block";
  mxlist.inert = false;
  activeMenu = mxbar;
  mxbtn.setAttribute("aria-expanded", "true");
}
function show_cxlist(x, y) {
  cxdiv.innerHTML = `<ul role="menu" aria-orientation="vertical" tabindex="0">${makeItems(cx)}</ul>${TTmake(cx)}`;

  cxdiv.style.display = 'block';
  fit(cxdiv, x, y);

  cxdiv.inert = false;
  activeMenu = cxdiv;
  cxdiv.querySelector('[role="menu"]').focus();
}
function hide_menus() {
  allOverlays.forEach(o => o.setPosition(undefined));
  allCoords.fill(null);
  get_ds();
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
function get_ds() {
  set_ds(document.getElementById("main-menu-button"), ds_mxbtn);
  set_ds(document.getElementById("main-menu-list"), ds_mxlist);
  set_ds(document.getElementById("main-menu-bar"), ds_mxbar);
  set_ds(cxdiv, ds_cxdiv);
  activeMenu = null;
}
function set_ds(el, ds) {
  if (ds.aria)  Object.entries(ds.aria).forEach(([k, v]) => el.setAttribute(k, v));
  if (ds.attr)  Object.entries(ds.attr).forEach(([k, v]) => el.setAttribute(k, v));
  if (ds.prop)  Object.entries(ds.prop).forEach(([k, v]) => el[k] = v);
  if (ds.style) Object.entries(ds.style).forEach(([k, v]) => el.style[k] = v);
}
function makeItems(cx) {
  return getItems(cx)
    .map(fn => {
      const t = nodeIndex[fn].tags;
      const describedBy = t.tooltip ? ` aria-describedby="TT-${fn}"` : '';
      return `<li role="menuitem" tabindex="0" data-action="${fn}"${describedBy}>${getLabel(fn)}</li>`;
    })
    .join('');
}
function getItems(cx) {
  const NR = noderelations.find(r => r.tags[cx]);
  return NR ? NR.members.map(m => nodes.find(n => n.ID === m.ref).funcname) : [];
}
function getLabel(fn) {
  return nodeIndex[fn]?.tags?.label || fn;
}
function TTinit(container) {
  let TTactive = null;
  let TTtimeout = null;
  const TTms = 2000;
  const TToffset = 13;
  function TTshow(MI, mX, mY) {
    if (TTactive) {
      TTactive.style.visibility = 'hidden';
      TTactive = null;
    }
    const TTdesc = MI.getAttribute('aria-describedby');
    if (!TTdesc) return;
    const TT = container.querySelector('#' + TTdesc);
    if (!TT) return;
    let X, Y;
    if (mX !== undefined) {
      X = mX; Y = mY + TToffset; 
    } else {
      const r = MI.getBoundingClientRect();
      const cr = container.getBoundingClientRect();
      const tw = TT.offsetWidth;
      X = (cr.right + tw <= window.innerWidth)
        ? cr.right
        : cr.left - tw;
      Y = r.top;
    }
    fit(TT, X, Y);
    TT.style.visibility = 'visible';
    TTactive = TT;
  }
  function TThide() {
    clearTimeout(TTtimeout);
    if (TTactive) {
      TTactive.style.visibility = 'hidden';
      TTactive = null;
    }
  }
  function findMI(e) {
    return e.target.closest('[role="menuitem"]');
  }
  container.addEventListener('mouseover', (e) => {
    const MI = findMI(e);
    if (!MI) return;
    clearTimeout(TTtimeout);
    TTtimeout = setTimeout(() => TTshow(MI, e.clientX, e.clientY), TTms);
  });
  container.addEventListener('mousemove', (e) => {
    const MI = findMI(e);
    if (!MI) return;
    clearTimeout(TTtimeout);
    TTtimeout = setTimeout(() => TTshow(MI, e.clientX, e.clientY), TTms);
  });
  container.addEventListener('mouseout', (e) => {
    const MI = findMI(e);
    if (MI && !MI.contains(e.relatedTarget)) TThide();
  });
  container.addEventListener('focusin', (e) => {
    const MI = findMI(e);
    if (!MI) return;
    clearTimeout(TTtimeout);
    TTtimeout = setTimeout(() => TTshow(MI), TTms);
  });
  container.addEventListener('focusout', (e) => {
    const MI = findMI(e);
    if (MI) TThide();
  });
}
function TTmake(cx) {
  return getItems(cx)
    .map(fn => {
      const t = nodeIndex[fn].tags;
      return t.tooltip
        ? `<span id="TT-${fn}" role="tooltip" class="tooltip">${t.tooltip}</span>`
        : '';
    })
    .join('');
}
// ===== xEXEC =====
function clickrunner(e) { 
  const DA = findDA(e);
  if (!DA) return;
  const fn = DA.dataset.action;
  dispatch(fn, {});
  close();
}
function findDA(e) {
  return e.target.closest('[data-action]');
}
function dispatch(fn, pool) {
  const node = nodeIndex[fn];
  const args = node?.tags?.args;
  const a = args ? args.split(",").map(k => pool[k.trim()]) : [];
  if (nodepool[fn]) nodepool[fn](...a);
}
function close() {
  get_ds();
  autohide_on();
}
cxdiv.addEventListener('click', (e) => {
  const DA = findDA(e);
  if (!DA) return;
  const fn = DA.dataset.action;
  for (let i = 0; i < allOverlays.length; i++) {
    if (allCoords[i] !== null) {
      const pool = { coord: allCoords[i], overlay: allOverlays[i] };
      dispatch(fn, pool);
      hide_menus();
      return;
    }
  }
});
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
// ===== xEVENT =====
function autohide_on() {
  clearTimeout(autohide_id);
  autohide_id = setTimeout(() => {
    mxbar.style.display = 'none';
  }, autohide_ms);
}
function autohide_off() {
  clearTimeout(autohide_id);
}
function hotzone(e) {
  return e.clientY < 89 && e.clientX < 89;
}
document.addEventListener('click', (e) => {
  if (clickSuppressNext) {
    clickSuppressNext = false; return;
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
// ===== xMENU =====
function mxmenu() {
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
  mxlist.addEventListener('click', (e) => {
    clickrunner(e);
  });
  mxbtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (clickSuppressNext) { clickSuppressNext = false; return; }
    if (!mxlist.inert) { get_ds(); }
    else {
      hide_menus();
      show_mxlist();
      autohide_off();
    }
  });
  mxbar.style.display = 'flex';
  autohide_on();
}
function cxmenu(map) {
  const overlay = new ol.Overlay({ element: document.createElement('div') }); 
  overlay.getElement().classList.add('overlay');
  map.addOverlay(overlay);
  set_ds(overlay.getElement(), ds_overlay);
  overlay.getElement().addEventListener(
    'beforeinput', e => e.preventDefault()
  );
  const idx = allOverlays.length;
  allOverlays.push(overlay);
  allCoords.push(null);
  const cx = map.getTargetElement().id;
  function on_cxmenu(e) {
    e.preventDefault();
    clickSuppressNext = true;
    hide_menus();
    allCoords[idx] = e.coordinate;
    show_cxlist(e.originalEvent.clientX, e.originalEvent.clientY);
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
    const pX = e.originalEvent.clientX - pdX;
    const pY = e.originalEvent.clientY - pdY;
    if (Math.hypot(pX, pY) > 5) clickSuppressNext = true;
  }); 
}
// ===== EXPORT =====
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
