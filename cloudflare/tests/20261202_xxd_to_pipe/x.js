import { parse as toml_parse } from 'https://esm.sh/smol-toml';
const WORKER_TOML = 'https://Osaka78-on-GitHub.github.io/map_maker_gt7_nbr24/cloudflare/tests/config.toml'
export async function loadStunUrls() {
  const toml_data = await (await fetch(WORKER_TOML)).text();
  const { stun } = toml_parse(toml_data);
  const stun_list = [...stun.default, ...(stun.user ?? [])];
  return stun_list.filter(su => /^stun:[\w.-]+:\d+$/.test(su));
}
const WORKER = "map-maker-gt7-nbr24.osaka78.workers.dev";
const ROOM = "websocket";
export function get_WebRTC(stun_urls, onMessage) {
  const pc = new RTCPeerConnection({ iceServers: [{ urls: stun_urls }] });
  let dc = null;
  const w = new WebSocket("wss://"+WORKER+"/"+ROOM);
  w.onmessage = async (e) => {
    const msg = JSON.parse(e.data);
    if (msg.type === "offer") {
    await pc.setRemoteDescription(
    new RTCSessionDescription(msg.sdp));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    w.send(JSON.stringify({
    type: "answer",
    sdp: pc.localDescription}));
    }
    if (msg.type === "answer") {
    await pc.setRemoteDescription(
    new RTCSessionDescription(msg.sdp));
    }
    if (msg.type === "candidate") {
    await pc.addIceCandidate(
    new RTCIceCandidate(msg.candidate));
    }
  };
  pc.onicecandidate = (e) => {
    if (!e.candidate) return;
    w.send(JSON.stringify({
    type: "candidate",
    candidate: e.candidate}));
  };
  pc.ondatachannel = (e) => {
    dc = e.channel;
    dc.onmessage = onMessage;
  };
  setTimeout(async () => {
    if (dc) return;
    dc = pc.createDataChannel("t");
    dc.onmessage = onMessage;
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    w.send(JSON.stringify({
    type: "offer",
    sdp: pc.localDescription}));
  }, 1500);
  return { pc, get dc() {return dc; } };
}
