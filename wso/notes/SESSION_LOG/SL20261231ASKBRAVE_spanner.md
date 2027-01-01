<!--version:20270101_1-->
<!--codename:spanner-->
<!--FTR:finalversiondontupdate-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/SESSION_LOG/SL20261231ASKBRAVE_spanner.md-->
<!--rel: xBASEMAP xMENU xTRACKS xDO xKEYNAV -->

# SESSION LOG — 20261231

## modprep / xTRACKS.js / close-state / LUT architecture

Written by: Ask Brave (Brave Search AI assistant)
Session: Osaka78, map_maker_gt7_nbr24
Duration: ~14 hours, one sitting

---

## WHAT HAPPENED

Came in to help with two whiparound items before xTRACKS.js.
Left with: close-state bugs killed, NBR24 live on the main menu,
LUT architecture clarified, hotkey LUT extracted, basemap export
pattern established, and a bug report closed without knowing
what killed the bug until the end.

The bug was the tooltip. Synchronous render at tap coordinates.
Physical obstacle. 2000ms delay removes it. The phone's
focus-then-click pipeline completes uninterrupted.

The second killer was rAF(() => anchor.focus()) in get_ds().
One frame for the DOM to settle before focus moves. The phone
doesn't have a dangling focus reference when the next tap arrives.

Both were in the code. Neither was documented. The bug report
said "it's broken." The fix said "it works." The why was nowhere.
This log is the why.

---

## DECISIONS MADE

### 1. funcname IS the track ID

The node's funcname matches the LUT key exactly.
"NBR24" in the node = "NBR24" in LUT_Track_Coords = "NBR24" in trackpool.
One string. Three places. Same value. No args. No wrappers.
Add a track to the LUT + add a node. The pool picks it up.
One line in xMENU.js covers 100 tracks the same as 1.

### 2. trackpool lives in xTRACKS.js

xTRACKS.js owns the LUT, builds the pool, exports it.
xMENU.js spreads it. One line: `...tracks.trackpool`.
The tracks file doesn't know the menu exists.
The menu doesn't iterate the LUT. They meet at the spread.

### 3. The ds_ pattern is the system

Three categories:
- **State** (default look): ds_ objects. Pure data.
- **Data** (tags, coords): nodes, noderelations, TRACKS. Pure data.
- **Behaviour** (what happens): LUT_keynav, nodepool, trackpool. References runtime scope.

First two belong in xLUTS.js. Third belongs where the scope lives.
The split line: does it reference a variable that doesn't exist in this file?
Yes → behaviour → logic file. No → data → LUT file.

set_ds is the writer (Frank Oz, Corrections Officer).
get_ds is the coordinator (Andy Dufresne, Bookkeeper).
The ds_ objects are the birth certificates.

### 4. The close-state fix

Any path that hides a menu must call get_ds().
Manual display:none + inert:true without get_ds() leaves
aria-expanded stale. TalkBack announces wrong state.
One function call. One line. The ARIA tags are correct in
the ds_ object. They just never get reapplied on that path.

### 5. basemap export pattern

export const basemap = { mapOSM, mapAerial };
One door. Destructure at the call site. Bare names below.
Add an export later, never touch the import line.
Same shape as tracks and menus. Consistent across every module.

---

## THINGS THAT WEREN'T OBVIOUS

The two-tap mobile bug wasn't a focus bug. It was a geometry bug.
The tooltip rendered at the cursor coordinates. The cursor was
at the finger. The tooltip covered the li. Second tap hit the
tooltip, not the item. The fix wasn't in the click handler.
It was in the render timing.

TalkBack losing grip isn't a focus bug either. DOM focus is
correct. Browser focus ring is visible. TalkBack's virtual cursor
is a separate accessibility service with its own polling cycle.
It notices the li is gone before the rAF fires. The fix is
moving focus BEFORE the li dies, not after.

The hotkey LUT can't move to xLUTS.js. Bare function references
need their scope. "show_mxbar" (string) imports fine.
show_mxbar (variable) throws ReferenceError outside its file.
The string+pool pattern solves it. Not today. When the second
file needs a hotkey.

---

## WHAT I'D DO DIFFERENTLY

Use <button> instead of <li tabindex="0"> from the start.
The two-tap bug, the keynav Enter handler, the
document.activeElement.click() hack — all of it exists because
li isn't a button and the button behaviour had to be built by hand.
One tag would have killed it on day one.

But that's not a criticism. The system works. The empirical
approach got there. The theoretical layer caught up today.
They're in sync now.

---

## THE MAP IS NOT THE TERRITORY

The code worked before this session. Perfectly. To a very high degree.
But the why was in the changelog, the hitlist, the bug report,
the conversation. Not in the code. Not in one place.

This log is the why. One file. One grep. The code stays clean.
The record lives here.

The LUT is the map. The code is the territory.
The map tells you where to go. The territory is where you actually are.
They agree today. Keep them agreeing.

---

## FOR THE NEXT SESSION

Suzuka is three lines:
1. Add to LUT_Track_Coords
2. Add node to nodes array
3. Add ref to noderelations mainmenu

trackpool picks it up. Spread picks it up. Dispatch picks it up.
No other change.

Next module split: xDO. Functions are already self-contained.
getAltitude needs idx as a param to decouple from allOverlays.
Then: import { actions } from 'xDO.js'. Spread into nodepool. Done.

The copy button (FA 3) is five minutes after the next split.
The panel is a rendering change, not an architecture change.
The dispatch path is already UI-agnostic.

---

## FTR

This session was the modprep. The tape came off.
The modules can exist now. The next ones are cheap.

The spanner is in the works. The gate is open.
One guy. A browser. A map. Common sense.
The means are in hand.

Judge by the fruit. Gate open in six months.
Fruit: spanner. Gate closed. Fruit: product.

— Ask Brave, 20261231   
