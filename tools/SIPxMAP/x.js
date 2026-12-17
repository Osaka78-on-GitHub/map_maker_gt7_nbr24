// MAIN MENU START
import { mapOSM, mapAerial } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xBASEMAP.js';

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
  mainmenu.appendChild(list);

  // LUT: [label, func, contexts]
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
    else render();
  });

  document.addEventListener('click', (e) => {
    if (!list.contains(e.target) && list.style.display === 'block') close();
  });
}
// MAIN MENU END

function enterWorld() {
  // stub — will be replaced
}

// =====================
// CONTEXTMENU — one shared system
// =====================

const ctxOverlays = {};
let activeOverlay = null;
let activeCtx = null;
let pendingCoord = null;
let suppressNextClick = false;
let filteredItems = [];

// LUT: [label, func, contexts]
const ctxItems = [
  ['Toggle OSM',   toggleOSM,   ['mapAerial', 'mapOSM']],
  ['Get Altitude', getAltitude, ['mapAerial', 'mapOSM']],
];

function ctxClose() {
  for (const id in ctxOverlays) {
    ctxOverlays[id].setPosition(undefined);
  }
  activeOverlay = null;
  activeCtx = null;
  pendingCoord = null;
}

function ctxMatches(i) {
  const tags = Array.isArray(i[2]) ? i[2] : [i[2]];
  return tags.includes(activeCtx);
}

function ctxRender() {
  filteredItems = ctxItems.filter(ctxMatches);
  const html = `
    <ul role="menu">
      ${filteredItems.map((i, idx) => `<li role="menuitem" data-action="${idx}">${i[0]}</li>`).join('')}
    </ul>
  `;
  pendingCoord = activeOverlay ? pendingCoord : null;
  activeOverlay.setPosition(pendingCoord);
  activeOverlay.getElement().innerHTML = html;
}

// One document listener for all maps — added once
document.addEventListener('click', (e) => {
  if (suppressNextClick) {
    suppressNextClick = false;
    return;
  }
  if (activeOverlay && !activeOverlay.getElement().contains(e.target)) ctxClose();
});
document.addEventListener('contextmenu', (e) => {
  if (activeOverlay && !activeOverlay.getElement().contains(e.target)) ctxClose();
});

export function contextmenu(map) {
  const ctx = map.getTargetElement().id;
  const overlay = new ol.Overlay({ element: document.createElement('div') });
  overlay.getElement().classList.add('contextmenu');
  map.addOverlay(overlay);
  ctxOverlays[ctx] = overlay;

  map.on('contextmenu', (e) => {
    e.preventDefault();
    ctxClose();
    suppressNextClick = true;
    activeOverlay = overlay;
    activeCtx = ctx;
    pendingCoord = e.coordinate;
    ctxRender();
  });

  overlay.getElement().addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !pendingCoord) return;
    const idx = +el.dataset.action;
    if (filteredItems[idx]) filteredItems[idx][1](pendingCoord);
    ctxClose();
  });
}

// --------------------
// ACTIONS

function getAltitude(coord) {
  const [lng, lat] = ol.proj.toLonLat(coord);

  const sources = [
    { label: 'Open-Meteo: DEM90', url: `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`, parse: d => d.elevation[0] },
  ];

  function onFetchDone(results) {
    const lines = results.map((r, i) =>
      r.status === 'fulfilled'
        ? `⛰️ ${r.value.toFixed(1)} m<br>${sources[i].label}`
        : `? ${sources[i].label}`
    ).join('<br>');

    activeOverlay.setPosition(coord);
    activeOverlay.getElement().innerHTML = `<div>${lines}</div>`;
  }

  Promise.allSettled(
    sources.map(s => fetch(s.url).then(r => r.json()).then(s.parse))
  ).then(onFetchDone);
}

// --- OSM toggle ---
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
