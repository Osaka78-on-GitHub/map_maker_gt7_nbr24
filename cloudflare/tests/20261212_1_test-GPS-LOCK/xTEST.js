const _locked = new Map();
export function LOCKdga(SIP_decoded, label) {
  console.log(label, SIP_decoded.onTrack, _locked.get(label));   
  if (!SIP_decoded.onTrack) {
    _locked.set(label, false); return; }
  if (_locked.get(label)) return;
  const LOCK = [
    [ 130, "nbr24"    ],
    [ 339, "suzuka"   ],
    [ 707, "tsukuba"  ],
    [ 751, "nbrNords" ],
    [ 309, "daytona"  ],
    [ 609, "redBull"  ],
  ];
  const k = Math.round(SIP_decoded.carOriN * 1000);
  console.log(label, SIP_decoded.onTrack, _locked.get(label), "k=" + k, "n=" + SIP_decoded.carOriN);   
  const hit = LOCK.find(([key]) => key === k);
  if (hit) { console.log(label, hit[1]); _locked.set(label, true); }
}   
