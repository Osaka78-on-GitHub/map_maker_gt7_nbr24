// version:20261231_3
// codename:modprep
// changelog:trackpool added and it is a machine that reads the lut and splits the kv pairs into what xMENU needs
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xTRACKS.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/
// footnotes below
import { mapAerial } from 'https://osaka78-on-github.github.io/map_maker_gt7_nbr24/tools/SIPxMAP/xBASEMAP.js';
const LUT_track_coords = {
  NBR24: {
    "BL": [ 6.918377678762595, 50.321462286836520 ],
    "TR": [ 7.007043839611290, 50.381951103066484 ],
  },
  // suzuka goes here next
}
const trackpool = {};
Object.keys(LUT_track_coords).forEach(k => {
  trackpool[k] = () => setTrack(k);
});
function setTrack(map, id) {
  const t = LUT_track_coords[id];
  const bl = ol.proj.fromLonLat(t.BL);
  const tr = ol.proj.fromLonLat(t.TR);
  const extent = [bl[0], bl[1], tr[0], tr[1]];
  map.getView().fit(extent, { padding: [0, 0, 0, 0] });
}
setTrack(mapAerial, 'NBR24');
function getViewportLONLAT(map) {
  const ext = mapAerial.getView().calculateExtent(mapAerial.getSize());
  return {
    BL: ol.proj.toLonLat([ext[0], ext[1]]),
    TR: ol.proj.toLonLat([ext[2], ext[3]]),
  };
}
window.getViewportLONLAT = getViewportLONLAT;
// in console enter 'getViewportLONLAT()' <- this is bad it needs to be a tool.
export const tracks = {
  setTrack,
  LUT_track_coords,
  trackpool,
};
