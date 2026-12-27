<!--version:20261227_1-->
<!--bugnum:1-->
<!--codename:perfectselection-->
<!--changelog:drafted state table-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/CLICK%20=%20ENTER%20=%20TAP.md-->
<!--relevant:STATE TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/-->
<!--relevant:STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md-->
## Affects: TOUCH AND MOBILE BROWSERS
## Description: 'CLICK = ENTER = TAP' is just simply broken atm.

the current setup is feels like

'CLICK = ENTER' but 'TAP = SELECT'

it is extremely difficult to
press the buttons on touch. I think it
may be because of focus logic developed during 
vivaldihitlist fix

very unfortunate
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


## BUG HUNTING NOTES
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



