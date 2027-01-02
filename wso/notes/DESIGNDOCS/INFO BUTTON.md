<!--
version:20270102_1
codename:perfectinformation
changelog:WHY:document designed to save pain later, based on the methods AWK used to design AWK and Linus uses to work on LINUX. Design Document is a AWK term, Linus uses the back and forth of the mailing list, patchnotes and Linus final say.
changelog:HOW:back and forth between OSAKA78 and ASK BRAVE
file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/DESIGNDOC/INFO%20BUTTON.md
rel:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/INFO_TAG_DUMP.md
-->
## DESIGN DOCUMENT
codename:perfectinformation

# INFO BUTTON
This document lays out a plan for INFO on SIPxGT7.

## WHAT
### CURRENT SYSTEM
- An INFO toggle in the main menu
- A styled span `ixspan` drawing data from existing `const nodes: info` aka `info`

#### Example of existing `info` tag:
```js
const nodes = [
  { ID: 1, funcname: "toggleOSM",
    tags: { 
      label: "OpenStreetMap",
      tooltip: "Toggle OpenStreetMap.",
      info: "Toggle split screen with OpenStreetMap and Aerial basemaps.",
    }
  },
```

#### TOGGLE ON every menu item that has:
An INFO BUTTON, aka `ixbtn`, which is a small "i" button justified right for every menu item where `info` is available.
#### TOGGLE OFF everything resets to default state.

#### Click `ixbtn` > `info` string shows in `ixspan`.




## WHY PHILOSOPHICLY
The philosophy of SIPxGT7 UI, INFO, TOOLTIPS, CONTEXT MENU, AUTOHIDE MAIN MENU, DOCS is all the same. The thing should be literally and obviously self evident, behave naturally and look beautiful, whatever the thing is... 

But communication is hard and that's why exposition exists in movie dialog. 

### INFO BUTTON is expostition.

`info` has always been planned as the answer to no tooltips on mobile.

`ixbtn` makes `info` available to any facet of SIPxGT7, for any reason, in a simple fashion.

`ixbtn` also tests the seed form or beginnings of `Settings` `user preferences` `user config` for the entirety of SIPxGT7.

## RAW MATERIALS
## NAMES NEW
```js
// NAMES NEW
const ixbtn
const ixspan
const nodes = [tags:info:]
let ixbtn_on
function toggle_ixbtn
function show_ixspan
function makeItems
`T.info`
e.target.closest('[data-info]');
```
NAMES
`ixspan`
`info`
`ixbtn`
`makeItems`
`ixbtn_on`
`T.info`
`[data-info]`
`show_ixspan`
`toggle_ixbtn`

## STATE TO STATE TABLES
### Default State of `ixbtn`
- `ixbtn` is hidden
- `ixspan` is hidden

| key    | description    |
| ------ | ---------------|
| ds     | default state  |
| SWITCH | toggle `ixbtn` |
| show   | show `ixbtn`   |

| State | Input  | State |
| ----- | ------ | ----- |
| ds    | SWITCH | show  |
| show  | SWITCH | ds    |

### Default State of `ixspan`
- `ixspan` is hidden

| key   | description     |
| ----- | ----------------|
| ds    | default state   |
| CLICK | CLICK=ENTER=TAP |
| IS    | `ixspan`        |
| INFO  | CLICK `ixbtn`   |
| show  | show `ixspan`   |

| State | Input        | State |
| ----- | -------------|-------|
| ds    | INFO         | show  |
| show  | INFO         | ds    |
| show  | CLICK IS     | show  |
| show  | CLICK not IS | ds    |





## HOW: INTERFACE
- `makeItems`: adds the button when `ixbtn_on` && `T.info`
- document click listener: catches `[data-info]`, stops propagation, calls `show_ixspan`
- `toggle_ixbtn`: flips `ixbtn_on`, re-renders open menu
- `show_ixspan`: creates span, positions with `fit()`.
- `ixspan.remove()` — deletes the tooltip from the page when user clicks out of the hotspot.











## RAW MATERIALS
## NAMES NEW
```js
let ixbtn_on
function toggle_ixbtn
function show_ixspan
data-info
```

## NAMES SYS MODIFIED YES
```js
function makeItems
const nodepool
const noderelations
const nodes
```
## NAMES SYS MODIFIED NO
```js
function clickrunner
function dispatch
const nodeIndex
function fit
e.stopPropagation
```
## ORDER OF OPERATIONS

```js

// FILE: xMENU.js
/* KEY =====
NEW  NAMES NEW
MOD  NAMES SYS MODIFIED YES
CHx  refID how concept
MHx  refID how method
*/
// TOP LEVEL SCOPE =====
let ixbtn_on          // NEW MH1 CH1
// xDS =====
const nodes           // MOD     CH1
  toggle_ixbtn        // NEW MH2 CH1
const noderelations   // MOD MH3 CH1
const nodepool        // MOD     CH1
  toggle_ixbtn        // NEW MH4 CH1
// xDO =====
function toggle_ixbtn // NEW MH5 CH1
// xSHOW =====
function show_ixspan  // NEW MH6 CH3
function makeItems    // MOD MH7 CH4, CH5
  const ixbtn         //     MH7
// xEXEC =====
function clickrunner  // MOD MH11
EL click cxdiv        // MOD MH12
// xEVENT =====
// EVENT MANAGER PERFECT CALLS
EL click document     // MOD MH8
EL click document     // NEW MH9 CH2
  const ixbtn         //     MH10
```
## HOW METHODS
### MH1 ON/OFF SWITCH
```js
let ixbtn_on = false;
```
### MH2 NODES
```js
const nodes = {
//...
{ ID: 5, funcname: "toggle_ixbtn",
  tags: {
    label: "Info",
    tooltip: "Toggle info.",
  }
```
### MH3 NODERELATIONS
```js
const noderelations = [
//...
  { ID: 2,
    members: [
//...
      { type: "fn", ref: 5, role: "item" },
```
### MH4 NODEPOOL
```js
const nodepool = { 
//...
  ...tracks.trackpool,
  toggle_ixbtn,
```
### MH5 WORLDS SIMPLEST SWITCH
```js
function toggle_ixbtn() {
  ixbtn_on = !ixbtn_on;
}   
```

### MH6 NEW TOOLTIP WRITER
```js
function show_ixspan(ixbtn, text) {
  const existing = document.querySelector('.info-active');
  if (existing) existing.remove();

  const span = document.createElement('span');
  span.setAttribute('role', 'tooltip');
  span.className = 'tooltip info-active';
  span.textContent = text;
  document.body.appendChild(span);
  const r = ixbtn.getBoundingClientRect();
  fit(span, r.right, r.top);
  span.style.visibility = 'visible';
}   
```
### MH7 MODIFY EXISTING FUNC
```js
function makeItems() {
//...
  const infoBtn = (ixbtn_on && T.info)
    ? `<button type="button" class="info" data-info="${fn}" aria-label="Info">ⓘ</button>`
    : '';
  return `<li role="menuitem" tabindex="0" data-action="${fn}"${describedBy}>${getLabel(fn)}${infoBtn}</li>`;
```
### MH7 TAG ATTRIBUTE CLASS TYPE
This fits stongly with 'prefer builtins' and 'map is not the territory'.
Example of button generated by `makeItems` for the "OpenStreetMap" menu list item:
```js
<button 
  type="button"
  class="info"
  data-info="toggleOSM"
  aria-label="Info"
>i</button>
```
### MH8 
```js
// EVENT MANAGER PERFECT CALLS
// CALL HOTZONE
//...
  allOverlays.forEach(o => {
    if (o.getPosition() && !o.getElement().contains(e.target))
      o.setPosition(undefined);
  });
  // MH8
  const ixspan = document.querySelector('.info-active');
  if (ixspan && !ixspan.contains(e.target)) ixspan.remove();
```
It does this:

1. `document.querySelector('.info-active')` — finds the info tooltip on screen. If there is none, `ixspan` is null.
2. `!ixspan.contains(e.target)` — checks if the click landed on the tooltip itself. If the click is somewhere else, this is true.
3. `ixspan.remove()` — deletes the tooltip from the page.

Put together: "If the info tooltip is showing and you clicked somewhere that isn't it, delete it."

That's the same thing the existing `allOverlays.forEach` loop does for the getAltitude overlay. Same pattern. Different target.

It goes inside the existing `document.addEventListener('click', ...)` handler, right next to the `allOverlays` loop. One line. That's the whole CH6.
### MH9 GENESIS OF SLOW LANE
```js
document.addEventListener('click', (e) => {
  if (!ixbtn_on) return;
  // MH10
  const ixbtn = e.target.closest('[data-info]');  // MH10
  if (ixbtn) {
    e.stopPropagation();
    show_ixspan(ixbtn, nodeIndex[ixbtn.dataset.info].tags.info);
  }
});   
```
### MH10
```js
const ixbtn = e.target.closest('[data-info]');
// ixbtn.dataset.info → "toggleOSM"
// nodeIndex["toggleOSM"].tags.info → "Toggle split screen with..."   
```
### MH11 CLICKRUNNER READY SET
```js
// xEXEC =====
function clickrunner(e) { 
  if (e.target.closest('[data-info]')) return;
  const DA = findDA(e);
```
### MH12 CXDIV READY SET
```js
cxdiv.addEventListener('click', (e) => {
  if (e.target.closest('[data-info]')) return;
  const DA = findDA(e);

```
## HOW: CONCEPTS

### CH1: MODULAR not not optimal
Add new features without slowing down every other thing on the system.


### CH2: PERFECT CALLS: CALL INFO
Document-level listener, that only runs when needed by the presence of the `ixbtn` being shown on screen. Not per-container. One listener, covers main menu, context menu, future panels, overlays. Add a new container, the `ixbtn` works in it.
### CH3: SLOW LANE FAST LANE
Conceptually, you dont want rendering to slow down the next UI interaction. So here we are trying to split off:
### FAST LANE functions
such as `clickrunner` or `m` HOTKEY, for example.
### SLOW LANE functions
and introducing for the first time:

`show_ixspan` is the slow lane. It creates a tooltip span, positions it. It is NOT in the `nodepool`. It is NOT in the LUT. It is a utility function called directly.
```
// FAST LANE UNTOUCHED
clickrunner → dispatch → nodepool[fn]()
// SLOW LANE GENESIS
document EL → closest('[data-info]') → nodeIndex[fn].tags.info → show_ixspan()
```
### CH4: NATIVE BUTTON
The button is a native `<button>`. Free focus, free activation, free TalkBack. No `<li tabindex="0">`. No two-tap bug. 
### CH5: HOW INFO BUTT KNOWS WHAT INFO BUTT SHOWS
`data-info="${fn}"` on the button. The document listener reads it, looks up `nodeIndex[fn].tags.info`. No args, no pool, no `dispatch`.

CH5 answers one question: **how does the button know which info to show?**

It doesn't. It doesn't need to.

```
<button data-info="toggleOSM">i</button>
         ^^^^^^^^^^^^^^^^^^^
         this is just the funcname. a pointer.
```

When you click it:

```
ixbtn.dataset.info → "toggleOSM"
nodeIndex["toggleOSM"].tags.info → "Toggle split screen with OpenStreetMap and Aerial basemaps."
```

The button carries the **key**. The LUT carries the **value**. The document listener is the bridge between them.

"No args, no pool, no dispatch" means: it doesn't go through the fast lane. It's not in `nodepool`. It's not a node. The document listener does the LUT read itself. Three lines. No `dispatch` call. No `close()`. No `anchor.focus()`. Just: find the button, read the key, look up the text, render it.

CH5 is saying: **the button is a pointer, not a container.** It points at the LUT. The LUT already has the answer.



### CH6 HIDE INFO CROSSROADS
Because the design is geared towards and needed for mobile, we cannot rely on standard tool tip behaviour models.
The dismissal/hide of the overlay needs to follow the pattern in getAltitude. If that is achievable then we have accomplished the 'WHY PHILOSOPHICLY' section.

The current state to state for user dismissal of the getAltitude overlay is this:
User sees it → click anywhere that isn't it → user doesn't see it.

That's the whole state-to-state. Two states. One transition. The user doesn't know or care about getPosition(), allCoords, or isConnected. They see a thing, they tap somewhere else, the thing is gone.

The `ixbtn` emulates exactly that. Click info → it appears. Click anywhere else → it's gone. Same as altitude. Same user experience. Different content.

## HOW: INTERFACE
- `makeItems`: adds the button when `ixbtn_on` && `T.info`
- document click listener: catches `[data-info]`, stops propagation, calls `show_ixspan`
- `toggle_ixbtn`: flips `ixbtn_on`, re-renders open menu
- `show_ixspan`: creates span, positions with `fit()`.
- `ixspan.remove()` — deletes the tooltip from the page when user clicks out of the hotspot.






## NEXT STEPS THIS DOC FORESEES AS POSSIBLE
*IF THE IDEAS PRESENTED HERE ARE TRUE.*
### DESIGN WITH FUTURE IN MIND
### FUTURE SYSTEM
As CURRENT SYSTEM but implemented by `context menu`, `config` and/or `settings`, accross SIPxGT7. Nothing currently exists to test drive this fully. But thought needs to go into things such as mechanisms to bolt `info` onto anything.

#### TOGGLE ON as CURRENT SYSTEM
but system wide on the 'Settings' level. Persists accross F5.

#### TOGGLE OFF acting accordingly to sync with TOGGLE ON.

### COPY BUTTON modeled on INFO BUTTON
Copy button uses the same pattern. `data-copy` instead of `data-info`.
Same document listener, one more `closest()` check. Same lane.
Panel uses the same pattern. Buttons in the panel carry `data-info`.
No new mechanism. Same lane.


The illustration shows the full xMENU structure. New items are marked `// NEW`. Modified items are marked `// MODIFIED`. `clickrunner` is explicitly `// UNTOUCHED — the lead`. You can see at a glance: three new functions, one new state var, one new document listener, one new node. Everything else is where it already is.

# FOOTNOTES
## RELEVANT
INFO TAG DUMP https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/INFO_TAG_DUMP.md
## DOC: DESIGN DOC WHY?
This document is designed purely to save pain later and is based on the methods AWK used to design AWK and Linus uses to work on LINUX. 'Design Document' is an AWK term, Linus uses the back and forth of the mailing list, patchnotes and Linus final say with no official Design Doc. I will move the Linus ref to the INFO BUTTON notes soon.
## NOTE: CH4 NATIVE BUTTON
This concept is purely ASK BRAVE's idea, and I want to test this concept hard with this INFO BUTTON. The idea arose around the concept of 'Map is not the Territory.' And I believe it is intended to solve:
- code spaghetti
- locations for element tags, natural syncronicity between the element and the map of the element.
- issues with Talkback behaviour.
- future bugs caused by issues related to the dead bugs the above solutions killed.
## CLARIFICATION EXAMPLES
### muddy names (m) need to raise from generic
m info <-reserved for info, data-info, tag: info, T.info
m info overlay 
m toggleInfo
c ixspan,ixdiv,ixoverlay,ix??? <-specific to context
c toggle_ixbtn
c ixtitle, ixtag, ixtype <-whatever ix is in the code
### clear names (c)
c show_ixspan
c toggle_ixbtn

