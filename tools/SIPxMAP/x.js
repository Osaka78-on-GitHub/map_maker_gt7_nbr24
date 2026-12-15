export function contextmenu(map) {
  const overlay = new ol.Overlay({ element: document.createElement('div') });
  overlay.getElement().classList.add('ctx-menu');
  map.addOverlay(overlay);

  let pendingCoord = null;

  map.on('contextmenu', (e) => {
    e.preventDefault();
    pendingCoord = e.coordinate;
    overlay.setPosition(e.coordinate);
    overlay.getElement().innerHTML = '<div><button data-action="elevation">Elevation</button></div>';
  });

  overlay.getElement().addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn || !pendingCoord) return;

    const [lng, lat] = ol.proj.toLonLat(pendingCoord);
    overlay.getElement().innerHTML = '<div>Loading…</div>';

    const res = await fetch(
      `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`
    ).then(r => r.json());

    overlay.getElement().innerHTML = `<div>⛰️ ${res.elevation[0].toFixed(1)} m</div>`;
    pendingCoord = null;
    setTimeout(() => { overlay.setPosition(undefined); }, 5000);
  });

  map.on('click', () => {
    if (pendingCoord) {
      pendingCoord = null;
      overlay.setPosition(undefined);
    }
  });
}   
