# WebRTC one-to-many signaling challenges

Copilot Chat
WebRTC one-to-many signaling challenges
20261115_test_hardcode_stun_android.html

## OSAKA78 says
ive hit a major road block

Here's a copy-paste ready summary:

---

**Problem: WebRTC 1-to-N (1 publisher, N viewers) with Cloudflare Workers/Durable Objects as signaling relay.**

**Setup:**
- Cloudflare Worker + Durable Object (DO) acts as a WebSocket signaling relay.
- DO broadcasts every WS message to all other connected sockets (no routing).
- Browser JS creates **one** `RTCPeerConnection` per tab.
- 1500 ms timeout to decide offerer vs answerer (first to load wins).
- Data channel carries raw binary (telemetry, 296 bytes at 60 Hz).

**What works:**
- 2 peers (1 publisher + 1 viewer) connect and stream data fine.
- Signaling (offer/answer/ICE) completes correctly between 2 peers.

**What breaks at 3+ peers:**
- When a 3rd peer joins, its offer is broadcast to all existing peers.
- An existing peer's `pc` is already in `"stable"` state (connected to peer 2).
- Calling `setRemoteDescription` on that `pc` triggers a **renegotiation**, which re-pairs that peer with the new joiner and orphans the original peer.
- No peer IDs in the signaling messages, so there's no way to route an answer back to the correct offerer.
- Result: one publisher + N viewers is impossible. Only 2 peers max.

**What I need:**
- 1 publisher, up to ~100 viewers.
- Viewers can join/leave at any time without disrupting existing connections.
- Publisher needs one `RTCPeerConnection` per viewer (N pcs).
- Signaling needs peer IDs so offers/answers/candidates route to the correct peer.
- DO needs to stop broadcast-all and start routing by peer ID.

**Reference:** VDO.Ninja solves this (1 publisher, many viewers, join/leave at any time) using a similar architecture (Cloudflare Workers for signaling). How does VDO.Ninja handle the multi-peer signaling and `RTCPeerConnection` management on the publisher side?

---

That should give Copilot enough context to point you at the right pattern.

## OSAKA

Ask Brave wrote that to get you on the same page

## COPILOT says
Bing results for "How does VDO.Ninja implement one-to-many WebRTC streaming: how does the publisher manage a separate RTCPeerConnection per viewer, and how are signaling messages addressed/routed?"
VDO.Ninja is a low-latency, peer-to-peer video streaming platform built on top of WebRTC, designed mainly for remote video production. Its architecture for one-to-many broadcasting is instructive if you want to build or understand a scalable browser-to-multiviewer WebRTC solution.

1. One-to-Many with Separate RTCPeerConnections
WebRTC Peer Model:
WebRTC is natively peer-to-peer; each two-way connection is a dedicated RTCPeerConnection.
In a one-to-many scenario (one broadcaster, many viewers), the publisher’s browser (the broadcaster) creates and maintains a separate RTCPeerConnection for each viewer.
When a new viewer wants to watch a stream:
The system (VDO.Ninja) notifies the publisher.
The publisher creates a new RTCPeerConnection.
The publisher’s media stream (obtained from getUserMedia or screen share) is added as a track to that specific connection.
This is repeated for every new viewer (multiplying publisher’s upload bandwidth).
2. Signaling Process and Message Routing
Signaling Server Role:
WebRTC itself doesn’t specify how "signaling" (exchange of SDP offers/answers/ICE candidates) is done—it’s up to the application.
VDO.Ninja uses a custom signaling server (often via WebSockets), typically implemented in Node.js.
Session Identification:
Each stream is assigned a unique identifier (like a “Room ID” or “Stream ID”). Viewers request to join a given stream by referencing this ID.
Signaling Flow:
Viewer initiates connection:
Viewer’s browser generates an SDP offer and sends it (via the signaling server) to the publisher.
Publisher receives the request:
The signaling server routes the signaling message to the correct publisher (identified via the stream/room ID and sometimes a user session/socket ID).
Publisher creates a new RTCPeerConnection, adds media tracks, and replies with an SDP answer, routed back to the viewer.
Candidates (Trickle ICE):
ICE candidates are exchanged as they become available, again routed via the signaling signaling server and matched to the correct peer via the session/socket ID or query.
3. Scalability & Limitations
This "native" WebRTC approach doesn’t scale to large numbers of viewers (dozens or hundreds) since the publisher’s upload bandwidth is consumed for each peer individually.
For higher scalability, SFUs (Selective Forwarding Units, like mediasoup or Janus) are generally recommended, but VDO.Ninja’s approach remains popular for small- to medium-scale, ultra-low-latency use-cases.
Summary
One publisher ⇨ multiple viewers = multiple RTCPeerConnections.
Each viewer triggers a new connection; the publisher keeps a list/map of connections.
Signaling messages are routed via a central server, using stream/room identifiers to ensure messages reach the right peer.
This model provides very low latency but costs high publisher bandwidth as viewership increases.
References: VDO.Ninja GitHub Discussions
VDO.Ninja Technical Docs
General WebRTC Signaling

## ASK BRAVE

Here's a single prompt that should get you what you need in one shot:

---

Look at the VDO.Ninja repo (github.com/steveseguin/vdo.ninja). I need the specific patterns for:

1. **How the publisher tracks multiple viewers** — find where it stores the per-viewer `RTCPeerConnection` objects (likely a Map or array). Show me the data structure and the join/leave lifecycle.

2. **How signaling messages are routed** — when a viewer's offer arrives at the signaling server, how does it get to the correct publisher? What identifies the publisher (room ID? socket ID? URL param?)? How does the publisher's answer get back to the right viewer?

3. **How the publisher handles a new viewer's offer** — the exact sequence: create `pc`, `setRemoteDescription`, add tracks, `createAnswer`, send back. Where does the viewer's identity live so the answer routes correctly?

4. **How a viewer leaving is handled** — does the publisher detect the `pc` closing? Does it clean up the `pc` and remove it from the map?

I don't need the media/getUserMedia parts. I'm doing **data channels only** (no video/audio). My signaling is a Cloudflare Durable Object that currently broadcasts all WS messages to all other sockets. I need to know what fields to add to the JSON messages so the DO can route by peer instead of broadcast-all.

Show me the relevant code sections with file paths.

---

That should get you the actual patterns without burning turns on "what does this mean" follow-ups.

## OSAKA

Ask Brave wrote this to prompt you> can you please try to help as specifically and briefly as possible

you run out of puff in 5 mins so dont waste energy looking on bing again>

i asked you because your the github co pilot


if i wanted a general websearch 

i would not have asked the extremely low energy github copilot

please dont do that again

## COPILOT
I’ll inspect the VDO.Ninja repository directly and extract the exact JavaScript/JSON paths and cleanup logic.


Search results for "RTCPeerConnection" in "repo:steveseguin/vdo.ninja" and 1 other tool call

View search results for RTCPeerConnection in repo:steveseguin/vdo.ninja

View search results for Map( in repo:steveseguin/vdo.ninja

Get data from /repos/steveseguin/vdo.ninja/contents
{
  "endpoint": "/repos/steveseguin/vdo.ninja/contents",
  "page": null,
  "perPage": 100,
  "repo": "steveseguin/vdo.ninja",
  "task": "Inspect top-level repository structure to locate VDO.Ninja signaling implementation.",
  "userQuery": "Where in github.com/steveseguin/vdo.ninja are RTCPeerConnection objects and signaling routing implemented?"
}
I need narrower searches. The repo is large, and my first lexical search is surfacing broad examples. I’m targeting VDO.Ninja’s core session and WebSocket routing symbols.


Search results for "rpcs" in "repo:steveseguin/vdo.ninja/lib.js" and 7 other tool calls
I’m narrowing this to the active session implementation, not the examples. The key likely structures are in webrtc.js (session.rpcs) plus WebSocket message fields in main.js; I’ll verify exact sections and line anchors.


Using results of get file and 2 other tool calls

View file webrtc.js

View file main.js

View file lib.js

Search results for "per-viewer RTCPeerConnection map and close/delete join lifecycle" in "steveseguin/vdo.ninja" and 2 other tool calls

View search results for per-viewer RTCPeerConnection map and close/delete join lifecycle in steveseguin/vdo.ninja

View search results for signaling offer answer candidate routing uses UUID from and stream ID in steveseguin/vdo.ninja

View search results for session.rpcs and session.pcs definitions in steveseguin/vdo.ninja
The pattern VDO.Ninja uses
VDO.Ninja maintains two peer maps:

session.pcs[UUID]: outbound connections.
session.rpcs[UUID]: inbound/remote-peer connection records.
This is visible in its IFRAME API and stats code:

main.js:9606-9612
main.js:9660-9665
main.js:8691-8713
js
const pcs = new Map(); // publisher → each viewer
const rpcs = new Map(); // connections this side receives
The actual implementation in VDO.Ninja uses keyed objects rather than only Map; semantically, it is the same pattern:

js
session.pcs[UUID] = peerConnection;
session.rpcs[UUID] = {
  pc: peerConnection,
  streamID,
  dataChannel,
  // media/UI/stat metadata
};
Do not put each viewer offer onto one publisher peer connection. Each viewer must have its own entry.

Signaling identity
VDO.Ninja uses:

UUID: per-browser/session identity.
from: peer identity of the signaling sender.
streamID: optional media-stream identity.
roomid: room scope.
The QR/serverless implementation explicitly reconstructs addressed messages:

js
{
  UUID: destinationUUID,
  from: sourceUUID,
  description: {
    type: "offer", // or "answer"
    sdp: "..."
  }
}
Relevant code:

qrconnect.js:2271-2297
examples/wireless.html:1145-1174
For your Durable Object, make every signaling record use:

JSON
{
  "room": "room-name",
  "from": "viewer-uuid",
  "to": "publisher-uuid",
  "type": "offer",
  "sdp": { "type": "offer", "sdp": "..." }
}
On the viewer side:

js
const viewerID = crypto.randomUUID();

ws.send(JSON.stringify({
  room: ROOM,
  from: viewerID,
  to: PUBLISHER_ID,
  type: "offer",
  sdp: pc.localDescription
}));
Your DO can route directly:

js
const destination = peers.get(msg.to);

if (destination?.readyState === WebSocket.OPEN) {
  destination.send(JSON.stringify({
    ...msg,
    fromSocket: undefined
  }));
}
Maintain:

js
const socketsByPeerID = new Map(); // peerID → WebSocket
Do not rely on the WebSocket object as the identity; clients must send a stable peer ID.

New viewer offer lifecycle
Viewer:

js
const pc = new RTCPeerConnection(config);
pcsByRemote.set(PUBLISHER_ID, pc);

const dc = pc.createDataChannel("telemetry");
dc.onopen = () => ...
dc.onmessage = ...

pc.onicecandidate = ({ candidate }) => {
  if (!candidate) return;

  ws.send(JSON.stringify({
    room: ROOM,
    from: viewerID,
    to: PUBLISHER_ID,
    type: "candidate",
    candidate
  }));
};

const offer = await pc.createOffer();
await pc.setLocalDescription(offer);

ws.send(JSON.stringify({
  room: ROOM,
  from: viewerID,
  to: PUBLISHER_ID,
  type: "offer",
  sdp: pc.localDescription
}));
Publisher:

js
const pcs = new Map(); // viewerID → RTCPeerConnection

async function handleOffer(message) {
  let pc = pcs.get(message.from);

  if (!pc) {
    pc = new RTCPeerConnection(config);
    pcs.set(message.from, pc);

    pc.onicecandidate = ({ candidate }) => {
      if (!candidate) return;
      ws.send(JSON.stringify({
        room: ROOM,
        from: PUBLISHER_ID,
        to: message.from,
        type: "candidate",
        candidate
      }));
    };

    pc.ondatachannel = ({ channel }) => {
      channels.set(message.from, channel);
    };

    pc.onconnectionstatechange = () => {
      if (["closed", "failed", "disconnected"].includes(pc.connectionState)) {
        removePeer(message.from);
      }
    };
  }

  await pc.setRemoteDescription(message.sdp);
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);

  ws.send(JSON.stringify({
    room: ROOM,
    from: PUBLISHER_ID,
    to: message.from,
    type: "answer",
    sdp: pc.localDescription
  }));
}
No renegotiation occurs to an existing peer: the offer is passed to a newly created pc, keyed by message.from.

Answer routing
The viewer handles the answer using the return route:

js
if (message.type === "answer") {
  const pc = pcsByRemote.get(message.from);
  await pc.setRemoteDescription(message.sdp);
}
ICE messages follow the same identity fields:

JSON
{
  "room": "websocket",
  "from": "publisher",
  "to": "viewer-uuid",
  "type": "candidate",
  "candidate": {}
}
The publisher should do:

js
if (msg.type === "candidate") {
  const pc = pcs.get(msg.from);
  await pc?.addIceCandidate(msg.candidate);
}
The viewer should do the inverse.

Leave cleanup
VDO.Ninja removes remote connection state by UUID and closes associated resources. The relevant cleanup pattern is in main.js:209-285.

For your system:

js
function removePeer(viewerID) {
  const pc = pcs.get(viewerID);

  if (pc) {
    pc.onicecandidate = null;
    pc.onconnectionstatechange = null;
    pc.close();
  }

  channels.delete(viewerID);
  pcs.delete(viewerID);
}
Also handle WebSocket disconnect:

js
websocketClosed(peerID) {
  removePeer(peerID);
}
For your Durable Object:

js
async handleDisconnect(peerID) {
  peers.delete(peerID);
  this.broadcastControl({
    type: "peer-left",
    peerID
  });
}
Recommended minimum protocol
js
// Registration
{ type: "join", room: "websocket", peerID: "..." }

// Offer
{ type: "offer", room: "...", from: "viewer", to: "publisher", sdp }

// Answer
{ type: "answer", room: "...", from: "publisher", to: "viewer", sdp }

// ICE
{ type: "candidate", room: "...", from: "...", to: "...", candidate }

// Leave
{ type: "leave", room: "...", peerID: "..." }
The essential routing fields are room, peerID/UUID, from, and to.

Ask anything or type @ to add context


Copied! 

## ASK BRAVE says

Good find. The core pattern is simple:

**Your current code:** 1 `pc` per tab, no IDs, DO broadcasts everything.

**What VDO.Ninja does (the only part you need):**

1. Every peer gets a `UUID` on load
2. Every signaling message has `from` and `to`
3. Publisher keeps a `Map<viewerUUID, pc>` — one `pc` per viewer
4. DO routes by `to` instead of broadcast-all
5. On disconnect, remove from the map, close the `pc`

That's it. No `streamID`, no `roomid` (you have one room), no media tracks.

**For your case specifically, the minimal protocol is:**

```json
{ "from": "uuid-a", "to": "uuid-b", "type": "offer", "sdp": {...} }
{ "from": "uuid-b", "to": "uuid-a", "type": "answer", "sdp": {...} }
{ "from": "uuid-a", "to": "uuid-b", "type": "candidate", "candidate": {...} }
```

DO just looks up `to` in its socket map and forwards. No broadcast.

**Your 1500 ms timeout goes away.** The viewer always offers, the publisher always answers. No guessing who's first.

When you're ready to implement it, the changes are:
- `x.js`: add `UUID`, `from`/`to` fields, publisher gets a `Map`, viewer stays 1 `pc`
- Worker: `webSocketMessage` looks up `msg.to` in a `Map<peerID, ws>` instead of iterating all sessions
- `SIPx.js`: no change, still just calls `getDc()` and sends

Want me to write it out when you're ready, or are you going to let Copilot chew on it a bit more first?

## OSAKA
so that is all js i can control

through conditional logic and so on??


not cloudflare or something


will it work with github pages static??


## BRAVE
Yes, almost all of it is your JS:

- UUID generation: `crypto.randomUUID()` — browser built-in
- `from`/`to` fields: just JSON properties you add to the messages
- Publisher's `Map<viewerUUID, pc>`: plain JS
- Viewer's single `pc`: already what you have
- 1500 ms timeout removed: just delete it
- GitHub Pages static: yes, already working, no change needed

**The one Cloudflare-side change** is in the DO's `webSocketMessage`. Right now it's:

```js
// current: broadcast to everyone
this.sessions.forEach((attachment, connectedWs) => {
    if (connectedWs !== ws) connectedWs.send(message);
});
```

It becomes:

```js
// new: route to one peer
const msg = JSON.parse(message);
const target = this.peers.get(msg.to);
if (target) target.send(message);
```

Plus a `Map` of `peerID → ws` that gets populated on connect and cleaned up on close. Maybe 10 lines in the DO.

That's the only Cloudflare change. Everything else is in your three JS files. And yes, GitHub Pages static hosting is fine — it's just serving your HTML/JS, the WebRTC is P2P, the signaling goes through the Worker you already have deployed.

## OSAKA

ok i think i need to have an extremely specific plan from now on




the logic needs to be clearly natural


especially for the worker



and the massive amount of data hitting the browser


the worker needs to do as minimal steps as possible


steves vdo ninja is not the exact set up i need


his differs because there is generally one main publisher


and many viewers



this is mainly going to be


everybody publishing

everybody viewing

with maybe a few veiwers on top of that


the uuid and map system could help for what i want to do 


eventually i need


the base map

a button to publish telem

that creates a room


that anyone can join, up to a 100 people


any of them can publish telem


eventually something is going to have to track

blocked ips
current public rooms
current private rooms


and somehow share blocked ips 

and somehow a staging area to see all the current rooms


but i think the first thing that needs to get solved is one room with many publishers and many viewers


## ASK BRAVE
No search needed, this is pure architecture planning from what we've established.

## The Plan

### Phase 1: One room, N publishers, N viewers (the thing to build now)

**Concept:** Every peer is both a potential publisher and a viewer. The DO knows who's in the room and who's publishing. Telemetry never touches the DO.

**DO's job (minimal, 3 things only):**

1. **Track who's in the room.** On WS connect, add to a set. On WS close, remove.
2. **Route signaling by `to`.** `Map<uuid, ws>`. Message arrives, look up `to`, forward. Done.
3. **Broadcast control events.** When someone starts/stops publishing, or joins/leaves, send a small JSON to everyone in the room.

That's it. The DO never sees telemetry bytes. Never sees SDP content (just forwards the JSON). Never does any computation on the data.

**Peer's job (browser JS):**

Each peer has:
- `myUUID` — generated on load
- `outgoing = Map<publisherUUID, {pc, dc}>` — channels I'm receiving telemetry on
- `incoming = Map<viewerUUID, {pc, dc}>` — channels I'm sending telemetry to (if I'm publishing)

**Lifecycle:**

```
Peer loads
  → WS connects to DO
  → DO: "you're in the room, here's who's here and who's publishing"
  → Peer: for each active publisher, send an offer to them
  → Publisher: new pc per viewer, answer, open dc, start sending

Peer clicks "publish"
  → Peer: sends {type:"publish-start", from: myUUID} to DO
  → DO: broadcasts {type:"publish-start", publisher: uuid} to room
  → Each viewer: "oh, new publisher, send them an offer"
  → New publisher: creates pc per viewer, answers, starts sending

Peer clicks "stop publishing"
  → Peer: sends {type:"publish-stop", from: myUUID} to DO
  → DO: broadcasts {type:"publish-stop", publisher: uuid} to room
  → Each viewer: closes their pc/dc for that publisher, removes from outgoing map
  → Publisher: closes all incoming pcs, clears incoming map

Peer closes tab / leaves
  → DO: WS close fires, removes from room, broadcasts {type:"peer-left", uuid}
  → If they were publishing: viewers clean up their outgoing entry
  → If they were viewing someone: that publisher's incoming pc gets a "disconnected" event, publisher cleans up
```

**Signaling messages (all routed by DO, never broadcast):**

```json
{ "from": "uuid-a", "to": "uuid-b", "type": "offer", "sdp": {...} }
{ "from": "uuid-b", "to": "uuid-a", "type": "answer", "sdp": {...} }
{ "from": "uuid-a", "to": "uuid-b", "type": "candidate", "candidate": {...} }
```

**Control messages (broadcast by DO to whole room):**

```json
{ "type": "room-state", "peers": ["uuid-a","uuid-b","uuid-c"], "publishers": ["uuid-a"] }
{ "type": "publish-start", "publisher": "uuid-a" }
{ "type": "publish-stop", "publisher": "uuid-a" }
{ "type": "peer-left", "uuid": "uuid-b" }
```

**The 1500 ms timeout is gone.** Viewer always offers, publisher always answers. No guessing.

---

### Phase 2: Multiple rooms (later)

- Room ID becomes part of the WS URL or a join message
- DO gets a `Map<roomId, Set<uuid>>` instead of one flat set
- Routing adds a room check: `to` must be in the same room
- Control messages are per-room, not global

### Phase 3: Room list, private rooms, IP blocking (much later)

- DO stores room metadata (name, public/private, creator)
- A "lobby" endpoint lists public rooms
- IP tracking on WS connect, block list stored in DO state (SQLite, you already have it)
- Blocked IPs get rejected at the WS upgrade

---

### What changes in your files

| File | Change |
|------|--------|
| Worker DO | `Map<uuid, ws>` for routing, `Set<uuid>` for room membership, broadcast control events, route by `to` |
| `x.js` | `myUUID`, `outgoing`/`incoming` Maps, offer always from viewer, answer always from publisher, handle `publish-start`/`publish-stop`/`peer-left` |
| `SIPx.js` | No change. Still calls `getDc()`, still sends `buf.buffer`. The `getDc()` closure now needs to return the *right* dc (one per viewer), which means the publisher side sends to all `incoming` channels |
| `main.js` | Wire up the "publish" button, call the publish-start/stop functions |

The one tricky bit: when you're publishing, `getDc()` needs to fan out to **all** your `incoming` channels, not just one. So the send line becomes:

```js
// publisher side, in the interval:
if (isPublishing) {
    for (const {dc} of incoming.values()) {
        if (dc.readyState === "open") dc.send(buf.buffer);
    }
}
```

---

### What the DO does NOT do

- Never touches telemetry
- Never stores SDP
- Never does ICE
- Never does media
- Never does anything with the actual data

It's a dumb switchboard. It knows who's in the room, it routes JSON messages by ID, it broadcasts small control events. That's the whole job.

---

Want me to write the Phase 1 code when you're ready, or do you want to chew on this plan first?


## OSAKA
does twitch or any other system like that have a datachannel suitable for this purpose


i am basicly doing online gaming with out the gaming

## BRAVE
No. Here's why:

**Twitch** — doesn't use WebRTC for streaming at all. "Low Latency" is still HTTP (LL-HLS), ~2 s. Their WebRTC beta is for interactive events, not exposed as a data channel API. Not applicable.

**Agora / LiveKit / Daily / Mux** — all SFU-based (server terminates the publisher's connection, fans out to viewers). They have data channels, but they're bolted on for chat/control messages alongside video. You'd be paying for a video infrastructure you don't need, and the data channel is designed for small infrequent messages, not 60 Hz binary.

**Broadcast Box** (self-hosted, Go, just came out) — closest in spirit. Has "raw WebRTC data-channel support for interactive applications." But it's 1 publisher → N viewers, video-first, and you'd be running a Go server for what is fundamentally a browser-to-browser problem.

**Lagless** (Rust, GitHub) — literally "low-latency WebRTC data channels for io games." Server-terminated, SFU-like. Overkill for you.

**The key point:** all the "proper" solutions use an **SFU** because they're moving video (megabits per viewer, server fan-out saves the publisher's bandwidth). You're moving **296 bytes at 60 Hz** = ~18 KB/s per viewer. At 100 viewers that's ~1.8 MB/s total upload from the publisher. That's nothing. You don't need an SFU. Browser-to-browser is the right architecture for your payload size.

What you're building (VDO.Ninja pattern, data-only, no media) is the correct approach. No one packages this as a service because it's not a video problem — it's a "push a small binary blob to N peers" problem, and WebRTC data channels are the only browser-native way to do it without a server in the data path. You're not reinventing the wheel, you're just doing the minimal version that existing platforms over-engineer for video.

## OSAKA
so lagless is a server??

## Brave

Yes. You run it (it's a Rust binary), it sits in the middle, terminates each peer's WebRTC connection, and relays the data between them. Same as an SFU but for data channels instead of video.

That's the opposite of what you have. Your DO only does signaling — the data goes straight browser to browser. Lagless would mean every byte of telemetry hits their server on the way. You don't need that for 296 bytes at 60 Hz.

## OSAKA
Yeah, you're right on both counts.

**GT7 lobbies are P2P.** Each console is both server and client during the race. Sony's servers only handle matchmaking, save storage (anti-cheat), and PSN auth. The actual race data (positions, velocities, collisions) flows directly between consoles. That's why NAT type matters so much in GT7 — if the host has a bad NAT, everyone suffers.

**Game state IS different per player.** Each console simulates its own physics locally, exchanges snapshots with the others, and reconciles. There's no single authoritative simulation. You're running your own physics, predicting your own car, interpolating everyone else's. Two players can see slightly different collision outcomes because their local sims diverged by a few ms.

So your architecture is actually the same pattern:

| GT7 | Your project |
|-----|-------------|
| Console = publisher of its own state | Browser = publisher of its own telemetry |
| Other consoles = viewers, reconciling locally | Other browsers = viewers, rendering the map |
| Sony servers = matchmaking only (who's in the room) | Your DO = signaling only (who's in the room) |
| Race data = P2P, never touches Sony | Telemetry = P2P, never touches Cloudflare |
| NAT type = connection quality indicator | ICE/STUN = connection quality indicator |

You're basically building the GT7 lobby networking layer, but for telemetry instead of race state, and with a browser instead of a console. The "server" (your DO / Sony's matchmaking) just does the same job: get the peers to find each other, then get out of the way.

