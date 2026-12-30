<!--version:20261230_1-->
<!--codename:thereandback-->
<!--changelog:first drafting of formal document for Tab Index in relation to SIPxGT7-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/TAB%20INDEX.md-->
<!--spec:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/TAB_SYSTEM.md-->
<!--rel:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/TABINDEX.md-->

# TAB INDEX
## THERE AND BACK
This document is a simple statement of: 

A. Why TABINDEX is a fundamental building block for SIPxGT7

B. How TABINDEX is utilized for A.

## WHY TAB INDEX?
An underlying philosophy of this project is standard browser on mobile and desktop.
Which has basicly boiled down to Chrome browsers, 
because Safari and FF ruled themselves out 
by not reading a live telemetry file at 60hz.

The long answer to why the above is elsewhere in this repo.

The gist of it is NEW IS NOT TRUE. TAB was first, get in line buddy.

Another underlying philosophy of SIPxGT7 is prefer builtins.
Again, the long answer to why is elsewhere.

TAB INDEX as a concept, tool and practical reality 
is ticking both of the above extremely emphatically.

And the free money for SIPxGT7 from TAB INDEX 
has already been significantly substantial, 
prior to writing this doc.

AKA the knock on effect.

BTW Knock on can be good or evil.

FYI Tab Index knock on has been mostly good so far...

## HOW TAB INDEX?
### WHO GETS WHAT?
X. X is basicly, anything Talkback needs to reach is `TABINDEX = 0`
### WHEN?
I'm undecided at this stage between the following A and B.

A. First TAB STOP: Main Menu Button

B. First TAB STOP: Aerial Basemap

and I may try to control this more later by methods such as

## TABINDEX 0,1,2,3

This is similar to how bridge, underpass, base layer, water, work on OpenStreetMap.

But for now I'm doing X and leaving it to the browser to decide.

## LANDING ZONE (LZ) AND DEFAULT STATE (DS)
Tab Index is a massive part of this piece of the puzzle.
This will be discussed elsewhere. But the gist of how this puzzle piece fits is
the DS needs a fall back or LZ to be predictable, especially for Talkback (TB). 
X does not provide that predicability, thus the consideration of:

```
A || B || C || ? = LZ 4 DS && TB = :)
```

GOOD LUCK WITH THAT



## TABINDEX -1
I don't intend to use this method at this stage,
because it is double stating a given.

Tab Index by nature is like a map, you're on it or you're not.

'Tabindex -1' is saying to someone who already knows, 

"No I mean it, I really really do mean it really. 
Really I do, I really really really don't want to be on the Tab Index."

## But the danger of ommitting TABINDEX -1 is someone assuming you missed it.
but what ever.

## WARNING
Please understand that ANY attempt to control 
the Tab Index in ANY way contrary to 
what Talkback or Standard Browser expects 
is not acceptable to SIPxGT7 philosophically.

## SPECIFICATION
TAB_SYSTEM.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/TAB_SYSTEM.md

## NOTES
*the 37 below doesn't reckon about why, and how autohide blocks main menu button,
but just because you can't see Our Father In Heaven right now,
doesn't mean He's not Number 1.
I'm not saying Jesus is a main menu button or that main menu should be number 1.*
### From HITLIST
37. Tabindex isnt passing from start to osm to aerial

the order should be
1. browser top
2. menu button
3. Left or top map
4. right or bottom map

but it is like this
1. browser top
2. left top map
3. right bot map
4. menu button

Main Menu button should always be 1st after browser passes focus to page

## NOTES
I passed the above to ASK BRAVE and this is what he had to say about it:

## ASK BRAVE says
There it is. `#main-menu-bar` is third in the DOM. Maps are first and second. That's why the button tabs last.

Move it to the top:

```html
<body>
  <div id="main-menu-bar">
    <button id="main-menu-button">Menu</button>
  </div>
  <div class="basemap" id="mapOSM"></div>
  <div class="basemap" id="mapAerial"></div>
  <!-- scripts -->
</body>
```

It's `position: fixed` — DOM position has zero effect on where it appears on screen. Only on tab order. First in DOM = first tab stop. No `tabindex="1"`, no positive tabindex. Just where it lives.

That's hitlist 37, solved. One div moved.



