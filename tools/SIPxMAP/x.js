export function contextmenu(map) {
  const overlay = new ol.Overlay({
    element: document.createElement('div'),
  });
  overlay.getElement().classList.add('contextmenu');
  map.addOverlay(overlay);

  let pendingCoord = null;
  let dismissTimer = null;
  
  function scheduleDismiss(ms) {
    clearTimeout(dismissTimer);
    dismissTimer = setTimeout(() => {
      overlay.setPosition(undefined);
      pendingCoord = null;
    }, ms);
  }
  
  overlay.getElement().addEventListener('mouseleave', () => {
    scheduleDismiss(5000);
  });
  
  overlay.getElement().addEventListener('mouseenter', () => {
    clearTimeout(dismissTimer);
  });
  
  map.on('contextmenu', (e) => {
    e.preventDefault();
    clearTimeout(dismissTimer);
    pendingCoord = e.coordinate;
    overlay.setPosition(e.coordinate);
    overlay.getElement().innerHTML = `
      <ul role="menu">
        <li role="menuitem" data-action="elevation">Elevation</li>
      </ul>
    `;
  });

  overlay.getElement().addEventListener('click', async (e) => {
    const item = e.target.closest('[data-action]');
    if (!item || !pendingCoord) return;
    clearTimeout(dismissTimer);
    
    const [lng, lat] = ol.proj.toLonLat(pendingCoord);

    const sources = [
      { label: 'Open-Meteo: DEM90', url: `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`, parse: d => d.elevation[0] },
    ];

    const results = await Promise.allSettled(
      sources.map(s => fetch(s.url).then(r => r.json()).then(s.parse))
    );

    const lines = results.map((r, i) =>
      r.status === 'fulfilled'
        ? `⛰️ ${r.value.toFixed(1)} m<br>${sources[i].label}`
        : `? ${sources[i].label}`
    ).join('<br>');

    overlay.getElement().innerHTML = `<div>${lines}</div>`;
    pendingCoord = null;
  });

  map.on('click', () => {
    if (pendingCoord) {
      if (pendingCoord) scheduleDismiss(3000); 
    }
  });
}   
