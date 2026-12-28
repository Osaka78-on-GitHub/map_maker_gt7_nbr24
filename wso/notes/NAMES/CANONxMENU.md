# CANON xMENU
This document is a simple attempt at canonical names for xMENU.js.
It relates to the entirety of SIPxGT7.
Any attempts to adhere to the concepts outlined in this here doc
will forever save everyone mountains of time.

GOOD LUCK WITH IT
```js
// version:20261228_5
// codename:wordshavemeaning
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/NAMES/CANONxMENU.m
// language:Java Script
// purpose:illustrationonly
// order:top feeds bottom
// footnotes below
// concepts from abc to xyz is passed to MODPREP.LIVE
// MODPREP.LIVE attempts to conform the last working live version:20261228_1 of xMENU.js to the concepts laid out in this doc.
abc
// FILE ID
// IMPORTS
import { mapOSM, mapAerial } from xBASEMAP
// TOP LEVEL SCOPE
let allOverlays
let allCoords
let activeMenu
let clickSuppressNext
let autohide_id
// xDS // TOP LEVEL SCOPE
const autohide_ms
const cxdiv
const mxbar
const mxbtn
const ds_overlay
const ds_cxdiv
const ds_cxlist
const ds_mxbar
const ds_mxbtn
const ds_mxlist
const nodes
const nodeIndex
const noderelations
const nodepool
// xDO
function getAltitude
function toggleOSM
function SIPxXXD
// xSHOW
function TTinit
function TTmake
  let TTactive
  let TTtimeout
  const TTms
  const TToffset
  function TThide
  function TTshow
function show_mxbar
function show_mxlist
function show_cxlist
function hide_menus
function fit
function get_ds
function set_ds
function getLabel
function makeItems
function getItems
  const NR
// xEXEC
function close
function dispatch
function clickLI
// xKEYNAV
let items
let cur
let next
const LUT_hotkey
const LUT_keynav
function keynav
// xEVENT
function autohide_off
function autohide_on
function hotzone
function on_cxmenu
// xMENU
function mxmenu
  const mxlist
function cxmenu
  const cx
  const idx
  const overlay
  let pdX
  let pdY
// EXPORT
export const menus = { mxmenu, cxmenu }
// FOOTNOTES
xyz
/* FOOTNOTES
// ABBREVIATIONS
e     event
LI    list item
X,Y   co-ordinates
x,y,z throwaway names
// SHORTHAND
ALL NAMES are intentionally "Relational to Purpose or Parent (PP)" and itentionally hierachical.
file names:     PP punchy
function names: PP long
variable names: PP shorter and shorter
CAPS:           PP established
generic names:  generic ONLY allowed if PP context automatically clarifies a generic name meaning and MUST relate strictly to relevant specification
XX not xx:      signifies acronym
// GLARING OMMISSIONS
function typeahead
???
// NOTES
// note heirachy structure, this file is modularization preparation. the heirachy is being decided now and will knock on into the way the modules are split. 
// note heirachy is TOP DOWN: so MODULENAME=FILENAME > TOP LEVEL SCOPE > xNAME=FUTUREMODULENAME > functionNAME > letNAME > constNAME
// TOP LEVEL SCOPE
// A if something in this file is TOP LEVEL SCOPE it still needs to be organised under headings, by one of the // xNAMES. the reasoning is that this file is a preparation file for total modulation split. the resulting files will likely follow 'filename = xNAME'
// B if an entire xNAME is TOP LEVEL state it like so, for eg. '// xDS // TOP LEVEL SCOPE'
// QUESTIONS
if something doesnt make sense why, ASK
END */
```
