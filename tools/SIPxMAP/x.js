export function contextmenu(map) {
  const overlay = new ol.Overlay({
    element: document.createElement('div'),
  });
  overlay.getElement().classList.add('contextmenu');
  map.addOverlay(overlay);

  let pendingCoord = null;
  let dismissTimer = null;

  // ═══════════════════════════════════════
  // ENGINE — set once, never touches again
  // ═══════════════════════════════════════

  function scheduleDismiss(ms) {
    clearTimeout(dismissTimer);
    dismissTimer = setTimeout(() => {
      overlay.setPosition(undefined);
      pendingCoord = null;
    }, ms);
  }

  function showOverlay(coord, html, autoDismissMs) {
    clearTimeout(dismissTimer);
    pendingCoord = coord;
    overlay.setPosition(coord);
    overlay.getElement().innerHTML = html;
    if (autoDismissMs) scheduleDismiss(autoDismissMs);
  }

  function renderMenu() {
    const html = `
      <ul role="menu">
        ${items.map(i => `<li role="menuitem" data-action="${i.action}">${i.label}</li>`).join('')}
      </ul>
    `;
    showOverlay(pendingCoord, html);
  }

  function onContextMenu(e) {
    e.preventDefault();
    pendingCoord = e.coordinate;
    renderMenu();
  }

  function onMenuClick(e) {
    const item = e.target.closest('[data-action]');
    if (!item || !pendingCoord) return;
    const fn = actions[item.dataset.action];
    if (fn) fn(pendingCoord);
  }

  function onMapClick() {
    if (overlay.getPosition()) scheduleDismiss(3000);
  }

  function onMouseLeave() {
    scheduleDismiss(5000);
  }

  function onMouseEnter() {
    clearTimeout(dismissTimer);
  }

  // Wire up
  map.on('contextmenu', onContextMenu);
  map.on('click', onMapClick);
  overlay.getElement().addEventListener('click', onMenuClick);
  overlay.getElement().addEventListener('mouseleave', onMouseLeave);
  overlay.getElement().addEventListener('mouseenter', onMouseEnter);

  // ═══════════════════════════════════════
  // MENU — swap this to change content
  // ═══════════════════════════════════════

  const items = [
    { action: 'elevation', label: 'Elevation' },
    // { action: 'terrain', label: 'Terrain' },
    // { action: 'hydrology', label: 'Hydrology' },
  ];

  const actions = {
    elevation: doElevation,
    // terrain: doTerrain,
    // hydrology: doHydrology,
  };

  // ═══════════════════════════════════════
  // ACTIONS — one function per item
  // ═══════════════════════════════════════

  function doElevation(coord) {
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

      showOverlay(pendingCoord, `<div>${lines}</div>`, 8000);
    }

    Promise.allSettled(
      sources.map(s => fetch(s.url).then(r => r.json()).then(s.parse))
    ).then(onFetchDone);
  }

  // function doTerrain(coord) { ... }
  // function doHydrology(coord) { ... }
}   
