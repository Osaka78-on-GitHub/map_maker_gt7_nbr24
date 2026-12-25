// version:20261225_4
// codename:vivaldihitlist
// changelog:switch off basemap focus workaround develop
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xBASEMAP.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/

/* HITLIST 20261221
1.  No control surface — xMENUS cannot reconfigure maps
2.  Foundation: needs function/instance/namespace pattern
    for 40+ basemaps (currently 2 consts, no factory)
3.  Sync only wired for mapOSM↔mapAerial — no generic
    sync for future basemaps
4.  Add OSM and Aerial basemaps to the tabindex 0
*/   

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
// ---Focus Paint workaround ---
function basemapFocus() {
  document.querySelectorAll('.basemap').forEach(el => {
    el.style.boxSizing = 'border-box';
    el.style.overflow = 'hidden';
    el.addEventListener('focusin', () => {
      el.style.padding = '3px';
    });
    el.addEventListener('focusout', () => {
      el.style.padding = '';
    });
  });
}
//basemapFocus();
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
