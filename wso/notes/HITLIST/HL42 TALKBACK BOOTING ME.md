version:20261231_1

=== STATUS testing

=== TAB INDEX (BIN)

=== LANDING ZONE

=== DESCRIPTION: TALKBACK BOOTING ME

## TEST PASS WOULD BE
TalkBack on → open dropdown → execute item → cursor stays on button.   

42. rAF not enough for TalkBack. li is destroyed (inert+display:none) BEFORE rAF fires.
TalkBack cursor is on the li, node vanishes, TalkBack falls to browser chrome before anchor.focus() lands.

Fix: anchor.focus() in clickrunner BEFORE close(). TalkBack sees li→button→(li gone). No orphan moment.   

## 42 — rAF not enough for TalkBack

STATUS: [T]

## TRIED
- rAF after close() → browser focus correct, TalkBack still drops
## TESTING
// version:20261231_5
// changelog:give clickrunner control of focus for a sec before close
// file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xMENU.js

- anchor.focus() before close() in clickrunner → not yet tested
```js
// xEXEC =====
function clickrunner(e) { 
  const DA = findDA(e);
  if (!DA) return;
  const fn = DA.dataset.action;
  dispatch(fn, {});
  anchor.focus(); <-this line
  close();
}
```
## FIX
Move anchor.focus() to before close() in clickrunner.
## TESTED FAILED
Talkback still booting be from menu dropdown to browser address bar blue rectangle on info and main menu button has correct white focus ring
