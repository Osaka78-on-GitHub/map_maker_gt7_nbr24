// version:20261231_1
// codename:fruitspanner
// changelog:drafted initial version of this file, this file is wip, im not sure if i will use this file as a source for all other LUTs yet or if i will feed this file directly to the live code.
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xLUTS.js
// live:https://osaka78-on-github.github.io/map_maker_gt7_nbr24/
// ref:STATE_TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES
// footnotes below
// PURPOSE: this document represents the DEFAULT STATE of everything in SIPxGT7 big enough for a LUT or STATE TO STATE TABLE. The file at this stage is not yet the final source of truth on the data in the LUTs because that is maybe for the end game. For now this file is basicly my thoughts on LUTs in relation to SIPxGT7
/* INDEX
LUTs for xBASEMAP
  const ds_mapOSM
  const ds_mapAerial
LUTs for xMENU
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
LUTs for xKEYNAV
  const LUT_keynav
LUTs for xTRACKS
  const TRACKS
*/
// ===== LUTs for xBASEMAP
// cur:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xBASEMAP.js
const ds_mapOSM = {
  aria: {
    "aria-label": "OpenStreetMap",
  },
  prop: {
    "tabIndex": 0,
  },
};
const ds_mapAerial = {
  aria: {
    "aria-label": "Aerial",
  },
  prop: {
    "tabIndex": 0,
  },
};

// ===== HOTKEYS
// this is an extremely bad way in my opinion to manage hot keys for an entire system, this code is buried deep in the file it comes from at the call Keynav site, and it is the only place its referenced currently in the live code. totally unmanageable. hotkeys are going to be useful for MAPMAKINGTOOLS, DEVTOOLS, KEYNAV and pretty much every other keyboard heavy UI for SIPxGT7. none of those things need to know anything about the other. and i dont want to remember what goes where. i want to control the LUTs and the code knows what to do with the LUTs. I dont want to spend hours digging in spaghetti to add a hotkey or figure if my hotkey clashes with talkback or something
// CALL KEYNAV
document.addEventListener('keydown', (e) => {
  keynav(e, {
    hotkeys: { m: show_mxbar, o: toggleOSM },
    pass: get_ds,
  })
});
// ===== LUTs for xTRACKS
const TRACKS = {
  NBR24: {
    "BL": [ 6.918377678762595, 50.321462286836520 ],
    "TR": [ 7.007043839611290, 50.381951103066484 ],
  }
  // suzuka goes here next
  // then bathurst
  // then the rest of NBR
  // then move on and do the rest later
};
// END =====
/* FOOTNOTES
## SHORTHAND
CANON  other code must conform
??     im not sure
//xxx  code block edges
//wip  work in progress
//www  what im working on right now
//!!!  warning
//ddd  duplication
// ABBREVIATIONS
el         element
EL         event listener
MI         menu item
X,Y        co-ordinates
x,y,z      throwaway names
XX not xx: signifies acronym
*/
/*NOTES
== NODES LUTS ARE CANON. for now... i know they are hard to read, but they are not impossible to read. but apparently that is one of the fastest known methods for computers to read massive amounts of human readable tags for things like LIVE TRAFFIC, MACHINE LEARINING, DATA FEEDS, Navigation from Pitlane to Aremburg, or styling overlays based on user map edits. and that is a massive part of the END GAME. this project is specifically designed to be state of the art by the end.
== COMMAS every LUT line should assume more is coming, so use commas on every line if syntax allows. im tired of uploading stuff to live twice for commas
== CONSISTENCY every LUT should be basicly interchangeable. I am trying to arrive at the fastest format for development stage and massive amounts of tags, how OSM handles that problem, as you can see in the NODES LUTs.
Whatever works best in that regard will end up being the standard pattern, and every other LUT and piece of code will necessarily need to conform to that format.
== DUMB SHIT if you think im doing dumb shit, im open to any suggestions about good shit
== DONT ASSUME ANYTHING. the code is WIP, know the end before the beginning. If you dont know ASK. This understanding is critical to avoid mountains of spaghetti
== DONT ADD stuff to the LIVE LUTS from here just because its here. The LIVE LUT is only what is needed to run the current code fast in the development stage.
== NAMES are critical to get right. I dont care if you cant understand my names or not. I do care if i cant understand your names or not. This is a logically simple problem to solve. READ my NAMES page. This understanding is critical to avoid mountains of spaghetti


*/


