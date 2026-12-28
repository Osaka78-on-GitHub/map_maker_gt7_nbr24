# CANON xMENU
This document is a simple attempt at canonical names for xMENU.js.
It relates to the entirety of SIPxGT7.
Any attempts to adhere to the concepts outlined in this here doc
will forever save everyone mountains of time.

GOOD LUCK WITH IT
```js
// version:20261228_3
// codename:wordshavemeaning
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/NAMES/CANONxMENU.md
// language:Java Script
// purpose:illustrationonly
// footnotes below

// TOP LEVEL SCOPE
let allOverlays
let allCoords
let activeMenu
let clickSuppressNext
let autohide_id

// xDS // TOP LEVEL SCOPE
const autohide_ms
const mxbar
const mxbtn
const cxdiv
const ds_cxdiv
const ds_cxlist
const ds_mxbar
const ds_mxbtn
const ds_mxlist
const ds_overlay
const nodes
const nodeIndex
const noderelations
const nodepool

// xDO
function SIPxXXD
function getAltitude
function toggleOSM

// xSHOW
function getItems
  const NR
function getLabel
function set_ds
function get_ds
function hide_menus
function fit
function makeItems
function TTmake
function TTinit
  let TTactive
  let TTtimeout
  const TTms
  function TTshow
  function TThide
function show_mxbar
function show_mxlist
function show_cxlist

// xEXEC
function dispatch
function clickLI
function close

// xKEYNAV
let items
let cur
let next
const LUT_hotkey
const LUT_keynav
function keynav

// xEVENT
function hotzone
function autohide_on
function autohide_off
function on_cxmenu
  let pdX
  let pdY

// xMENU
function mxmenu
  const mxlist
function cxmenu
  const overlay
  const idx
  const cx

// import/export
import { mapOSM, mapAerial } from xBASEMAP
export const menus = { mxmenu, cxmenu }

// FOOTNOTES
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
// NOTES
// note heirachy structure, this file is modularization preparation. the heirachy is being decided now and will knock on into the way the modules are split. 
// note heirachy is TOP DOWN: so MODULENAME=FILENAME > TOP LEVEL SCOPE > xNAME=FUTUREMODULENAME > functionNAME > letNAME > constNAME
// TOP LEVEL SCOPE
// A if something in this file is TOP LEVEL SCOPE it still needs to be organised under headings, by one of the // xNAMES. the reasoning is that this file is a preparation file for total modulation split. the resulting files will likely follow 'filename = xNAME'
// B if an entire xNAME is TOP LEVEL state it like so, for eg. '// xDS // TOP LEVEL SCOPE'
// QUESTIONS
// if something doesnt make sense why, ASK   
```
