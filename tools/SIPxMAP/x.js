// MAIN MENU START
import { mapOSM, mapAerial } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tool// MAIN MENU START
import { mapOSM, mapAerial } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xBASEMAP.js';

// --- SHARED MENU STATE ---
let allOverlays = [];
let allPendingCoords = [];
let activeMenuEl = null;
let suppressNextClick = false;

function closeAllMenus() {
  allOverlays.forEach(o => o.setPosition(undefined));
  allPendingCoords.fill(null);
  if (activeMenuEl) {
    activeMenuEl.style.display = 'none';
    activeMenuEl = null;
  }
  const list = document.querySelector('#mainmenu .menu');
  if (list) list.style.display = 'none';
}

// --- PORTAL MENU (one element, shared by both maps) ---
const menuEl = document.createElement('div');
menuEl.className = 'contextmenu';
menuEl.style.cssText = 'position:fixed;z-index:99999;display:none;';
document.body.appendChild(menuEl);

// --- SINGLE shared listeners (registered once) ---
menuEl.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const idx = +el.dataset.action;
  for (let i = 0; i < allOverlays.length; i++) {
    if (allPendingCoords[i] !== null) {
      const coord = allPendingCoords[i];
      const overlay = allOverlays[i];
      const filtered = overlay._filteredItems;
      if (filtered[idx]) filtered[idx][1](coord);
      closeAllMenus();
      return;
    }
  }
});

document.addEventListener('click', (e) => {
  if (suppressNextClick) { suppressNextClick = false; return; }
  if (activeMenuEl && !activeMenuEl.contains(e.target)) closeAllMenus();
  allOverlays.forEach(o => {
    if (o.getPosition() && !o.getElement().contains(e.target))
      o.setPosition(undefined);
  });
});

export function mainmenu() {
  // --- autohide
  let mainmenuAutohide;
  const mainmenu = document.getElementById('mainmenu');

  document.addEventListener('pointerdown', (e) => {
    if (e.clientY < 60) {
      mainmenu.style.display = 'flex';
      clearTimeout(mainmenuAutohide);
      mainmenuAutohide = setTimeout(() => {
        mainmenu.style.display = 'none';
      }, 8000);
    }
  }, { capture: true });

  // --- dropdown
  const list = document.createElement('ul');
  list.className = 'menu';
  mainmenu.appendChild(list);

  const items = [
    ['World', enterWorld, ['mainmenu']],
  ];

  let filteredItems = [];

  function matches(i) {
    const tags = Array.isArray(i[2]) ? i[2] : [i[2]];
    return tags.includes('mainmenu');
  }

  function render() {
    filteredItems = items.filter(matches);
    list.innerHTML = filteredItems
      .map((i, idx) => `<li role="menuitem" data-action="${idx}">${i[0]}</li>`)
      .join('');
    list.style.display = 'block';
  }

  function close() {
    list.style.display = 'none';
  }

  list.addEventListener('click', (e) => {
    const li = e.target.closest('[data-action]');
    if (!li) return;
    const idx = +li.dataset.action;
    if (filteredItems[idx]) filteredItems[idx][1]();
    close();
  });

  const btn = document.querySelector('#mainmenu button');
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (list.style.display === 'block') close();
    else {
      closeAllMenus();
      render();
    }
  });
}
// MAIN MENU END

function enterWorld() {
  // stub
}

export function contextmenu(map) {
  // --- altitude result still uses ol.Overlay (tracks map coord) ---
  const overlay = new ol.Overlay({ element: document.createElement('div') });
  overlay.getElement().classList.add('contextmenu');
  map.addOverlay(overlay);

  const idx = allOverlays.length;
  allOverlays.push(overlay);
  allPendingCoords.push(null);

  const ctx = map.getTargetElement().id;

  const items = [
    ['Toggle OSM',   toggleOSM,   ['mapAerial', 'mapOSM']],
    ['Get Altitude', getAltitude, ['mapAerial', 'mapOSM']],
  ];

  function matches(i) {
    const tags = Array.isArray(i[2]) ? i[2] : [i[2]];
    return tags.includes(ctx);
  }

  function showResult(coord, html) {
    allPendingCoords[idx] = coord;
    overlay.setPosition(coord);
    overlay.getElement().innerHTML = html;
  }

  function renderMenu(x, y) {
    const filtered = items.filter(matches);
    overlay._filteredItems = filtered;   // ← stored for shared click handler
    menuEl.innerHTML = `
      <ul role="menu">
        ${filtered.map((i, idx) => `<li role="menuitem" data-action="${idx}">${i[0]}</li>`).join('')}
      </ul>
    `;
    menuEl.style.left = x + 'px';
    menuEl.style.top  = y + 'px';
    menuEl.style.display = 'block';
    activeMenuEl = menuEl;
  }

  function onContextMenu(e) {
    e.preventDefault();
    suppressNextClick = true;
    closeAllMenus();
    allPendingCoords[idx] = e.coordinate;
    renderMenu(e.originalEvent.clientX, e.originalEvent.clientY);
  }

  map.on('contextmenu', onContextMenu);

  // --- ACTIONS ---
  function getAltitude(coord) {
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
      showResult(coord, `<div>${lines}</div>`);
    });
  }
}

// END CONTEXTMENU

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
}s/SIPxMAP/xBASEMAP.js';

// --- SHARED MENU STATE ---
let allOverlays = [];
let allPendingCoords = [];
let activeMenuEl = null;
let suppressNextClick = false;

function closeAllMenus() {
  allOverlays.forEach(o => o.setPosition(undefined));
  allPendingCoords.fill(null);
  if (activeMenuEl) {
    activeMenuEl.style.display = 'none';
    activeMenuEl = null;
  }
  const list = document.querySelector('#mainmenu .menu');
  if (list) list.style.display = 'none';
}

// --- PORTAL MENU (one element, shared by both maps) ---
const menuEl = document.createElement('div');
menuEl.className = 'contextmenu';
menuEl.style.cssText = 'position:fixed;z-index:99999;display:none;';
document.body.appendChild(menuEl);

// --- SINGLE shared listeners (registered once) ---
menuEl.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const idx = +el.dataset.action;
  for (let i = 0; i < allOverlays.length; i++) {
    if (allPendingCoords[i] !== null) {
      const coord = allPendingCoords[i];
      const overlay = allOverlays[i];
      const filtered = overlay._filteredItems;
      if (filtered[idx]) filtered[idx][1](coord);
      closeAllMenus();
      return;
    }
  }
});

document.addEventListener('click', (e) => {
  if (suppressNextClick) { suppressNextClick = false; return; }
  if (activeMenuEl && !activeMenuEl.contains(e.target)) closeAllMenus();
  allOverlays.forEach(o => {
    if (o.getPosition() && !o.getElement().contains(e.target))
      o.setPosition(undefined);
  });
});

export function mainmenu() {
  // --- autohide
  let mainmenuAutohide;
  const mainmenu = document.getElementById('mainmenu');

  document.addEventListener('pointerdown', (e) => {
    if (e.clientY < 60) {
      mainmenu.style.display = 'flex';
      clearTimeout(mainmenuAutohide);
      mainmenuAutohide = setTimeout(() => {
        mainmenu.style.display = 'none';
      }, 8000);
    }
  }, { capture: true });

  // --- dropdown
  const list = document.createElement('ul');
  list.className = 'menu';
  mainmenu.appendChild(list);

  const items = [
    ['World', enterWorld, ['mainmenu']],
  ];

  let filteredItems = [];

  function matches(i) {
    const tags = Array.isArray(i[2]) ? i[2] : [i[2]];
    return tags.includes('mainmenu');
  }

  function render() {
    filteredItems = items.filter(matches);
    list.innerHTML = filteredItems
      .map((i, idx) => `<li role="menuitem" data-action="${idx}">${i[0]}</li>`)
      .join('');
    list.style.display = 'block';
  }

  function close() {
    list.style.display = 'none';
  }

  list.addEventListener('click', (e) => {
    const li = e.target.closest('[data-action]');
    if (!li) return;
    const idx = +li.dataset.action;
    if (filteredItems[idx]) filteredItems[idx][1]();
    close();
  });

  const btn = document.querySelector('#mainmenu button');
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (list.style.display === 'block') close();
    else {
      closeAllMenus();
      render();
    }
  });
}
// MAIN MENU END

function enterWorld() {
  // stub
}

export function contextmenu(map) {
  // --- altitude result still uses ol.Overlay (tracks map coord) ---
  const overlay = new ol.Overlay({ element: document.createElement('div') });
  overlay.getElement().classList.add('contextmenu');
  map.addOverlay(overlay);

  const idx = allOverlays.length;
  allOverlays.push(overlay);
  allPendingCoords.push(null);

  const ctx = map.getTargetElement().id;

  const items = [
    ['Toggle OSM',   toggleOSM,   ['mapAerial', 'mapOSM']],
    ['Get Altitude', getAltitude, ['mapAerial', 'mapOSM']],
  ];

  function matches(i) {
    const tags = Array.isArray(i[2]) ? i[2] : [i[2]];
    return tags.includes(ctx);
  }

  function showResult(coord, html) {
    allPendingCoords[idx] = coord;
    overlay.setPosition(coord);
    overlay.getElement().innerHTML = html;
  }

  function renderMenu(x, y) {
    const filtered = items.filter(matches);
    overlay._filteredItems = filtered;   // ← stored for shared click handler
    menuEl.innerHTML = `
      <ul role="menu">
        ${filtered.map((i, idx) => `<li role="menuitem" data-action="${idx}">${i[0]}</li>`).join('')}
      </ul>
    `;
    menuEl.style.left = x + 'px';
    menuEl.style.top  = y + 'px';
    menuEl.style.display = 'block';
    activeMenuEl = menuEl;
  }

  function onContextMenu(e) {
    e.preventDefault();
    suppressNextClick = true;
    closeAllMenus();
    allPendingCoords[idx] = e.coordinate;
    renderMenu(e.originalEvent.clientX, e.originalEvent.clientY);
  }

  map.on('contextmenu', onContextMenu);

  // --- ACTIONS ---
  function getAltitude(coord) {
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
      showResult(coord, `<div>${lines}</div>`);
    });
  }
}

// END CONTEXTMENU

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
