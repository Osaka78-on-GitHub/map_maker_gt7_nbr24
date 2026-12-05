import { parse as toml_parse } from 'https://esm.sh/smol-toml';
const WORKER_TOML = 'https://'
  + 'Osaka78-on-GitHub.github.io/'
  + 'map_maker_gt7_nbr24/'
  + 'cloudflare/tests/config.toml';
export async function loadStunUrls() {
  let x = await fetch(WORKER_TOML);
  const toml_data = await x.text();
  const { stun } = toml_parse(toml_data);
  const stun_list = [
  ...stun.default,
  ...(stun.user ?? [])
  ];
  return stun_list.filter(
  su => /^stun:[\w.-]+:\d+$/.test(su));
}
const WORKER = 'map-maker-gt7-nbr24'
  + '.osaka78.workers.dev';
const ROOM = 'world';
export function get_WebRTC(stun_urls, onMessage) {
  let myUUID = null;
  const peers = new Map();
  const feedChannels = new Map();
  const w = new WebSocket('wss://'
  + WORKER + '/' + ROOM);
  function connectTo(targetUUID) {
    if (peers.has(targetUUID)) return;
    const pc = new RTCPeerConnection(
    { iceServers: [{ urls: stun_urls }] });
    let dc = null;
    peers.set(targetUUID, {pc, get dc() {return dc;}});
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
      dc.onmessage = (ev) => onMessage(
      ev, e.channel.label);
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "connected") {
        for (const [label, arr] of feedChannels) {
          if (!pc._labels) pc._labels = new Set();
          if (!pc._labels.has(label)) {
            const ch = pc.createDataChannel(label);
            ch.onmessage = (ev) => onMessage(ev, label);
            arr.push(ch);
            pc._labels.add(label);
          }
        }
      }
      if ([
      "closed",
      "failed",
      "disconnected"
      ].includes(pc.connectionState)) {
        peers.delete(targetUUID);
      }
    };
    if (myUUID < targetUUID) {
      dc = pc.createDataChannel("t");
      dc.onmessage = (ev) => onMessage(ev, "t");
      pc.createOffer().then(
      offer => pc.setLocalDescription(
      offer)).then(() => {
        w.send(JSON.stringify({
          type: "offer",
          from: myUUID,
          to: targetUUID,
          sdp: pc.localDescription
        }));
      });
    }
  }
  w.onmessage = async (e) => {
    const msg = JSON.parse(e.data);
    if (msg.type === "assigned") {
      myUUID = msg.peerID;
      w.send(JSON.stringify({ type: "join" }));
      return;
    }
    if (msg.type === "room-state") {
      for (const p of msg.peers) {
        if (p !== myUUID) connectTo(p);
      }
      return;
    }
    if (msg.type === "peer-left") {
      const entry = peers.get(msg.peerID);
      if (entry) {
        entry.pc.close();
        peers.delete(msg.peerID);
      }
      return;
    }
    if (msg.type === "offer") {
      connectTo(msg.from);
      const entry = peers.get(msg.from);
      await entry.pc.setRemoteDescription(
      new RTCSessionDescription(msg.sdp));
      const answer = await entry.pc.createAnswer();
      await entry.pc.setLocalDescription(answer);
      w.send(JSON.stringify({
        type: "answer",
        from: myUUID,
        to: msg.from,
        sdp: entry.pc.localDescription
      }));
      return;
    }
    if (msg.type === "answer") {
      const entry = peers.get(msg.from);
      if (entry) await entry.pc.setRemoteDescription(
      new RTCSessionDescription(msg.sdp));
      return;
    }
    if (msg.type === "candidate") {
      const entry = peers.get(msg.from);
      if (entry) await entry.pc.addIceCandidate(
      new RTCIceCandidate(msg.candidate));
      return;
    }
  };
  return {
    get dc() {
      for (const { dc } of peers.values()) {
        if (dc && dc.readyState === "open") return dc;
      }
      return null;
    },
    getAllDc() {
      const result = [];
      for (const { dc } of peers.values()) {
        if (dc && dc.readyState === "open")
        result.push(dc);
      }
      return result;
    },
    createChannel(label) {
      if (!feedChannels.has(label)) feedChannels.set(label, []);
      const arr = feedChannels.get(label);
      for (const {pc} of peers.values()) {
        if (pc.connectionState === "connected") {
          if (!pc._labels) pc._labels = new Set();
          if (!pc._labels.has(label)) {
            const ch = pc.createDataChannel(label);
            ch.onmessage = (ev) => onMessage(ev, label);
            arr.push(ch);
            pc._labels.add(label);
          }
        }
      }
      return arr;
    }
  };
}   
