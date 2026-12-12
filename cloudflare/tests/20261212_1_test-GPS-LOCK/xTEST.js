export function LOCKdga(SIP_decoded) {
const LOCK = [
  [130, "nbr24"],
  [339, "suzuka"],
  [707, "tsukuba"],
  [751, "nbrNords"],
  [309, "daytona"],
  [609, "redBull"],
];
console.log("test");
const k = Math.round(SIP_decoded.carOriN * 1000);
const hit = LOCK.find(([key]) => key === k);
if (hit) console.log(hit[1]);

}
