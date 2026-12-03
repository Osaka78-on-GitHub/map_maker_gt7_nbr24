import { parse as toml_parse } from 'https://esm.sh/smol-toml';
const WORKER_TOML = 'https://Osaka78-on-GitHub.github.io/map_maker_gt7_nbr24/cloudflare/tests/config.toml';
export async function loadStunUrls() {
  const toml_data = await (await fetch(WORKER_TOML)).text();
  const { stun } = toml_parse(toml_data);
  const stun_list = [...stun.default, ...(stun.user ?? [])];
  return stun_list.filter(su => /^stun:[\w.-]+:\d+$/.test(su));
}
const WORKER = "map-maker-gt7-nbr24.osaka78.workers.dev";
const ROOM = "world";
export function get_WebRTC(stun_urls, onMessage) {
  const pc = new RTCPeerConnection({ iceServers: [{ urls: stun_urls }] });
  let dc = null;
  let myUUID = null;
  let targetUUID = null;
  let offered = false;
  const w = new WebSocket("wss://"+WORKER+"/"+ROOM);
  w.onmessage = async (e) => {
    const msg = JSON.parse(e.data);
    if (msg.type === "assigned") {
    myUUID = msg.peerID;
    w.send(JSON.stringify({ type: "join" }));
    return;
    }
    if (msg.type === "room-state") {
    const others = msg.peers.filter(p => p !== myUUID);
    if (others.length > 0 && !targetUUID) {
    targetUUID = others[0];
    if (myUUID < targetUUID && !offered) {
    offered = true;
    dc = pc.createDataChannel("t");
    dc.onmessage = onMessage;
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    w.send(JSON.stringify({
    type: "offer",
    from: myUUID,
    to: targetUUID,
    sdp: pc.localDescription
    }));
    }
    }
    return;
    }
    if (msg.type === "peer-left") {
    if (msg.peerID === targetUUID) {
    pc.close();
    targetUUID = null;
    offered = false;
    dc = null;
    }
    return;
    }
    if (msg.type === "offer") {
    targetUUID = msg.from;
    await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    w.send(JSON.stringify({
    type: "answer",
    from: myUUID,
    to: msg.from,
    sdp: pc.localDescription
    }));
    return;
    }
    if (msg.type === "answer") {
    await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
    return;
    }
    if (msg.type === "candidate") {
    await pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
    return;
    }
  };
  pc.onicecandidate = (e) => {
    if (!e.candidate) return;
    w.send(JSON.stringify({
    type: "candidate",
    from: myUUID,
    to: targetUUID,
    candidate: e.candidate
    }));
  };
  pc.ondatachannel = (e) => {
    dc = e.channel;
    dc.onmessage = onMessage;
  };
  return { pc, get dc() { return dc; } };
}
