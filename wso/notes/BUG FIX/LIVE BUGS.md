<!--version:20261231_1-->
<!--version:bugslive-->
<!--changelog:confirmed dead BUGNUM1 Description: 'CLICK = ENTER = TAP' is just simply broken atm. moving him to DEAD BUGS-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/BUG%20FIX/LIVE%20BUGS.md-->
<!--rel:BUG FIX https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/BUG%20FIX/-->
<!--rel:DEAD BUGS https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/BUG%20FIX/DEAD%20BUGS.md-->



# LIVE BUGS
## BUGNUM: 1
Description: 'CLICK = ENTER = TAP' is just simply broken atm.

URL : https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/BUG%20FIX/CLICK%20%3D%20ENTER%20%3D%20TAP.md
## BUGNUM: 2
Description: TALKBACK LZ Talkback boots me on toggle OSM

URL : https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/BUG%20FIX/TALKBACK_BOOTING_ME.md

## OSAKA BUG FINDS
## Main Menu button in focus > TAB > is not landing on basemap when it should, it skips BM like BM is not in the tabindex 

## BRAVE BUG FINDS
## hotzone missing activeMenu = bar.

The inline handler sets display and focuses but never sets activeMenu. Typeahead gate checks activeMenu && activeMenu.contains(...). After hotzone, activeMenu is null. Typeahead dead.

## map pointerdown leaves inconsistent state.

map.on('pointerdown', (e) => {
    if (activeMenu) {
      activeMenu.style.display = 'none';
      activeMenu.inert = true;
      activeMenu = null;
    }

If activeMenu is bar, this hides the bar but doesn't call ds(). Button still says aria-expanded: "true". List still inert: false, display: block. Bar is hidden but the internal state is "open."

Next M key press: showBar() shows the bar, but the list is already visible. You see the list without clicking the button.

Fix: call ds() when activeMenu === bar, or just call closeAllMenus() for any activeMenu.

## KEYNAV list.Escape orphans cxMenu
The handler is () => { ds(); btn.focus(); }. ds() resets the main menu and sets activeMenu = null. It doesn't touch cxMenu. So if you Escape out of the context menu's list, the cxMenu stays visible, inert: false, and the document click handler can't close it (it checks activeMenu === cxMenu, which is now null).

Fix when you get there: the Escape handler needs to close cxMenu when it was the active menu. Or just call closeAllMenus() instead of ds(); btn.focus().

