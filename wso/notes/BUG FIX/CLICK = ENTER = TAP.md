<!--version:20261227_1-->
<!--bugnum:1-->
<!--codename:perfectselection-->
<!--changelog:drafted state table-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/CLICK%20=%20ENTER%20=%20TAP.md-->
<!--relevant:STATE TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/-->
<!--relevant:STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md-->
## bugnum:1
## codename:perfectselection
## Affects: TOUCH AND MOBILE BROWSERS
## Description: 'CLICK = ENTER = TAP' is just simply broken atm.

the current setup is feels like

'CLICK = ENTER' but 'TAP = SELECT'

it is extremely difficult to
press the buttons on touch. I think it
may be because of focus logic developed during 
vivaldihitlist fix

very unfortunate
## POTENTIAL FIXES
### convert list items to buttons
codename:buttlist
Suggested by: ASK BRAVE

**The fix** is to make the items natively interactive. One option:

```js
// buildItems() — change the template
`<li role="menuitem" tabindex="0" data-action="${fn}">${getLabel(fn)}</li>`
// to
`<button role="menuitem" tabindex="0" data-action="${fn}">${getLabel(fn)}</button>`
```

`<button>` is natively interactive. One tap = click. No focus-first dance. Same ARIA role. Same `data-action`. The click handler doesn't change — `e.target.closest('[data-action]')` still finds it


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



