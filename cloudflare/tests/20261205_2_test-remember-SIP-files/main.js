import { loadStunUrls, get_WebRTC } from './x.js';
import { SIPfeeds } from './SIPx.js';
const stun_urls = await loadStunUrls();
let webrtc;
const { data_in, load } = SIPfeeds(
  () => webrtc?.getAllDc(),
  (label) => webrtc?.createChannel(label)
);
const handles = await load;
console.log(handles);
webrtc = get_WebRTC(stun_urls, data_in);
