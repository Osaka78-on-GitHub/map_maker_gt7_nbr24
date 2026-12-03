import { loadStunUrls, get_WebRTC } from './x.js';
import { openSIPraw } from './SIPx.js';
const stun_urls = await loadStunUrls();
let webrtc;
const data_in = openSIPraw(
  () => webrtc?.getAllDc(),
  (label) => webrtc?.createChannel(label)
);
webrtc = get_WebRTC(stun_urls, data_in);
