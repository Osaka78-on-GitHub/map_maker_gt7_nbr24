// version:20261223_1
// codename:hitlistvivaldifix
// changelog:dsBtn title > Menu,mainmenulist > main-menu-list, aria-haspopup true > menu, begin plan to hook up dsBtn, add 2 const- dsBar, dsList, implement function ds and hook it up to closeAllMenus, offload notes to ref:x
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xMENU.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/
// ref:Main Menu Button.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/MAIN%20MENU%20BUTTON.md
// ref:STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md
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
// DEFAULT STATE (ds) (aka resting state)
// ds = dsBtn
// focused = ds + btn.focus()
// open = ds + btn.focus() + list visible + aria-expanded "true"
// absent = ds + mnMenu display none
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
function ds() {
  apply(document.getElementById("main-menu-button"), dsBtn);
  apply(document.getElementById("main-menu-list"), dsList);
  apply(document.getElementById("main-menu-bar"), dsBar);
  activeMenu = null;
  clearTimeout(mnMenuAutohide);
}

function closeAllMenus() {
  allOverlays.forEach(o => o.setPosition(undefined));
  allPendingCoords.fill(null);
  ds();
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
      document.querySelector('#main-menu-button').focus();
    });
    return;
  }
  
  const btn = document.querySelector('#main-menu-button');
  const list = document.querySelector('#main-menu-list');

  // State A: button focused, menu closed
  if (document.activeElement === btn && !activeMenu) {
    if (e.key === 'Enter') {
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
        document.querySelector('#main-menu-button').focus();
      });
      clearTimeout(mnMenuAutohide);
    }
  }, { capture: true });



  // --- dropdown
  const list = document.createElement('ul');
  list.id = 'main-menu-list';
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

  const btn = document.querySelector('#main-menu-button');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'main-menu-list');
  btn.setAttribute('aria-haspopup', 'menu');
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
## SHORTHAND
CANON  other code must conform
??     im not sure
//xxx  code block edges
//www  what im working on right now
//!!!  warning
*/
