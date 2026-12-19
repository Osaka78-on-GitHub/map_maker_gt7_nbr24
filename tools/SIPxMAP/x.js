// version:20261219_3
// codename:ariablockfix
// changelog:switch 'aria-hidden' from prior to after 'display = none'
// location:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/x.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/
// MAIN MENU START
import { mapOSM, mapAerial } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xBASEMAP.js';

// --- SHARED MENU STATE ---
let allOverlays = [];
let allPendingCoords = [];
let activeMenuEl = null;
let suppressNextClick = false;
const timeout = 8000

function closeAllMenus() {
  allOverlays.forEach(o => o.setPosition(undefined));
  allPendingCoords.fill(null);
  if (activeMenuEl) {
    activeMenuEl.style.display = 'none';
    activeMenuEl.setAttribute('aria-hidden', 'true');
    activeMenuEl = null;
  }
  const list = document.querySelector('#mainmenu .menu');
  if (list) list.style.display = 'none';
}

// NODES
const nodes = [
  { ID: 1, funcname: "toggleOSM",
    tags: { 
      label: "Toggle OSM", 
      longname: "Toggle OpenStreetMap",
    }
  },
  { ID: 2, funcname: "getAltitude",
    tags: { 
      label: "Get Altitude",
      args: "coord, overlay",
    }
  },
  { ID: 3, funcname: "enterWorld",
    tags: { label: "World" } },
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
    tags: { type: "menu", mapAerial: true, mapOSM: true } },
  { ID: 2,
    members: [
      { type: "fn", ref: 3, role: "item" },
    ],
    tags: { type: "menu", mainmenu: true } },
];
// NODES/RELATIONS END

const actions = { toggleOSM, getAltitude, enterWorld };

function getItemsFor(ctx) {
  const rel = relations.find(r => r.tags[ctx]);
  return rel ? rel.members.map(m => nodes.find(n => n.ID === m.ref).funcname) : [];
}
function getLabel(fn) {
  return nodeIndex[fn]?.tags?.label || fn;
}
function buildItems(ctx) {
  return getItemsFor(ctx)
    .map(fn => `<li role="menuitem" tabindex="-1" data-action="${fn}">${getLabel(fn)}</li>`)
    .join('');
}
function dispatch(fn, pool) {
  const node = nodeIndex[fn];
  const args = node?.tags?.args;
  const a = args ? args.split(",").map(k => pool[k.trim()]) : [];
  if (actions[fn]) actions[fn](...a);
}

// --- KEYBOARD NAV (one system, reads activeMenuEl) ---
document.addEventListener('keydown', (e) => {
  if (!activeMenuEl) return;
  const items = [...activeMenuEl.querySelectorAll('[role="menuitem"]')];
  const cur = items.indexOf(document.activeElement);
  const next = (d) => items[(cur + d + items.length) % items.length].focus();
  switch (e.key) {
    case 'ArrowDown': e.preventDefault(); next(1); break;
    case 'ArrowUp':   e.preventDefault(); next(-1); break;
    case 'Home':      e.preventDefault(); items[0].focus(); break;
    case 'End':       e.preventDefault(); items[items.length - 1].focus(); break;
    case 'Escape':    e.preventDefault();
      activeMenuEl.style.display = 'none';
      activeMenuEl.setAttribute('aria-hidden', 'true');
      activeMenuEl = null;
      break;
    case 'Enter':
    case ' ':         e.preventDefault();
      document.activeElement.click(); break;
    // case 'ArrowRight':  // TODO: navigate between menus
    // case 'ArrowLeft':   // TODO: navigate between menus
    // case 'Shift+F10':   // TODO: summon context menu
  }
});
// KEYBOARD NAV END

// --- PORTAL MENU (one element, shared by both maps) ---
const menuEl = document.createElement('div');
menuEl.className = 'contextmenu';
menuEl.style.cssText = 'position:fixed;z-index:99999;display:none;';
menuEl.setAttribute('aria-hidden', 'true');
document.body.appendChild(menuEl);

// --- SINGLE shared listeners (registered once) ---
menuEl.addEventListener('click', (e) => {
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
  if (suppressNextClick) { suppressNextClick = false; return; }
  if (activeMenuEl && !activeMenuEl.contains(e.target)) {
    activeMenuEl.style.display = 'none';
    activeMenuEl.setAttribute('aria-hidden', 'true');
    activeMenuEl = null;
  }
  const bar = document.getElementById('mainmenu');
  if (bar && bar.style.display !== 'none' && !bar.contains(e.target)) {
    bar.style.display = 'none';
  }
  allOverlays.forEach(o => {
    if (o.getPosition() && !o.getElement().contains(e.target))
      o.setPosition(undefined);
  });
});

export function mainmenu() {
  // --- autohide
  let mainmenuAutohide;
  const mainmenu = document.getElementById('mainmenu');
  mainmenu.addEventListener('pointerenter', () => {
    clearTimeout(mainmenuAutohide);
});
  mainmenu.addEventListener('pointerleave', () => {
    mainmenuAutohide = setTimeout(() => {
      mainmenu.style.display = 'none';
    }, timeout);
  });   
  document.addEventListener('pointerdown', (e) => {
    if (e.clientY < 60) {
      if (mainmenu.style.display === 'none') suppressNextClick = true;
      mainmenu.style.display = 'flex';
      clearTimeout(mainmenuAutohide);
      mainmenuAutohide = setTimeout(() => {
        mainmenu.style.display = 'none';
      }, timeout);
    }
  }, { capture: true });

  // --- dropdown
  const list = document.createElement('ul');
  list.className = 'menu';
  list.id = 'mainmenu-list';
  list.setAttribute('role', 'menu');   
  list.setAttribute('aria-hidden', 'true');
  mainmenu.appendChild(list);

  function render() {
    list.innerHTML = buildItems('mainmenu');
    list.style.display = 'block';
    list.removeAttribute('aria-hidden');
    activeMenuEl = list;
    btn.setAttribute('aria-expanded', 'true');
    list.querySelector('[tabindex]').focus();
  }

  function close() {
    list.style.display = 'none';
    list.setAttribute('aria-hidden', 'true');
    activeMenuEl = null;
    btn.setAttribute('aria-expanded', 'false');
    mainmenuAutohide = setTimeout(() => {
      mainmenu.style.display = 'none';
    }, timeout);
  }

  list.addEventListener('click', (e) => {
    const li = e.target.closest('[data-action]');
    if (!li) return;
    const fn = li.dataset.action;
    dispatch(fn, {});
    close();
  });

  const btn = document.querySelector('#mainmenu button');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'mainmenu-list');
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (suppressNextClick) { suppressNextClick = false; return; }
    if (list.style.display === 'block') close();
    else {
      closeAllMenus();
      render();
      clearTimeout(mainmenuAutohide);
    }
  });

  // announce on load
  mainmenu.style.display = 'flex';
  mainmenuAutohide = setTimeout(() => {
    mainmenu.style.display = 'none';
  }, timeout);
}
// MAIN MENU END

export function contextmenu(map) {

  const overlay = new ol.Overlay({ element: document.createElement('div') }); // <- getAltitude needs this
  overlay.getElement().classList.add('contextmenu');
  map.addOverlay(overlay);

  const idx = allOverlays.length;
  allOverlays.push(overlay);
  allPendingCoords.push(null);

  const ctx = map.getTargetElement().id;

  function renderMenu(x, y) {
    menuEl.innerHTML = `<ul role="menu">${buildItems(ctx)}</ul>`;
    menuEl.style.left = x + 'px';
    menuEl.style.top  = y + 'px';
    menuEl.style.display = 'block';
    menuEl.removeAttribute('aria-hidden');
    activeMenuEl = menuEl;
    menuEl.querySelector('[tabindex]').focus();
  }

  function onContextMenu(e) {
    e.preventDefault();
    suppressNextClick = true;
    closeAllMenus();
    allPendingCoords[idx] = e.coordinate;
    renderMenu(e.originalEvent.clientX, e.originalEvent.clientY);
  }

  map.on('contextmenu', onContextMenu);

  let pdX, pdY;
  map.on('pointerdown', (e) => {
    if (activeMenuEl) {
      activeMenuEl.style.display = 'none';
      activeMenuEl.setAttribute('aria-hidden', 'true');
      activeMenuEl = null;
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
function enterWorld() {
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
        ? `⛰️ ${r.value.toFixed(1)} m<br>${sources[i].label}`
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
