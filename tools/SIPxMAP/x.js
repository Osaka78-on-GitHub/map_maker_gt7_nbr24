// --- context menu wip---
export function contextmenu(map) {
// --- Elevation on right-click ---
const elevationOverlay = new ol.Overlay({
  element: document.createElement('div'),
  autoPan: true
});
map.addOverlay(elevationOverlay);

map.on('contextmenu', async (e) => {
  e.preventDefualt();
  const eCoord = e.coordinate;
  const [lng, lat] = ol.proj.toLonLat(eCoord);
  elevationOverlay.setPosition(eCoord);
  elevationOverlay.getElement().innerHTML = '<div>Loading…</div>';

  const sources = [
    { label: 'Open-Meteo: DEM90',    url: `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`, parse: d => d.elevation[0] },
  ];

  const results = await Promise.allSettled(
    sources.map(s => fetch(s.url).then(r => r.json()).then(s.parse))
  );

  const lines = results.map((r, i) =>
    r.status === 'fulfilled'
      ? `⛰️ ${r.value.toFixed(1)} m — ${sources[i].label}`
      : `? ${sources[i].label}`
  ).join('<br>');

  elevationOverlay.getElement().innerHTML = `<div>${lines}</div>`;

  setTimeout(() => { elevationOverlay.setPosition(undefined); }, 5000);
});
}
