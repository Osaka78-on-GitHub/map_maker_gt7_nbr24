// SPDX-FileCopyrightText: Cloudflare, Inc.
// Source: https://developers.cloudflare.com/durable-objects/examples/websocket-hibernation-server/
// Modified: route-by-to signaling, room-state broadcast, peer-left on close.
// SPDX-License-Identifier: Apache-2.0 AND CC-BY-SA-4.0
// Apache-2.0: https://www.apache.org/licenses/LICENSE-2.0
// CC-BY-SA-4.0: https://creativecommons.org/licenses/by-4.0/

import { DurableObject } from "cloudflare:workers";

// Worker
export default {
  async fetch(request, env, ctx) {
    if (request.url.endsWith("/world")) {
      const upgradeHeader = request.headers.get("Upgrade");
      if (!upgradeHeader || upgradeHeader !== "websocket") {
        return new Response("Worker expected Upgrade: websocket", {
          status: 426,
        });
      }

      if (request.method !== "GET") {
        return new Response("Worker expected GET method", {
          status: 400,
        });
      }

      let stub = env.WEBSOCKET_HIBERNATION_SERVER.getByName("foo");

      return stub.fetch(request);
    }

    return new Response(
      `Supported endpoints:
/websocket: Expects a WebSocket upgrade request`,
      {
        status: 200,
        headers: {
          "Content-Type": "text/plain",
        },
      },
    );
  },
};

// Durable Object
export class WebSocketHibernationServer extends DurableObject {
  sessions; // ws → { id }
  peers;   // id → ws  (inverse of sessions)

  constructor(ctx, env) {
    super(ctx, env);
    this.sessions = new Map();
    this.peers = new Map();

    this.ctx.getWebSockets().forEach((ws) => {
      let attachment = ws.deserializeAttachment();
      if (attachment) {
        this.sessions.set(ws, { ...attachment });
        this.peers.set(attachment.id, ws);
      }
    });

    this.ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair("ping", "pong"),
    );
  }

  async fetch(request) {
    const webSocketPair = new WebSocketPair();
    const [client, server] = Object.values(webSocketPair);

    this.ctx.acceptWebSocket(server);

    const id = crypto.randomUUID();
    server.serializeAttachment({ id });

    this.sessions.set(server, { id });
    this.peers.set(id, server);

    // Tell the client its assigned peerID
    server.send(JSON.stringify({ type: "assigned", peerID: id }));

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  async webSocketMessage(ws, message) {
    const msg = JSON.parse(message);

    // Join: broadcast room-state to everyone else
    if (msg.type === "join") {
      const state = JSON.stringify({
        type: "room-state",
        peers: [...this.peers.keys()],
      });
      this.sessions.forEach((_, connectedWs) => {
        connectedWs.send(state);
      });
      return;
    }

    // Control messages: broadcast to everyone
    if (msg.type === "publish-start" || msg.type === "publish-stop") {
      this.sessions.forEach((_, connectedWs) => {
        if (connectedWs !== ws) connectedWs.send(message);
      });
      return;
    }

    // Signaling: route to one peer by "to"
    if (msg.to) {
      const target = this.peers.get(msg.to);
      if (target && target.readyState === WebSocket.OPEN) {
        target.send(message);
      }
      return;
    }
  }

  async webSocketClose(ws, code, reason, wasClean) {
    // Find and remove this peer
    let peerID;
    for (const [id, w] of this.peers) {
      if (w === ws) {
        peerID = id;
        break;
      }
    }

    this.sessions.delete(ws);
    if (peerID) {
      this.peers.delete(peerID);
      const msg = JSON.stringify({ type: "peer-left", peerID });
      this.sessions.forEach((_, connectedWs) => {
        connectedWs.send(msg);
      });
    }
  }

  async webSocketError(ws, error) {
    console.error("WebSocket error:", error);
    ws.close(1011, "WebSocket error");
  }
}   
