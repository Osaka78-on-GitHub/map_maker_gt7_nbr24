// version:20270101_2
// codename:modprep
// changelog:why:name clash on mapID and cxmenu and so on
// changelog:how:mapID variablename to mapID
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xMENU.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/
// ref:CANONxMENU.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/NAMES/CANONxMENU.md
// ref:STATE_TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES
// footnotes below
// IMPORT =====
import { basemap } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xBASEMAP.js';
import { keynav } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xKEYNAV.js';
import { tracks } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xTRACKS.js';
// IMPORT DESTRUCTURE
const { mapOSM, mapAerial } = basemap;
// TOP LEVEL SCOPE =====
let activeMenu = null;
let allCoords = [];
let allOverlays = [];
let clickSuppressNext = false;
let anchor;
let autohide_id;
const autohide_ms = 34000
// xDS =====
// === Hotkeys here for now awaiting LUT file split off
const LUT_hotkey = {
  m: show_mxbar,
  o: toggleOSM,
};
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
      tooltip: "Get altitude for this co-ordinate.",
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
  { ID: 4, funcname: "NBR24",
    tags: { 
      label: "NBR24",
      tooltip: "Set track to NBR24.",
      info: "Set track to Nürburgring 24 Hour Layout.",
    }
  },
  { ID: 5, funcname: "NBRNords",
    tags: { 
      label: "NBR Nordschleife",
      tooltip: "Set track to NBR Nordschleife.",
      info: "Set track to Nürburgring Nordschleife.",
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
      { type: "fn", ref: 1, role: "item" },
      { type: "fn", ref: 3, role: "item" },
      { type: "fn", ref: 4, role: "item" },
      { type: "fn", ref: 5, role: "item" },
    ],
    tags: { type: "menu", mainmenu: true } },
];
const nodepool = { 
  toggleOSM,
  getAltitude,
  SIPxXXD,
  ...tracks.trackpool, 
};
// xDO =====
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
function getViewportLONLAT(map) {
  const ext = mapAerial.getView().calculateExtent(mapAerial.getSize());
  return {
    bl: ol.proj.toLonLat([ext[0], ext[1]]),
    tr: ol.proj.toLonLat([ext[2], ext[3]]),
  };
}
window.getViewportLONLAT = getViewportLONLAT;
// xSHOW =====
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
function show_cxlist(X, Y, mapID) {
  cxdiv.innerHTML = `<ul role="menu" aria-orientation="vertical" tabindex="0">${makeItems(mapID)}</ul>${TTmake(mapID)}`;

  cxdiv.style.display = 'block';
  fit(cxdiv, X, Y);

  cxdiv.inert = false;
  activeMenu = cxdiv;
  cxdiv.querySelector('[role="menu"]').focus();
}
function hide_menus() {
  allOverlays.forEach(o => o.setPosition(undefined));
  allCoords.fill(null);
  get_ds();
}
function fit(el, X, Y) {
  el.style.left = X + 'px';
  el.style.top  = Y + 'px';
  const r = el.getBoundingClientRect();
  if (r.right > window.innerWidth) {
    el.style.left = (X - (r.right - window.innerWidth)) + 'px';
  }
  if (r.bottom > window.innerHeight) {
    el.style.top = (Y - (r.bottom - window.innerHeight)) + 'px';
  }
}
function get_ds() {
  set_ds(document.getElementById("main-menu-button"), ds_mxbtn);
  set_ds(document.getElementById("main-menu-list"), ds_mxlist);
  set_ds(document.getElementById("main-menu-bar"), ds_mxbar);
  set_ds(cxdiv, ds_cxdiv);
  activeMenu = null;
  
  // LAST KNOWN FOCUS ANCHOR
  requestAnimationFrame(() => {
    anchor.focus();
  });
}
function set_ds(el, ds) {
  if (ds.aria)  Object.entries(ds.aria).forEach(([k, v]) => el.setAttribute(k, v));
  if (ds.attr)  Object.entries(ds.attr).forEach(([k, v]) => el.setAttribute(k, v));
  if (ds.prop)  Object.entries(ds.prop).forEach(([k, v]) => el[k] = v);
  if (ds.style) Object.entries(ds.style).forEach(([k, v]) => el.style[k] = v);
}
function makeItems(mapID) {
  return getItems(mapID)
    .map(fn => {
      const t = nodeIndex[fn].tags;
      const describedBy = t.tooltip ? ` aria-describedby="TT-${fn}"` : '';
      return `<li role="menuitem" tabindex="0" data-action="${fn}"${describedBy}>${getLabel(fn)}</li>`;
    })
    .join('');
}
function getItems(mapID) {
  const NR = noderelations.find(r => r.tags[mapID]);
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
function TTmake(mapID) {
  return getItems(mapID)
    .map(fn => {
      const t = nodeIndex[fn].tags;
      return t.tooltip
        ? `<span id="TT-${fn}" role="tooltip" class="tooltip">${t.tooltip}</span>`
        : '';
    })
    .join('');
}
// xEXEC =====
function clickrunner(e) { 
  const DA = findDA(e);
  if (!DA) return;
  const fn = DA.dataset.action;
  dispatch(fn, {});
  anchor.focus();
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
// xEVENT =====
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
// EVENT MANAGER PERFECT CALLS
// CALL HOTZONE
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
// CALL KEYNAV
document.addEventListener('keydown', (e) => {
  keynav(e, {
    hotkeys: LUT_hotkey,
    pass: get_ds,
  })
});
// FOCUS ANCHOR
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('[role="menu"]'))
    anchor = e.target;
});   
// xMENU =====
function mxmenu() {
  mxbar.addEventListener('focusin', autohide_off);
  mxbar.addEventListener('focusout', autohide_on);
  mxbar.addEventListener('mouseenter', autohide_off);
  mxbar.addEventListener('mouseleave', autohide_on);
  document.addEventListener('pointerdown', (e) => {
    if (hotzone(e)) {
      activeMenu = mxbar;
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
  const mapID = map.getTargetElement().id;
  allOverlays.push(overlay);
  allCoords.push(null);
  function on_cxmenu(e) {
    e.preventDefault();
    clickSuppressNext = true;
    hide_menus();
    allCoords[idx] = e.coordinate;
    show_cxlist(e.originalEvent.clientX, e.originalEvent.clientY, mapID);
  }
  map.on('contextmenu', on_cxmenu);
  let pdX, pdY;
  map.on('pointerdown', (e) => {
    if (activeMenu) {
      get_ds();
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
// EXPORT =====
mxmenu();
cxmenu(mapAerial);
cxmenu(mapOSM);
export const menus = { mxmenu, cxmenu };
// END =====
/* FOOTNOTES
## SHORTHAND
CANON  other code must conform
??     im not sure
//xxx  code block edges
//wip  work in progress
//www  what im working on right now
//!!!  warning
//ddd  duplication
// ABBREVIATIONS
el         element
EL         event listener
MI         menu item
X,Y        co-ordinates
x,y,z      throwaway names
XX not xx: signifies acronym
*/
/*
// INDEX OVERVIEW
FILE ID
IMPORT
{basemap} from xBASEMAP
{keynav} from xKEYNAV
{tracks} from xTRACKS
TOP LEVEL SCOPE
xDS
xDO
function toggleOSM
function getAltitude
function SIPxXXD
function getViewportLONLAT
xSHOW
function get_ds Andy Dufresne BOOK KEEPER
function set_ds Frank Oz CORRECTIONS OFFICER
// LAST KNOWN FOCUS ANCHOR
// TOOLTIPS
xEXEC
xEVENT
// EVENT MANAGER PERFECT CALLS
// CALL HOTZONE
// CALL KEYNAV
// FOCUS ANCHOR
xMENU
EXPORT
*/
