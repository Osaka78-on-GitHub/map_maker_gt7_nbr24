overlay.getElement().addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (!btn || !pendingCoord) return;

  const [lng, lat] = ol.proj.toLonLat(pendingCoord);


  const sources = [
    { label: 'Open-Meteo: DEM90', url: `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`, parse: d => d.elevation[0] },
  ];

  const results = await Promise.allSettled(
    sources.map(s => fetch(s.url).then(r => r.json()).then(s.parse))
  );

  const lines = results.map((r, i) =>
    r.status === 'fulfilled'
      ? `⛰️ ${r.value.toFixed(1)} m — ${sources[i].label}`
      : `? ${sources[i].label}`
  ).join('<br>');

  overlay.getElement().innerHTML = `<div>${lines}</div>`;
  pendingCoord = null;
  setTimeout(() => { overlay.setPosition(undefined); }, 5000);
});   
