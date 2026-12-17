// MAIN MENU START
import { mapOSM, mapAerial } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xBASEMAP.js';


export function mainmenu() {

// --- autohide mainmenu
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
  
}
// MAIN MENU END

export function contextmenu(map) {
  // --------------------
  // SET STRUCTURE
  const overlay = new ol.Overlay({
    element: document.createElement('div'),
  });
  overlay.getElement().classList.add('contextmenu');
  map.addOverlay(overlay);

  // --------------------
  // SET COMMON VARIABLES

  const ctx = map.getTargetElement().id;
  let pendingCoord = null;
  let dismissTimer = null;
  let suppressNextClick = false;
  let filteredItems = [];
  const DTOms = 3000;

  // --------------------
  // CONTEXT MENU LUT
  // [context(s), func, label]
  const items = [
[['mapAerial', 'mapOSM'], toggleOSM, 'OSM'],
[['mapAerial', 'mapOSM'], getAltitude, 'Get Altitude'],
  ];

  // --------------------
  // ENGINE

  function matches(i) {
    const tags = Array.isArray(i[0]) ? i[0] : [i[0]];
    return tags.includes(ctx);
  }

  function scheduleDismiss(ms) {
    clearTimeout(dismissTimer);
    dismissTimer = setTimeout(() => {
      overlay.setPosition(undefined);
      pendingCoord = null;
    }, ms);
  }

  function showOverlay(coord, html) {
    clearTimeout(dismissTimer);
    pendingCoord = coord;
    overlay.setPosition(coord);
    overlay.getElement().innerHTML = html;
  }

  function renderMenu() {
    filteredItems = items.filter(matches);
    const html = `
      <ul role="menu">
        ${filteredItems.map((i, idx) => `<li role="menuitem" data-action="${idx}">${i[2]}</li>`).join('')}
      </ul>
    `;
    showOverlay(pendingCoord, html);
  }

  function onContextMenu(e) {
    e.preventDefault();
    suppressNextClick = true;
    pendingCoord = e.coordinate;
    renderMenu();
  }

  function onMenuClick(e) {
    const el = e.target.closest('[data-action]');
    if (!el || !pendingCoord) return;
    const idx = +el.dataset.action;
    if (filteredItems[idx]) filteredItems[idx][1](pendingCoord);
  }

  function onMapClick() {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    if (overlay.getPosition()) scheduleDismiss(DTOms);
  }

  function onMouseLeave() {
    scheduleDismiss(DTOms);
  }

  function onMouseEnter() {
    clearTimeout(dismissTimer);
  }

  map.on('contextmenu', onContextMenu);
  map.on('click', onMapClick);
  overlay.getElement().addEventListener('click', onMenuClick);
  overlay.getElement().addEventListener('mouseleave', onMouseLeave);
  overlay.getElement().addEventListener('mouseenter', onMouseEnter);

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

      showOverlay(pendingCoord, `<div>${lines}</div>`);
    }

    Promise.allSettled(
      sources.map(s => fetch(s.url).then(r => r.json()).then(s.parse))
    ).then(onFetchDone);
  }
}   

// END CONTEXTMENU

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
