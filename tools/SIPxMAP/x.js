// version:20261220_15
// codename:lutlock
// changelog:osaka tooltip show logic
// changelog:brave base show logic off final context menu position, not click position
// note:show and hide are too generic for funcnames now
// note:may as well do titles on things to get the free fall back
// note:csssoapfix
// location:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/x.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/

// MAIN MENU START
import { mapOSM, mapAerial } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xBASEMAP.js';

// --- SHARED MENU STATE ---
let allOverlays = [];
let allPendingCoords = [];
let activeMenu = null;
let suppressNextClick = false;
const timeout = 34000

function closeAllMenus() {
  allOverlays.forEach(o => o.setPosition(undefined));
  allPendingCoords.fill(null);
  if (activeMenu) {
    activeMenu.style.display = 'none';
    activeMenu.inert = true;
    activeMenu = null;
  }
  const list = document.querySelector('#mainmenulist');
  if (list) list.style.display = 'none';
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
      tooltip: "Toggle OSM.",
      info: "Split screen with OpenStreetMap and Aerial basemaps.",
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

//xxx
function show(li) {
  if (activeTip) { activeTip.style.visibility = 'hidden'; activeTip = null; }
  const tipId = li.getAttribute('aria-describedby');
  if (!tipId) return;
  const tip = container.querySelector('#' + tipId);
  if (!tip) return;

  const r  = li.getBoundingClientRect();
  const cr = container.getBoundingClientRect();

  // Tentatively place to the right so the browser lays it out in that context
  tip.style.left = (cr.width + 4) + 'px';
  tip.style.top  = '0px';
  tip.style.visibility = 'hidden'; // still in DOM, still laid out

  const tw = tip.offsetWidth;
  const th = tip.offsetHeight;

  const fitsRight = cr.right + 4 + tw <= window.innerWidth;
  const x = fitsRight ? cr.width + 4 : -tw - 4;

  let y = r.top - cr.top;
  if (cr.top + y + th > window.innerHeight) {
    y = r.top - cr.top - th;
  }

  tip.style.left = x + 'px';
  tip.style.top  = y + 'px';
  tip.style.visibility = 'visible';
  activeTip = tip;
}   
//xxx   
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
  if (e.key === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey && !activeMenu) {
    const bar = document.getElementById('mainmenu');
    if (bar.style.display === 'none') {
      bar.style.display = 'flex';
      return;
    }
  }
  if (!activeMenu) return;
  const items = [...activeMenu.querySelectorAll('[role="menuitem"]')];
  const cur = items.indexOf(document.activeElement);
  const next = (d) => items[(cur + d + items.length) % items.length].focus();
  switch (e.key) {
    case 'ArrowDown': e.preventDefault(); next(1); break;
    case 'ArrowUp':   e.preventDefault(); next(-1); break;
    case 'Home':      e.preventDefault(); items[0].focus(); break;
    case 'End':       e.preventDefault(); items[items.length - 1].focus(); break;
    case 'Escape':    e.preventDefault();
      activeMenu.style.display = 'none';
      activeMenu.inert = true;
      activeMenu = null;
      break;
    case 'Enter':
    case ' ':         e.preventDefault();
      document.activeElement.click(); break;
    // case 'ArrowRight':  // TODO: navigate between menus
    // case 'ArrowLeft':   // TODO: navigate between menus
  }
  // APG Menu typeahead
  if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const letter = e.key.toLowerCase();
    const match = items.find(el => el.textContent.toLowerCase().startsWith(letter));
    if (match) { e.preventDefault(); match.focus(); }
  }
}
document.addEventListener('keydown', keyboardnavigation);
// KEYBOARD NAV END   

// --- PORTAL MENU (one element, shared by both maps) ---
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
  if (suppressNextClick) { suppressNextClick = false; return; }
  if (activeMenu && !activeMenu.contains(e.target)) {
    activeMenu.style.display = 'none';
    activeMenu.inert = true;
    activeMenu = null;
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
  let mnMenuAutohide;
  const mnMenu = document.getElementById('mainmenu');
  mnMenu.addEventListener('pointerenter', () => {
    clearTimeout(mnMenuAutohide);
});
  mnMenu.addEventListener('pointerleave', () => {
    mnMenuAutohide = setTimeout(() => {
      mnMenu.style.display = 'none';
    }, timeout);
  });   
  document.addEventListener('pointerdown', (e) => {
    if (e.clientY < 60) {
      if (mnMenu.style.display === 'none') suppressNextClick = true;
      mnMenu.style.display = 'flex';
      clearTimeout(mnMenuAutohide);
      mnMenuAutohide = setTimeout(() => {
        mnMenu.style.display = 'none';
      }, timeout);
    }
  }, { capture: true });

  // --- dropdown
  const list = document.createElement('ul');
  list.id = 'mainmenulist';
  list.setAttribute('role', 'menu');
  list.setAttribute('aria-orientation', 'vertical');
  list.inert = true;
  mnMenu.appendChild(list);
  initTips(mnMenu);

  function renderMnMenu() {
    list.innerHTML = buildItems('mainmenu');
    mnMenu.insertAdjacentHTML('beforeend', buildTips('mainmenu'));
    list.style.display = 'block';
    list.inert = false;
    activeMenu = list;
    btn.setAttribute('aria-expanded', 'true');
    list.querySelector('[tabindex]').focus();
  }

  function close() {
    list.style.display = 'none';
    list.inert = true;
    activeMenu = null;
    btn.setAttribute('aria-expanded', 'false');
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

  const btn = document.querySelector('#mainmenu button');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'mainmenulist');
  btn.setAttribute('aria-haspopup', 'true');
  btn.setAttribute('aria-keyshortcuts', 'M');
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (suppressNextClick) { suppressNextClick = false; return; }
    if (list.style.display === 'block') close();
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

export function contextmenu(map) {

  const overlay = new ol.Overlay({ element: document.createElement('div') }); // <- getAltitude needs this
  overlay.getElement().classList.add('overlay');
  map.addOverlay(overlay);

  const idx = allOverlays.length;
  allOverlays.push(overlay);
  allPendingCoords.push(null);

  const ctx = map.getTargetElement().id;

function renderCxMenu(x, y) {
  cxMenu.innerHTML = `<ul role="menu" aria-orientation="vertical">${buildItems(ctx)}</ul>${buildTips(ctx)}`;

  cxMenu.style.display = 'block';
  fitViewport(cxMenu, x, y);

  cxMenu.inert = false;
  activeMenu = cxMenu;
  cxMenu.querySelector('[tabindex]').focus();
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
