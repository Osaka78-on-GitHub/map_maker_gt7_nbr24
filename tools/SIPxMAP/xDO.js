// version:20270101_4
// codename:modprep
// changelog:why:error Uncaught (in promise) ReferenceError: allCoords is not defined at xDO.js:50:5
// changelog:how:Line 50 is the old direct write. Replace it with setCoord: `setCoord(idx, coord);`
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xDO.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/
// ref:CANONxMENU.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/NAMES/CANONxMENU.md
// footnotes below
// xDO =====
// IMPORT =====
import { basemap } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xBASEMAP.js';
// IMPORT DESTRUCTURE
const { mapOSM, mapAerial } = basemap;
// FUNCTIONS =====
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
function getAltitude(coord, overlay, idx, setCoord) {
  const [lng, lat] = ol.proj.toLonLat(coord);
  setCoord(idx, coord);
  const sources = [ {
    label: 'Open-Meteo: DEM90',
    url: `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`,
    parse: d => d.elevation[0]
  }, ];
// wip function overlayformat
  Promise.allSettled(
    sources.map(s => fetch(s.url).then(r => r.json()).then(s.parse))
  ).then(results => {
    const lines = results.map((r, i) =>
      r.status === 'fulfilled'
        ? `<span aria-hidden="true">⛰️</span> ${r.value.toFixed(1)} meters<br>${sources[i].label}`
        : `? ${sources[i].label}`
    ).join('<br>');
// wip function overlayrender
    setCoord(idx, coord);
    overlay.setPosition(coord);
    overlay.getElement().innerHTML = `<div aria-live="polite">${lines}</div>`;
    overlay.getElement().focus();
  });
}
function SIPxXXD() {
  // stub
}
// EXPORT =====
export const xDO = { 
  toggleOSM,
  getAltitude,
  SIPxXXD,
};
// END =====
/* FOOTNOTES
## SHORTHAND
CANON  other code must conform
??     im not sure
//xxx  code block edges
//wip  work in progress
//www  what im working on right now
//!!!  warning
//ddd  duplication
// ABBREVIATIONS
el         element
EL         event listener
MI         menu item
X,Y        co-ordinates
x,y,z      throwaway names
XX not xx: signifies acronym
*/
