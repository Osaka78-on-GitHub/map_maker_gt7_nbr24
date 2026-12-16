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

  let pendingCoord = null;
  let dismissTimer = null;
  let suppressNextClick = false;
  const DTOms = 3000; // Default timeout ms

  // --------------------
  // ENGINE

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
    const html = `
      <ul role="menu">
        ${items.map((i, idx) => `<li role="menuitem" data-action="${idx}">${i[1]}</li>`).join('')}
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
    if (items[idx]) items[idx][0](pendingCoord);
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
  // MENU context menu items

  // items is key value pair: funcname, menu item
  const items = [
    [ getAltitude, 'Get Altitude' ],
  ];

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
