export function contextmenu(map) {
  const elevationOverlay = new ol.Overlay({
    element: document.createElement('div'),
  });
  elevationOverlay.getElement().classList.add('ctx-menu');
  map.addOverlay(elevationOverlay);

  let pendingCoord = null;

  map.on('contextmenu', (e) => {
    e.preventDefault();
    pendingCoord = e.coordinate;
    elevationOverlay.setPosition(e.coordinate);
    elevationOverlay.getElement().innerHTML = '<div>Click to get elevation</div>';
  });

  map.on('singleclick', async (e) => {
    if (!pendingCoord) return;
    const [lng, lat] = ol.proj.toLonLat(pendingCoord);
    elevationOverlay.getElement().innerHTML = '<div>Loading…</div>';

    const res = await fetch(
      `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`
    ).then(r => r.json());

    elevationOverlay.getElement().innerHTML = `<div>⛰️ ${res.elevation[0].toFixed(1)} m</div>`;
    pendingCoord = null;
    setTimeout(() => { elevationOverlay.setPosition(undefined); }, 5000);
  });
}   
