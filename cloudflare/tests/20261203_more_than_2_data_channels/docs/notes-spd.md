what is 'spd'??: in relation to websockets ice durable object signal server webrtc

In the context of **WebRTC**, **WebSocket** signaling, and **ICE** candidates, **SDP** (Session Description Protocol) is the text-based format used to negotiate multimedia session parameters. It is **not** related to SPDY or storage protocols.

**SDP serves as the negotiation contract between peers**, containing the following critical information:

*   **Media Capabilities**: Lists supported codecs (e.g., Opus, VP8), resolutions, and media types.
*   **Network Information**: Includes **ICE credentials** (ufrag/pwd) and **ICE candidates** (IP addresses/ports for host, server-reflexive, or relay paths).
*   **Security Parameters**: Contains **DTLS fingerprints** required for establishing secure media channels.

**How it works with Signaling Servers:**
1.  **Generation**: The initiating peer creates an **SDP offer** using `createOffer()`, and the receiving peer creates an **SDP answer** using `createAnswer()`.
2.  **Transmission**: These SDP blobs are exchanged between peers via a **signaling server** (often using **WebSocket**). The server acts as a blind relay, forwarding the SDP data without interpreting its content.
3.  **Application**: Once the SDP offer/answer is exchanged via the signaling channel, peers use `setLocalDescription()` and `setRemoteDescription()` to apply the negotiated settings, enabling **ICE** to find a network path and media to flow.
