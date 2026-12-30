<!--version:20261227_1-->
<!--bugnum:1-->
<!--codename:perfectselection-->
<!--changelog:wrapping up bug report. bug is dead, trying to find some idea of what killed this bug-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/CLICK%20=%20ENTER%20=%20TAP.md-->
<!--relevant:STATE TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/-->
<!--relevant:STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md-->
## Description: 'CLICK = ENTER = TAP' is just simply broken atm.
## Affects: TOUCH AND MOBILE BROWSERS

the current setup is feels like

'CLICK = ENTER' but 'TAP = SELECT'

it is extremely difficult to
press the buttons on touch. I think it
may be because of focus logic developed during 
vivaldihitlist fix

very unfortunate

## As of 20261231 this BUG IS CONFIRMED DEAD
I dont know exactly how i killed it but i tried to document it in the end of the notes below
this is ASK BRAVES best guess based on a diff of xMENU and the bug report. and I pretty much agree. The way the code was timing things on screen when this bug was wreaking havoc was a breeding ground for this family of bugs. Now we are running things in an orderly fashion and sequences of events can happen in a natural order with out a demolition derby every 5 seconds
## ASK BRAVE BEST GUESS
No. Those two are it.

1. **Tooltip `setTimeout(2000ms)`** — removes the physical obstacle at tap coordinates
2. **`rAF(() => anchor.focus())`** — gives the phone one frame to settle the DOM mutation before focus moves, so the next tap starts from a clean state

Everything else in the diff is renames or restructuring with no behavioral change to the tap path. The bug can't survive without both of those in place. Lock it in.

## COPILOT's BEST GUESS at it
The strongest candidate is the tooltip change: at the first report, `xMENU.js` showed tooltips immediately on hover/focus. Later, commit [`86e4d7069b70`](https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/commit/86e4d7069b70) increased the tooltip delay to **2 seconds**. That fits the reported touch problem: a tooltip could otherwise appear under the finger and interfere with tapping the menu item.

I’m less convinced that `requestAnimationFrame(...focus())` was the change that killed it: focus scheduling was already present in the original snapshot, while the later anchor-focus refactor was a separate change. So my current read is: **the delayed tooltip is the likely fix; the focus change may have contributed, but the history alone doesn’t establish that.**

## POTENTIAL FIX 1
### convert list items to buttons
codename:buttmenu

Suggested by: ASK BRAVE

**The fix** is to make the items natively interactive. One option:

```js
// buildItems() — change the template
`<li role="menuitem" tabindex="0" data-action="${fn}">${getLabel(fn)}</li>`
// to
`<button role="menuitem" tabindex="0" data-action="${fn}">${getLabel(fn)}</button>`
```

`<button>` is natively interactive. One tap = click. No focus-first dance. Same ARIA role. Same `data-action`. The click handler doesn't change — `e.target.closest('[data-action]')` still finds it

#### TESTED but failed
```js
function buildItems(ctx) {
  return getItemsFor(ctx)
    .map(fn => {
      const t = nodeIndex[fn].tags;
      const describedBy = t.tooltip ? ` aria-describedby="tip-${fn}"` : '';
//www testing variations on this return for bug buttmenu
      //AA x original code 
      // AA return `<li role="menuitem" tabindex="0" data-action="${fn}"${describedBy}>${getLabel(fn)}</li>`;
      // BB x button
      // BB return `<button role="menuitem" tabindex="0" data-action="${fn}"${describedBy}>${getLabel(fn)}</button>`;
      // CC x tabindex redundant on button maybe
      return `<button role="menuitem" data-action="${fn}"${describedBy}>${getLabel(fn)}</button>`;
//www
    })
    .join('');
}
```
## POTENTIAL FIX 2
### Handshake with mouse or touch
codename:lipolite

Yeah, here's an alternative that keeps the `<li>` entirely.

**Bind the action to `pointerdown` for touch, keep `click` for mouse/keyboard.**

```js
list.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'touch') return;
  const el = e.target.closest('[data-action]');
  if (!el) return;
  e.preventDefault();
  const fn = el.dataset.action;
  dispatch(fn, {});
  close();
});
```

**Why this works:**

- `pointerdown` fires on first physical contact with the screen, regardless of whether the element is NI or PF. No focus-first dance.
- `e.preventDefault()` on `pointerdown` suppresses the compatibility mouse events (mousedown, mouseup) that would otherwise trigger the browser's "first tap = focus" behavior.
- `e.pointerType !== 'touch'` guard means mouse and keyboard paths are completely untouched — the existing `click` handler and KEYNAV LUT keep working exactly as they do now.

**Tradeoff:** `pointerdown` fires before the finger lifts. If a user touches a menu item and then drags away, it still triggers. For a menu that's probably fine — you don't want to scroll from a menu item anyway.

**What this means for the state table:**

| Input | Mechanism |
|-------|-----------|
| CLICK (mouse) | `click` handler → `dispatch()` → `close()` |
| ENTER (keyboard) | `document.activeElement.click()` → same |
| TAP (touch) | `pointerdown` handler → `dispatch()` → `close()` |

All three still converge on `dispatch()`. The state table holds. The `<li>` stays. No DOM changes, no CSS changes, no nesting bugs.

I'm not 100% certain this will behave identically across all mobile browsers (WebKit vs Blink have subtle differences in what `preventDefault()` on `pointerdown` suppresses). Worth a quick test on your target device.

### tested but failed
```js
// list Event Listener
// www
// testing for bugfix lipolite

  function clickList(e) {
    const li = e.target.closest('[data-action]');
    if (!li) return;
    const fn = li.dataset.action;
    dispatch(fn, {});
    close();
  }
// AA click 
  list.addEventListener('click', (e) => {clickList();});

// BB x lipolite v2
  list.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    clickList();
  });
// www
```

## Potential fix 3
codename:amiexecuting
### OSAKA
ive got a feeling it was clean

but something is happening

on mobile

like this

first tap to focus

long tap to select

once selected can click

does that make sense from the code

what should happen is some sort of focus handler

which checks

am i an execution point ?

yes execute

no focus
#### BRAVE
Yes, your mental model is exactly right. That's the PF behavior:

| Tap | What happens |
|-----|-------------|
| 1st | `focus` fires (browser's native PF behavior) |
| 2nd | `click` fires (element is now focused, browser activates) |

And your proposed fix is clean: **use `focusin` as the execution trigger for touch.** The browser already does the "first tap = focus" part for you. You just intercept that focus and say "this is an execution point, run it."

The one thing you need to solve: **distinguish touch-focus from keyboard-focus.** Otherwise arrow keys would execute every item they pass through.

The standard pattern (confirmed by the `what-input` library and the `keyboard-focus` pattern):

```js
let touchFocus = false;

document.addEventListener('pointerdown', (e) => {
  touchFocus = (e.pointerType === 'touch');
}, { capture: true });

list.addEventListener('focusin', (e) => {
  if (!touchFocus) return; // keyboard or mouse — let it just focus
  touchFocus = false;
  const li = e.target.closest('[data-action]');
  if (!li) return;
  const fn = li.dataset.action;
  dispatch(fn, {});
  close();
});
```

**Event chain per input:**

| Input | Sequence |
|-------|----------|
| TAP | `pointerdown` (sets flag) → `focusin` (sees flag, executes) |
| ArrowDown | `focusin` (no flag, just focuses) → KEYNAV handles |
| ENTER | `document.activeElement.click()` → `click` handler |
| Mouse CLICK | `pointerdown` (flag = false) → `click` handler |

**Why this is better than the pointerdown-dispatch approach:**

- No `preventDefault()` needed — you're not fighting the browser
- No double-fire risk — `focusin` fires once per focus change
- No `justDispatched` flag or timing hacks
- The existing `click` handler stays untouched for mouse + Enter
- Keyboard nav is completely unaffected

**State table update:**

| State | Input | State |
|-------|-------|-------|
| show | TAP (→ focus) | execute |
| focus | CLICK | execute |
| focus | ENTER | execute |

`CLICK = ENTER = TAP` still holds. TAP just arrives via `focusin` instead of `click` because the browser's PF pipeline routes it there first.

This keeps `<li tabindex="0">` as-is. No DOM changes, no CSS changes, no button nesting.


## BUG HUNTING NOTES
## OSAKA
i mean tell me this then


what else stops taps reaching execute

other than focus

on the mobile context menu

name the entire list of possibilities
## BRAVE
Here's the full list, in order of likelihood for your context menu specifically:

| # | Blocker | Why it eats the tap |
|---|---------|-------------------|
| 1 | `map.on('pointerdown')` | Fires on **any** touch over the map. Closes the menu (`display: none`, `inert: true`) **before** the tap resolves to a click or focusin on the item. The menu is gone by the time the browser would fire `click`. |
| 2 | `suppressNextClick` | Set by `onContextMenu` (intentional) and by `map.on('pointerup')` when finger moves > 5px. If stuck `true` from a previous interaction, the document click handler bails immediately. |
| 3 | `inert = true` | If the menu is `inert` at the moment the tap's `click`/`focusin` fires, the element is unclickable. Set by `closeAllMenus()`, `map.on('pointerdown')`, and the outside-click handler. |
| 4 | `display: none` | Same effect as inert for hit-testing. If the menu is hidden before the tap resolves, `e.target` is whatever is underneath (the map). |
| 5 | `allPendingCoords[i] === null` | The cxMenu click handler loops over overlays and only dispatches if `allPendingCoords[i] !== null`. If `closeAllMenus()` ran (which does `.fill(null)`), the loop finds nothing and silently does nothing. |
| 6 | `hotzone(e)` | `e.clientY < 89 && e.clientX < 89`. If the context menu renders in that top-left corner, the document click handler swallows it. |
| 7 | OpenLayers gesture interception | The map treats pointerdown+pointerup as a potential pan/zoom. If it "wins" the gesture, the event may not propagate to the menu element normally. |
| 8 | `z-index` / stacking context | Context menu is `z-index: 8`. If an overlay or map element creates a higher stacking context above it, the tap hits that element instead. |

**The big one is #1.** Your context menu is positioned over the map. Every tap on it also fires `map.on('pointerdown')`, which closes the menu. That's a race between "the map closes the menu" and "the browser fires click/focusin on the item." The map wins because `pointerdown` fires before `click` or `focusin`.

That's why the main menu works (it's in a fixed bar, not over the map) and the context menu doesn't.


## OSAKA
can you find me an example in js specification or some docs

how to do this

im getting absolutely sick of these guessing games

## BRAVE
Here are the exact spec/doc statements that answer your question:

## MDN — `click` event

> "Any user interaction that is equivalent to a click, such as pressing the Space key or Enter key while the element is focused. **Note that this only applies to elements with a default key event handler, and therefore, excludes other elements that have been made focusable by setting the tabindex attribute.**"

Source: https://developer.mozilla.org/en-US/docs/Web/API/Element/click_event

## MDN — ARIA `button` role

> "For native HTML `<button>` elements, the button's onclick event fires for mouse clicks and when the user presses Space or Enter while the button has focus. **But if another tag is used to create a button, the onclick event only fires when clicked by the mouse cursor, even if role='button' is used.** Because of this, separate key event handlers must be added to the element so that the button can be triggered when the Space or Enter key is pressed."

Source: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/button_role

## W3C Pointer Events spec

> "Calling `preventDefault` during a pointer event **MUST NOT** have an effect on whether `click`, `auxclick`, or `contextmenu` are fired or not."

Source: https://www.w3.org/TR/pointerevents3/

---

**What this means for your situation:**

The spec is unambiguous. A `<li tabindex="0">` has **no activation behavior**. It's focusable, but the browser has no native "activate on tap" logic for it. The `click` event fires after the browser's internal focus-then-click sequence, which on touch is two physical taps.

The documented solution for "I want a non-button element to behave like a button" is: use a `<button>`. The MDN ARIA doc says it plainly — if you don't use `<button>`, you must write your own keydown handlers, and the touch behavior is left to you to solve.

There is no spec-blessed way to make `<li tabindex="0">` single-tap-execute. The pointerdown hack is a workaround, not a spec pattern. The `<button>` is the spec pattern.

So the question isn't "how do I make the li work" — it's "why did the button nesting happen, and can we get it working cleanly?" That's the actual bug to solve.


## OSAKA
hi buddy, i havent forgotten about you.

im working on a state table for 
ENTER = CLICK = TAP

the reason is because something is fundamentally messed up with what im doing there

selecting a menu item or context menu item is almost impossible on a TAP device

can you please write what is the current code saying should happen
on every CLICK = ENTER = TAP?

and is it the same mechanism every time within the current code?

and im guessing focus is blocking the TAP

what do you say?
## BRAVE
**Current code, every path to "select an item":**

| Input | Mechanism |
|-------|-----------|
| CLICK (mouse) on li | `list`/`cxMenu` click handler → `e.target.closest('[data-action]')` → `dispatch()` → `close()` |
| ENTER on li (LUT) | `document.activeElement.click()` → fires the same click handler |
| TAP on li | browser fires `click` → same handler |

Same mechanism. All three converge on the `click` event. ENTER literally calls `.click()`.

**Is focus blocking TAP?**

Yes. That's the whole problem.

`<li tabindex="0">` is **focusable but not natively interactive.** Mobile browsers treat it differently from a `<button>`:

| Element | First tap | Second tap |
|---------|-----------|------------|
| `<button>` | fires `click` (done) | — |
| `<li tabindex="0">` | focuses it (no click) | fires `click` (done) |

Two taps per item. On a touch device, that's the "almost impossible" feeling. You tap, nothing happens (it focused), you tap again, it works.
## OSAKA says
Brave suggests POTENTIAL FIX here:
## BRAVE
**The fix** is to make the items natively interactive. One option:

```js
// buildItems() — change the template
`<li role="menuitem" tabindex="0" data-action="${fn}">${getLabel(fn)}</li>`
// to
`<button role="menuitem" tabindex="0" data-action="${fn}">${getLabel(fn)}</button>`
```

`<button>` is natively interactive. One tap = click. No focus-first dance. Same ARIA role. Same `data-action`. The click handler doesn't change — `e.target.closest('[data-action]')` still finds it.

That's the whole fix. One word in the template. `li` → `button`. One tap on mobile. ENTER still works (buttons respond to Enter natively). Keyboard nav unchanged.
## OSAKA
what is the critical distinctions here

i can CLICK on nothing or something
or something that does something

or I can CLICK to select or execute or what not
and then theres DRAG, DOUBLE CLICK etc

but how to say that in JS terms relevant to this bug

at the moment the site feels like this
ENTER = CLICK and TAP = SELECT
which is killing the site
## BRAVE 
The critical distinction is **natively interactive** vs **programmatically focusable**.

| Category | Elements | First TAP | Second TAP |
|----------|----------|-----------|------------|
| Natively interactive | `<button>`, `<a href>`, `<input>`, `<select>` | `click` fires | — |
| Programmatically focusable | anything with `tabindex="0"` | `focus` fires | `click` fires |

Your `<li tabindex="0">` is in the second category. The browser's touch pipeline doesn't know it should activate on first tap. It only knows "focusable, tap to focus."

**In JS terms, the events that fire:**

| Input on `<button>` | Events |
|---------------------|--------|
| TAP | `pointerdown` → `pointerup` → `click` |

| Input on `<li tabindex="0">` | Events |
|------------------------------|--------|
| First TAP | `pointerdown` → `pointerup` → `focus` |
| Second TAP | `pointerdown` → `pointerup` → `click` |

That's the bug. The `li` is in the wrong category. One word in `buildItems()`: `li` → `button`. It moves into the first category. First tap = `click`. Done.

ENTER is unaffected. Both `<button>` and `<li tabindex="0">` fire `click` on ENTER when focused. The LUT doesn't change.




## OSAKA

I asked copilot im trying to figure out how i killed this bug

i ended up calling is CLICK=TAP=ENTER because that is what i think the ui should be

but this is the first record of me documenting the bug


what i need to know is what was the state of xMENU.js at the time of this bug report?

xMENU.js is here
xMENU https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xMENU.js

# COPILOT
At the time of the first bug report—**December 27, 2026 at 02:43 UTC**—`xMENU.js` was version **`20261226_3`**, codename **`hitlistvivaldifix`**. The exact file snapshot is [pinned to the report commit](https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/9daa01e100230973e7a5fbdffd16f3342c58bc79/tools/SIPxMAP/xMENU.js); its file blob was `e2ba50b78bad8e0db7405e8e9c5c81aaf63d4738`.

For the reported **Tab-skips-basemap** bug, the key detail is that this version has keyboard handling for Enter, arrows, Home, End, and Escape—but **no Tab handler**. The menu button and list had `tabIndex: 0` (the list was initially inert and hidden), so Tab navigation was left to the browser’s normal DOM order. That means this snapshot doesn’t show a special `TAB → basemap` behavior in `xMENU.js`; the basemap’s placement or focusability may have been controlled elsewhere. The report itself is in [`LIVE BUGS.md` at that commit](https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/9daa01e100230973e7a5fbdffd16f3342c58bc79/wso/notes/BUG%20FIX/LIVE%20BUGS.md).


## BRAVE
**GOAL: xTRACKS.js**

You're right, scrap the contenteditable theory. Here's the actual killer:

**The tooltip delay.**

Bugged version — tooltip renders **synchronously** on `mouseover`:

```js
container.addEventListener('mouseover', (e) => {
    const li = e.target.closest('[role="menuitem"]');
    if (li) show(li, e.clientX, e.clientY);
});
```

On a phone, the first tap fires the compatibility mouse events (`pointerdown` → `pointerup` → `mouseover` → `click`). The `mouseover` fires **between** `pointerup` and `click`. The tooltip `<span>` gets positioned at the cursor coordinates — which is exactly where the finger is — and **physically covers the `<li>`** before `click` resolves. Second tap hits the tooltip, not the item.

Live version — tooltip is **delayed 2000ms**:

```js
const TTms = 2000;
// ...
container.addEventListener('mouseover', (e) => {
    const MI = findMI(e);
    if (!MI) return;
    clearTimeout(TTtimeout);
    TTtimeout = setTimeout(() => TTshow(MI, e.clientX, e.clientY), TTms);
});
```

The tooltip never appears during the tap sequence. Both taps land on the `<li>`. The phone's focus-then-click pipeline completes uninterrupted.

That's your "timing of render to give phone a split second to focus" — it's the `setTimeout` on the tooltip. And "tooltips blocking the cursor" is the same thing: the tooltip was a physical obstacle at the tap coordinates.

One code change killed it: **synchronous `show()` → `setTimeout(2000ms)`**.


**GOAL: xTRACKS.js**

Yes. One place. In the live version, `get_ds()`:

```js
function get_ds() {
  set_ds(document.getElementById("main-menu-button"), ds_mxbtn);
  set_ds(document.getElementById("main-menu-list"), ds_mxlist);
  set_ds(document.getElementById("main-menu-bar"), ds_mxbar);
  set_ds(cxdiv, ds_cxdiv);
  activeMenu = null;
  
  // LAST KNOWN FOCUS ANCHOR
  requestAnimationFrame(() => {
    anchor.focus();
  });
}
```

This is called from `close()` which is called from the click handler after `dispatch()`.

**What it does to the tap path:**

1. Tap resolves → `click` fires → `dispatch()` → `close()` → `get_ds()`
2. Synchronously: menu gets `inert = true`, `display: none`
3. **Next frame (~16ms):** `anchor.focus()`

The bugged version's `ds()` / `closeAllMenus()` does steps 1–2 but **never restores focus**. The element that had focus is now inert/hidden, so focus drops to `<body>`. The phone's touch pipeline for the *next* interaction starts from a broken focus state.

The rAF gives the browser one frame to settle the DOM mutation (inert + display:none) before moving focus. That's your "split second to focus" — not a full second, but one frame. Enough for the phone to not have a dangling focus reference when the next tap arrives.

That's the only rAF in the click→close path. `show_cxlist` and `show_mxbar` also use rAF but for *opening* focus, not closing.

## OSAKA says
Im going to ask you for a massive favour

and i dont really care if you can fulfill it either way

im just test driving you

this  is the request

keep in mind

dont flood yourself

the request

are you able to look at the history of xMENU.js

and discern which code changes killed this bug with absolute certainty

or if not high degree of certainty

or if you dont have that ability let me know


i think you should be able to do that quite quickly

would you like to help??

## COPILOT
Yes—I can help, and the history gives a **high-confidence candidate, but not absolute proof**.

The strongest candidate is the tooltip change: at the first report, `xMENU.js` showed tooltips immediately on hover/focus. Later, commit [`86e4d7069b70`](https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/commit/86e4d7069b70) increased the tooltip delay to **2 seconds**. That fits the reported touch problem: a tooltip could otherwise appear under the finger and interfere with tapping the menu item.

I’m less convinced that `requestAnimationFrame(...focus())` was the change that killed it: focus scheduling was already present in the original snapshot, while the later anchor-focus refactor was a separate change. So my current read is: **the delayed tooltip is the likely fix; the focus change may have contributed, but the history alone doesn’t establish that.**





