import { loadStunUrls, get_WebRTC } from './xWRTC.js';
import { SIPfeeds } from './xFEED.js';
const stun_urls = await loadStunUrls();
let webrtc;
const data_in = SIPfeeds(
  () => webrtc?.getAllDc(),
  (label) => webrtc?.createChannel(label)
);
webrtc = get_WebRTC(stun_urls, data_in);
