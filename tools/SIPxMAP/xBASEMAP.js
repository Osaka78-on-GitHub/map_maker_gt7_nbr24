// version:20261225_7
// codename:vivaldihitlist
// changelog:removed hitlist as it was done for now, mapOSM and mapAerial have been on the tabindex 0 for a while now, id call that test pass. you can tab to the maps, and get free pan and zoom. very nice
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xBASEMAP.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/



// --- Setup ---
const params = new URLSearchParams(window.location.search);
const center = ol.proj.fromLonLat([6.94309, 50.33323]);
const zoom = 15;
const STORAGE_KEY = 'nbr_map_data';

// --- Map 1: OSM ---
const attributionOSM = new ol.control.Attribution({
  collapsible: false,
});
export const mapOSM = new ol.Map({
  target: 'mapOSM',
  view: new ol.View({ center, zoom, maxZoom: 24 }),
  layers: [
    new ol.layer.Tile({ source: new ol.source.OSM({ maxZoom: 24 }) }),
  ],
  controls: ol.control.defaults.defaults({ zoom: false, attribution: false }).extend([attributionOSM]),
});

// --- Map 2: WMS aerial ---
const attributionNBR = new ol.control.Attribution({
  collapsible: false,
  attributions: '© RLP DOP20, dl-de/by-2-0.',
});
export const mapAerial = new ol.Map({
  target: 'mapAerial',
  view: new ol.View({ center, zoom, maxZoom: 24 }),
  layers: [
    new ol.layer.Tile({
      source: new ol.source.TileWMS({
        url: 'https://geo4.service24.rlp.de/wms/rp_dop20.fcgi',
        params: { LAYERS: 'rp_dop20', FORMAT: 'image/jpeg' },
        serverType: 'geoserver',
        crossOrigin: 'anonymous',
        maxZoom: 24,
      })
    }),
  ],
  controls: ol.control.defaults.defaults({ zoom: false, attribution: false }).extend([attributionNBR]),
});
document.getElementById('mapOSM').querySelector('.ol-viewport').tabIndex = 0;
document.getElementById('mapAerial').querySelector('.ol-viewport').tabIndex = 0;


// --- Sync ---
let mapLOCK = false;
function mapSYNC(from, to) {
  if (mapLOCK) return;
  if (to.getTargetElement().style.display === 'none') return;
  mapLOCK = true;
  const view = from.getView();
  to.getView().setCenter(view.getCenter());
  to.getView().setZoom(view.getZoom());
  mapLOCK = false;
}
mapOSM.on('moveend', () => mapSYNC(mapOSM, mapAerial));
mapAerial.on('moveend', () => mapSYNC(mapAerial, mapOSM));   


/* END GOAL
// EXPORT
export const basemap = { mapOSM, mapAerial }; <- or whatever

so on the other end i can do
import { basemap } from '...xBASEMAP.js';
instead of
import { mapOSM, mapAerial } from '...xBASEMAP.js';
*/
