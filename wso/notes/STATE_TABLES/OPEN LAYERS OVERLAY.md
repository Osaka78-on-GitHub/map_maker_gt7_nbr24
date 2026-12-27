<!--version:20261227_1-->
<!--codename:perfectoverlay-->
<!--changelog:add relevant links-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/new/main/wso/notes/STATE_TABLES/OPEN%20LAYERS%20OVERLAY.md-->
<!--relevant:STATE TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/-->
<!--relevant:STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md-->
# STATE TABLE
## OPEN LAYERS OVERLAY
This document is a simple, canonical state to state table for 
the OPEN LAYERS OVERLAY on SIPxGT7. 
It touches Overlays, Menus, Basemaps.

| Key   | Description             |
| ----- | ----------------------- |
| >     | sequence of events      |
| CLICK | CLICK = ENTER = TAP     |
| ds    | default state           |
| focus | focus on overlay        |
| func  | function call delegates |
| OL    | overlay                 |
| pass  | pass focus              |
| show  | show overlay            |
| COPY  | copy plaintext btn      |

| State      | Input        | State       |
| ---------- | ------------ | ----------- |
| ds         | func         | focus       |
| focus      | TAB          | show > pass |
| focus      | ESCAPE       | show > pass |
| focus      | COPY         | focus       |
| focus/show | CLICK OL     | focus       |
| show       | TAB          | focus       |
| show       | CLICK NOT OL | func        |



## FOOTNOTES

STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md

STATE TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/

## CODE STATUS 20261227 WIP OVERLAY
| State table row               | Status                             |
| ----------------------------- | ---------------------------------- |
| ds → func → **focus**         | ✗ — no `.focus()` after populating |
| focus → TAB → show > pass     | ✗ — no COPY button                 |
| focus → ESCAPE → show > pass  | ✗ — no ESCAPE handler              |
| focus → COPY → focus          | ✗ — no COPY button                 |
| focus/show → CLICK OL → focus | ✓                                  |
| show → TAB → focus            | ✗ — no handling                    |
| show → CLICK NOT OL → func    | ✓                                  |

## OSAKA says

One thing that would be useful to know:

Are overlays a JS thing or Open Layers thing??

And which does this table feed??

And what capabilities do overlays possess??

And what official specification and docs exist for 'overlay'
as we are talking about here?
## ASK BRAVE says
```
Researched OpenLayers overlay API and capabilities
Clarifying Open Layers overlay types and usage

Open Layers ol.Overlay API documentation capabilities
Open Layers overlay setPosition getElement properties
Reviewing Open Layers overlay capabilities and docs
```
**JS or OL?**

OL thing. `ol.Overlay` is a class. It wraps a plain `HTMLElement` and positions it at a map coordinate. The element itself is just a div. OL owns the *positioning*. You own everything else.

**Which does the table feed?**

The element. The div. The OL overlay is the nail. The div is what you hang stuff on. `tabIndex`, `contenteditable`, `beforeinput`, focus — all on the div. The state table governs the div's lifecycle. The OL overlay just says "where on the map."

**Capabilities (from the API):**

| Property | What it does |
|----------|-------------|
| `position` | Coordinate. `undefined` = hidden. |
| `positioning` | 9 anchor points (top-left, etc.) |
| `offset` | Px shift from anchor. |
| `stopEvent` | Block map events through it. |
| `insertFirst` | DOM order in container. |
| `autoPan` | Pan map so overlay is visible. |
| `className` | CSS class on the container. |
| `id` | Lookup by id on the map. |
| `element` | The HTMLElement. Your div. |

That's it. No focus, no tabindex, no contenteditable, no keyboard. None of that is OL's problem. It's yours.

**Official docs:**

`openlayers.org/en/latest/apidoc/module-ol_Overlay-Overlay.html`

No W3C spec. No WHATWG spec. It's a library class, not a platform feature. The closest "spec" is the OL API doc itself. The element it wraps is governed by the HTML spec (that's where `tabindex`, `contenteditable`, `beforeinput` live).

So: OL gives you the nail. HTML gives you the hammer. The state table governs the hammer.



