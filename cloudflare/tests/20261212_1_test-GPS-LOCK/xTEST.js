const _locked = new Map();
export function LOCKdga(SIP_decoded, label) {
  //console.log(label, SIP_decoded.onTrack, _locked.get(label));   
  if (!SIP_decoded.onTrack) {
    _locked.set(label, false); return; }
  if (_locked.get(label)) return;
  const LOCK = [
    [ 0.130, "nbr24"    ],
    [ 0.339, "suzuka"   ],
    [ 0.707, "tsukuba"  ],
    [ 0.751, "nbrNords" ],
    [ 0.309, "daytona"  ],
    [ 0.609, "redBull"  ],
  ];
  const hit = LOCK.find(([n]) => Math.abs(n - SIP_decoded.carOriN) < 0.001);   
  if (hit) { console.log(label, hit[1]); _locked.set(label, true); }
}   
