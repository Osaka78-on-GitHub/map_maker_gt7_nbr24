FILE ID
# DESIGN DOC: INFO BUTTON

## WHAT
### CURRENT SYSTEM
A toggle in the main menu. When on, every menu item that has
an `info` tag gets a small "i" button on its right side.
Click the button, the info text appears in a tooltip.

### FUTURE SYSTEM
As 'current system' but implemented by context menu, config and/or settings, accross SIPxGT7. nothing currently exist to test drive this fully. But thought needs to go into things such as mechanisms to bolt info onto anything.

## WHY
Info has always been the answer to no tooltips on mobile. but i want the info available to everything for any reason in a simple fashion. and i want to test the beginning of 'Settings' or 'user prefs' or 'config' for the entirety of SIPxGT7

## NAMES NEW
infoVisible
toggleInfo
showInfo
data-info
.info-btn
ib

## NAMES SYS MODIFIED Y
makeItems
nodepool
noderelations
nodes

## NAMES SYS MODIFIED N
clickrunner
dispatch
nodeIndex
fit
mxlist
mxbar
TTmake
stopPropagation
closest
## CONCEPTS
1. there needs to be a way to add new features without slowing down every other thing on the system.
2. Document-level listener. Not per-container. One listener, covers main menu, context menu, future panels, overlays. Add a new container, the info button works in it. No new code.
3. The button is a native <button>. Free focus, free activation, free TalkBack. No <li tabindex="0">. No two-tap bug.
4. data-info="${fn}" on the button. The document listener reads it, looks up nodeIndex[fn].tags.info. No args, no pool, no dispatch.
5. showInfo is the slow lane. It creates a tooltip span, positions it. It is NOT in the nodepool. It is NOT in the LUT. It is a utility function called directly.
5. ??? what do you mean


## INTERFACE
- makeItems: adds the button when infoVisible && t.info
- document click listener: catches [data-info], stops propagation, calls showInfo
- toggleInfo: flips infoVisible, re-renders open menu
- showInfo: creates span, positions with fit(), auto-dismisses

## WHAT BREAKS
Nothing. The fast path is untouched. The document listener
sits alongside the existing document click listener.
stopPropagation means the existing handler never sees the
info button click. No existing code path is modified.

## NEXT
Copy button uses the same pattern. data-copy instead of data-info.
Same document listener, one more closest() check. Same lane.
Panel uses the same pattern. Buttons in the panel carry data-info.
No new mechanism. Same lane.   
