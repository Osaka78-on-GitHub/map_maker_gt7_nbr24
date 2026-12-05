import { loadStunUrls } from './x.js';
import { get_WebRTC } from './x.js';
import { openSIPraw } from './SIPx.js';
import { xxd } from './SIPx.js';
// const stun_urls = await loadStunUrls();
const xxdOut = document.getElementById('xxd-out');
const data_in = openSIPraw();

