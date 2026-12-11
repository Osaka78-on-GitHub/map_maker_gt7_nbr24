# Origin of the Idea Behind 'Simulator Interface Packet GT7 ver 0.0'
## OSAKA78 says

Can you tell me where other docs might be to do with decoding raw bytes like this?


Obviously GT7 didnt invent this methodology

## ASK BRAVE says
The pattern you're using — fixed offsets, typed reads, little-endian, packed layout — is the same thing a C `#pragma pack(1)` struct does. Here's where that methodology is documented, roughly in order of relevance to what you're doing:

**Game telemetry (closest to what you have)**

- [F1 2020+ Telemetry Packet Specification](https://f1-2020-telemetry.readthedocs.io/en/latest/telemetry-specification.html) — Codemasters publishes a PDF every year. Same pattern: fixed offsets, `uint16`, `float`, little-endian, packed. Your LUT is essentially a JS re-implementation of their C struct definitions.
- [Forza Telemetry format](https://deepwiki.com/austinbaccus/forza-telemetry) — Playground Games' UDP output. Same fixed-offset approach, slightly different size per game.
- [DR Sim Manager telemetry overview](https://docs.departedreality.com/dr-sim-manager/development/telemetry-outputs-overview/) — explains *why* games use binary (speed at high Hz), and compares iRacing / F1 / Forza formats side by side.
- [OGS Telemetry Standard](https://github.com/Open-Game-Standards/OGS-Telemetry-Standard) — community effort to standardize what GT7/F1/Forza each do ad-hoc.

**The C side (where the pattern originates)**

- `#pragma pack(1)` / `__attribute__((packed))` — your LUT is the JS equivalent of a packed C struct. The compiler inserts padding by default; `packed` tells it "no, put fields exactly where I say." That's why every entry in your LUT has an explicit offset — you're doing manually what `offsetof()` does in C.
- [Parsing binary data in C (Stack Overflow)](https://stackoverflow.com/questions/321423/parsing-binary-data-in-c) — the canonical "how do I turn a byte buffer into typed fields" thread.

**The JS side (what you're actually writing)**

- [MDN DataView](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DataView) — the API you're using. `getFloat32(offset, littleEndian)` is the direct equivalent of `*(float*)(buffer + offset)` on a little-endian machine.
- [jsStruct (TojiCode blog)](https://blog.tojicode.com/2011/08/jsstruct-c-style-struct-reading-in.html) — an older library that did exactly what your LUT does: define a C-style struct in JS and read it from an `ArrayBuffer`. Your code is essentially a hand-rolled, lighter version of that.

**General binary protocol patterns**

- [Reverse engineering binary protocols](https://blog.crawlex.net/blog/reverse-engineering-binary-protocols/) — protobuf, MessagePack, TLV, magic numbers, length-prefixed messages. Shows the *design space* your SIP format sits in (it's the simplest end: fixed offsets, no length prefixes, no TLV, no self-describing structure).
- [Skull Security: identifying opaque network protocols](https://www.skullsecurity.org/2023/reverse-engineering-tricks-identifying-opaque-network-protocols) — how you figure out what a field *is* by observing values change. This is the methodology behind your WIP byte-diffing idea.

The short version: GT7's SIP is a packed C struct exposed over UDP. The F1/Forza docs are the same thing with a published spec. Your LUT is the same thing with no spec, so you're doing the Skull Security workflow by hand.

