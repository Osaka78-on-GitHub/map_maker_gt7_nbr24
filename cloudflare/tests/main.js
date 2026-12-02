import { loadStunUrls, get_WebRTC } from './x.js';
import { openSIPraw } from './SIPx.js';
import { xxd } from './SIPx.js';
const stun_urls = await loadStunUrls();
const xxdOut = document.getElementById('xxd-out');
let webrtc;
const data_in = openSIPraw(() => webrtc?.dc);
webrtc = get_WebRTC(stun_urls, data_in);   
