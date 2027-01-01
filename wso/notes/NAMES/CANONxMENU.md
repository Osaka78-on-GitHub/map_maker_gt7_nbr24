<!--version:20260101_11-->
<!--codename:wordshavemeaning-->
<!--changelog:why:dumping abbreviations and shorthand here, get it out of every file, planning to make it separate references down the track, trying to get more speed out of the browser, previously it was duplicated across many code files-->
<!--changelog:how:consolidate footnotes abbreviations and shorthand-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/NAMES/CANONxMENU.md-->
<!--note:by the nature of xMENU basicly being the seed of the entire xMAP group of files, this file will most probably become the defacto index for SIPxMAP-->
# CANON xMENU
This document is a simple attempt at canonical names for xMENU.js.
It relates to the entirety of SIPxGT7.
Any attempts to adhere to the concepts outlined in this here doc
will forever save everyone mountains of time.

GOOD LUCK WITH IT
```js
// FILE ID
// version:20260101_1
// codename:wordshavemeaning
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/NAMES/CANONxMENU.md
// language:Java Script
// purpose:illustrationonly
// order:top feeds bottom
// footnotes below
// concepts from abc to xyz is passed to MODPREP.LIVE
// MODPREP.LIVE attempts to conform the last working live xMENU.js to the concepts and orders laid out in this doc.
abc
// FILE ID =====
// IMPORT =====
import { mapOSM, mapAerial } from xBASEMAP
  const params
  const center
  const zoom
  const STORAGE_KEY
  const attributionOSM
  const mapOSM
  const attributionNBR
  const mapAerial
  let mapLOCK
  function mapSYNC
  export const basemap = { mapOSM, mapAerial };
import { keynav } from xKEYNAV
  let x, items, cur, next, pass;
  const LUT_keynav
  function keynav
  // hotkey
  // typeahead
  // keynav
  export { keynav }
import { tracks } from xTRACKS
  import { mapAerial } from xBASEMAP
  const LUT_track_coords
    NBR24
    NBRNords
  const trackpool
  function setTrack
  function getViewportLONLAT
  export const tracks
    setTrack
    LUT_track_coords
    trackpool
import { xDO } from xDO
  import {mapOSM, mapAerial} from xBASEMAP
  const { mapOSM, mapAerial } = basemap
  function toggleOSM
    const mOSM
    const visible
  function getAltitude
    const [lng, lat]
    const sources
  // wip function overlayformat
  // wip function overlayrender
  function SIPxXXD
  export const xDO = {
    toggleOSM
    getAltitude
    SIPxXXD
  }
// IMPORT DESTRUCTURE =====
const { mapOSM, mapAerial } = basemap
const { toggleOSM, getAltitude, SIPxXXD, } = xDO
// TOP LEVEL SCOPE =====
let activeMenu
let allCoords
let allOverlays
let clickSuppressNext
let anchor
let autohide_id
const autohide_ms
// xDS // TOP LEVEL SCOPE =====
const LUT_hotkey
const ds_mxbar
const ds_mxbtn
const ds_mxlist
const ds_cxdiv
const ds_cxlist
const ds_overlay
const nodes
const nodeIndex
const noderelations
const nodepool
// xSHOW =====
const mxbar
const mxbtn
const mxlist
const cxdiv
function show_mxbar
function show_mxlist
function show_cxlist
function hide_menus
function fit
function get_ds // Andy Dufresne - Book Keeper
  // LAST KNOWN FOCUS ANCHOR
function set_ds // Frank Oz - Corrections Officer
function makeItems
function getItems
  const NR
function getLabel
function TTinit
  let TTactive
  let TTtimeout
  const TTms
  const TToffset
  function TTshow
    const TTdesc
    const TT
  function TThide
  function findMI
  EL mouseover container
  EL mousemove container
  EL mouseout  container
  EL focusin   container
  EL focusout  container
function TTmake
// xEXEC =====
function clickrunner
  const DA
  const fn
function findDA
function dispatch
function close
EL click cxdiv
// xEVENT =====
function autohide_on
function autohide_off
function hotzone
// EVENT MANAGER PERFECT CALLS
EL click   document // CALL HOTZONE
EL keydown document // CALL KEYNAV
EL focusin document // FOCUS ANCHOR
// xMENU =====
function mxmenu
  EL focusin     mxbar
  EL focusout    mxbar
  EL mouseenter  mxbar
  EL mouseleave  mxbar
  EL pointerdown document
  EL click       mxlist
  EL click       mxbtn
function cxmenu
  const overlay
  EL beforeinput overlay
  const idx   //ddd
  const mapID
  function on_cxmenu
  EL contextmenu map
  let pdX, pdY
  EL pointerdown map
  EL pointerup   map
// EXPORT =====
export const menus = { mxmenu, cxmenu }
// FOOTNOTES =====
xyz
/* FOOTNOTES
// ABBREVIATION EXAMPLES
===== heading
DA    data action
el    element
EL    event listener
fn    function
idx   index
MI    menu item
TT    tooltip
X,Y   co-ordinates
x,y,z throwaway names
// SHORTHAND
CANON other code must conform
??    im not sure
wip   work in progress
ddd   duplicated
www   what im working on right now
xxx   code block edges
!!!   warning
// NAME PHILOSHOPHY
ALL NAMES are intentionally "Relational to Purpose or Parent (PP)" and itentionally hierachical.
file names:     PP punchy
function names: PP long
variable names: PP shorter and shorter
CAPS:           PP established
generic names:  generic ONLY allowed if PP context automatically clarifies a generic name meaning and MUST relate strictly to relevant specification
XX not xx:      signifies acronym
// GLARING OMMISSIONS
split function keynav into funcs keynav, typeahead, hotkey
// NOTES
// note heirachy structure, this file is modularization preparation. the heirachy is being decided now and will knock on into the way the modules are split. 
// note heirachy is TOP DOWN: so MODULENAME=FILENAME > TOP LEVEL SCOPE > xNAME=FUTUREMODULENAME > functionNAME > letNAME > constNAME
// TOP LEVEL SCOPE
// A if something in this file is TOP LEVEL SCOPE it still needs to be organised under headings, by one of the // xNAMES. the reasoning is that this file is a preparation file for total modulation split. the resulting files will likely follow 'filename = xNAME'
// B if an entire xNAME is TOP LEVEL state it like so, for eg. '// xDS // TOP LEVEL SCOPE'
// QUESTIONS
if something doesnt make sense why, ASK
// ISSUES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/issues
END */
```
