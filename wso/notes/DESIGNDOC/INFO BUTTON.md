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
- drawing data for tooltip from existing `const nodes: info` aka `info`

#### TOGGLE ON every menu item that has:
an `INFO BUTTON` is a small "i" button justified right for every menu item where `info` is available.

Click the button, the `info` string appears in a tooltip.

#### TOGGLE OFF everything resets to default state.

### DESIGN WITH FUTURE IN MIND (FOOTNOTES DD1*)



## WHY
The philosophy of SIPxGT7 UI, INFO, TOOLTIPS, CONTEXT MENU, AUTOHIDE MAIN MENU, DOCS is all the same. The thing should be literally and obviously self evident, behave naturally and look beautiful, whatever the thing is... 

But communication is hard and that's why exposition exists in movie dialog. 

### INFO BUTTON is expostition.

`info` has always been planned as the answer to no tooltips on mobile.

`INFO BUTTON` makes `info` available to any facet of SIPxGT7, for any reason, in a simple fashion.

`INFO BUTTON` also tests the seed form or beginnings of `Settings` `user preferences` `user config` for the entirety of SIPxGT7.


## NAMES NEW
```js
let infoOn
function toggleInfo
function TTinfo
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
IBx  refID info button
*/
// TOP LEVEL SCOPE =====
let infoOn           // NEW IB1
// xDS =====
const nodes          // MOD IB1
  toggleInfo         // NEW IB1
const noderelations  // MOD IB1
const nodepool       // MOD IB1
  toggleInfo         // NEW IB1
// xDO =====
function toggleInfo  // NEW IB1
// xSHOW =====
function makeItems   // MOD IB3 IB4
function TTinfo      // NEW IB5
// xEVENT =====
// EVENT MANAGER PERFECT CALLS
EL click   document  // NEW IB2
```
## HOW: CONCEPTS

### IB1: MODULAR not not optimal
Add new features without slowing down every other thing on the system.

#### METHOD
```js
<button 
  type="button"
  class="info"
  data-info="toggleOSM"
  aria-label="Info"
>i</button>
```
```js
const ib = e.target.closest('[data-info]');
// ib.dataset.info → "toggleOSM"
// nodeIndex["toggleOSM"].tags.info → "Toggle split screen with..."   
```
```
// FAST LANE UNTOUCHED
clickrunner → dispatch → nodepool[fn]()
// SLOW LANE GENESIS
document EL → closest('[data-info]') → nodeIndex[fn].tags.info → TTinfo()
```
### IB2: PERFECT CALLS: CALL INFO
Document-level listener, that only runs when needed by the presence of the INFO BUTTON being shown on screen. Not per-container. One listener, covers main menu, context menu, future panels, overlays. Add a new container, the info button works in it.
### IB3: NATIVE BUTTON
The button is a native `<button>`. Free focus, free activation, free TalkBack. No `<li tabindex="0">`. No two-tap bug. 
### IB4: `data-info="${fn}"` on the button. The document listener reads it, looks up `nodeIndex[fn].tags.info`. No args, no pool, no `dispatch`.
### IB5: SLOW LANE FAST LANE
Conceptually, you dont want rendering to slow down the next UI interaction. So here we are trying to split off:
### FAST LANE functions
such as `clickrunner` or `m` HOTKEY, for example.
### SLOW LANE functions
and introducing for the first time:

`TTinfo` is the slow lane. It creates a tooltip span, positions it. It is NOT in the `nodepool`. It is NOT in the LUT. It is a utility function called directly.

## HOW: INTERFACE
- `makeItems`: adds the button when `infoOn` && `t.info`
- document click listener: catches `[data-info]`, stops propagation, calls `TTinfo`
- `toggleInfo`: flips `infoOn`, re-renders open menu
- `TTinfo`: creates span, positions with `fit()`, auto-dismisses


## WHAT BREAKS
Nothing. `clickrunner` is the lead. He is untouched.
The slow lane is bolted below him. He never sees it.
`stopPropagation` is the wall. The info button click
dies before it reaches `clickrunner`. No existing
code path is modified.

## NEXT STEPS THIS DOC FORESEES AS POSSIBLE
*IF THE IDEAS PRESENTED HERE ARE TRUE.*

### FUTURE SYSTEM
As CURRENT SYSTEM (DD1*) but implemented by `context menu`, `config` and/or `settings`, accross SIPxGT7. Nothing currently exists to test drive this fully. But thought needs to go into things such as mechanisms to bolt `info` onto anything.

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
## NOTE: IB3 NATIVE BUTTON
This concept is purely ASK BRAVE's idea, and I want to test this concept hard with this INFO BUTTON. The idea arose around the concept of 'Map is not the Territory.' And I believe it is intended to solve:
- code spaghetti
- locations for element tags, natural syncronicity between the element and the map of the element.
- issues with Talkback behaviour.
- future bugs caused by issues related to the dead bugs the above solutions killed.
