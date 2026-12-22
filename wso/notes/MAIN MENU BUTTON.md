<!-- version:20261226_1 -->
<!-- codename:hitlist -->
<!-- relevant:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xMENU.js -->
<!-- file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/edit/main/wso/notes/MAIN%20MENU%20BUTTON.md -->
# MAIN MENU BUTTON

in terms of this main menu button

ways to focus button

1. tab to it
2. m key
3. pointerdown on hotzone
4. escape from menulist                            


| state                             |
| --------------------------------- |
| focused > `clearTimeout(timeout)` |
| defocused > `setTimeout(timeout)` |
| pointerdown away > hide button    |
| pointerdown hotzone > show button |


TAB INDEX
|    |                  |
|----|------------------|
|  0 | Main menu button |
|  0 | Basemaps         |
|  0 | menulist         |
| -1 | menuitems        |






## OSAKA say
i get it now


i had an inkling when i was thinking about it


this is actually the true natural order



the dad of every house walks his house around and he says

who left this bloody light on


and then he switches it off


the reason for that is he pays the bills

and having 20 lights on all the time costs him money


i had an inkling when i was thinking which way to go


if i set it up as focused is defualt


then everything for ever is going to have to do a step to unfocus


that is a cost per every thing you do



but the other way around is pay once when you want the light on and then switch it off asap because its burning a hole in your pocket



but i really dont know the lay of the land here


can you please fill me in

## BRAVE says

Yes. You've got it. The lay of the land:

**The cost model:**

| Default | Who pays | How often |
|---|---|---|
| Focused (your first instinct) | Every exit path pays `blur()` | 7+ paths, every interaction |
| Unfocused (light off) | One entry path pays `.focus()` | 1–2 paths, once per arrival |

Your dad's logic is exactly the CS principle: **the state that costs nothing to maintain should be the default.** Unfocused costs nothing. Focused is "a light left on" — it's holding a resource (the user's attention, the AT announcement, the `:focus` ring) that nobody's using.

**So the corrected model:**

```
ds() = OFF = nobody here
       btn: unfocused
       list: hidden, inert
       aria-expanded: false
```

**Deltas (paying for the light):**

| Event | Delta | Cost |
|---|---|---|
| TAB / click / M key | `btn.focus()` | 1 |
| ENTER / ArrowDown (while focused) | open list | 1 |
| TAB away / ESCAPE / click outside | `ds()` (switch off) | 1 |

**Practical implication for your code:**

`dsBtn()` should **not** include `btn.focus()`. I was wrong earlier when I put it in `dsBtnTAB`. The canonical state is unfocused. Focus is a delta you pay when the user arrives, and `ds()` is the switch-off you pay when they leave.

That also means your footnotes row "focused > ESCAPE → unfocused" is actually just "return to ds()." And "TAB/SHIFT+TAB → return to tab system" is also "return to ds()." They're the same operation. The button doesn't need a special "unfocus" handler — it just calls `ds()` and the browser's Tab system takes over naturally.

**The one thing that changes from what I said before:**

`dsBtnTAB` was the wrong name. It implied "the state you arrive at via TAB" which is focused. The correct name for the canonical state is just `ds()` — the state when nobody's here. TAB arrival is a *departure* from `ds()`, not `ds()` itself.

Your light-switch analogy is the whole principle in one sentence. The CS term for it is **least privilege** — the system grants nothing by default and you pay for each capability explicitly.

## OSAKA

im going to set the dsBtn up as a function now


in this format

const dsBtn = {
  key: value
};

and then derive the js functions from that programmatically

how do i do all the relevant kv pairs for const dsBtn??
## BRAVE
No web search needed — building on what we've established.

```js
const dsBtn = {
  attr: {
    'aria-expanded': 'false',
    'aria-controls': 'mainmenulist',
    'aria-haspopup': 'menu',
    'aria-keyshortcuts': 'M',
    'aria-describedby': 'tip-mainmenu',
  },
  prop: {},
  style: {},
};
```

The apply function (write once, use for all three):

```js
function apply(el, ds) {
  Object.entries(ds.attr).forEach(([k, v]) => el.setAttribute(k, v));
  Object.entries(ds.prop).forEach(([k, v]) => el[k] = v);
  Object.entries(ds.style).forEach(([k, v]) => el.style[k] = v);
}
```

Then:

```js
function dsBtn() {
  apply(document.querySelector('#mainmenu-btn'), dsBtn);
}
```

**Why three sub-objects:**

| Key | Operation | Example |
|---|---|---|
| `attr` | `el.setAttribute(k, v)` | ARIA, id, data-* |
| `prop` | `el[k] = v` | `.inert`, `.disabled`, `.value` |
| `style` | `el.style[k] = v` | `.display`, `.visibility` |

For `dsBtn` only `attr` is populated — the button's resting state is all attributes. When you write `dsList` and `dsContainer`, they'll use `prop` and `style`:

```js
const dsList = {
  attr: {},
  prop: { inert: true },
  style: { display: 'none' },
};

const dsContainer = {
  attr: {},
  prop: {},
  style: { display: 'flex' },
};
```

One `apply()`, three consts, three `ds*` functions. The const is the spec, the function is the apply. Change the const, the function follows.

**For your button specifically:**

```js
const dsBtn = {
  attr: {
    // ARIA (state)
    'aria-expanded': 'false',
    // ARIA (relational)
    'aria-controls': 'mainmenulist',
    'aria-haspopup': 'menu',
    'aria-keyshortcuts': 'M',
    'aria-describedby': 'tip-mainmenu',
    // ARIA (name)
    // 'aria-label': 'Menu',       // only if text content isn't the name
    // 'aria-labelledby': '',      // only if named by another element
    // ARIA (visibility to AT)
    // 'aria-hidden': 'false',     // only if something might set it true
    // ARIA (disabled state)
    // 'aria-disabled': 'false',   // only if you use aria-disabled
    // Native
    // 'title': 'Menu',            // native tooltip fallback
    // Data
    // 'data-state': 'resting',    // custom, if you want a JS-readable marker
  },
  prop: {
    // 'disabled': false,          // if something might disable it
    // 'inert': false,             // if something might make it inert
    // 'tabIndex': 0,              // if something might change it
    // 'textContent': 'Menu',      // if something might change the label
  },
  style: {
    // 'display': '',              // button's own display (parent controls visibility)
    // 'visibility': '',
    // 'pointerEvents': '',        // if something might block interaction
    // 'opacity': '',
    // 'transform': '',
    // 'zIndex': '',
  },
};
```

**What you actually need for `dsBtn` right now (uncommented = active):**

Only the 5 `attr` entries. Everything else is commented because nothing in your current code mutates them. You uncomment a line the moment a handler starts writing to that key.

**Rule:** a key goes in the const the moment a second writer appears. If only one place in the code ever sets `aria-expanded`, you don't need it in `dsBtn` — you just set it there. The moment a *second* place sets it, it goes in the const, and both places call `apply()`.

That's why the table has three categories — they map to three different DOM APIs:

| Key | DOM API | Drifts when |
|---|---|---|
| `attr` | `el.setAttribute()` | ARIA/HTML attributes are mutated by multiple handlers |
| `prop` | `el[k] = v` | DOM properties (boolean, string) are mutated |
| `style` | `el.style[k] = v` | Inline styles are mutated |

The const is the **spec**. The `apply()` function is the **interpreter**. The three sub-objects exist because the DOM has three different write paths and you can't collapse them into one loop.

## BRAVE
No web search needed — consolidating everything from this conversation into one exhaustive reference.
```js
// === MAIN MENU: BUTTON — EXHAUSTIVE REFERENCE ===
// Test on: TalkBack (Android), Chrome desktop, Chrome mobile
// Purpose: test once, pin the result, never come back

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 1. NAME (what it is)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// The accessible name. TalkBack reads this.
//
// Sources (priority order, first one wins):
//   a) aria-label          ← explicit, overrides everything
//   b) aria-labelledby     ← points to another element's text
//   c) text content        ← "Menu"
//   d) title attribute     ← fallback, last resort
//   e) value attribute     ← N/A for type="button"
//
// For your button: text content "Menu" is sufficient.
// Only add aria-label if you go icon-only.
//
// TEST: TalkBack should announce "Menu, button"
//       on focus. If it says "button" with no name,
//       the name isn't resolving.

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 2. MARKER (the element itself)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// <button id="mainmenu-btn" type="button">
//
// HTML attributes:
//   type="button"           ← prevents form submit (default is "submit")
//   id                      ← unique, used by aria-controls to point back
//   class                   ← CSS hook
//   tabindex="0"            ← (default for <button>, only set if overriding)
//   disabled                ← removes from tab order, no events fire
//   autofocus               ← focuses on page load (you don't want this)
//   title                   ← native tooltip (browser-controlled, slow)
//
// CSS pseudo-classes (states the browser tracks for you):
//   :hover                  ← pointer over
//   :focus                  ← focused (any method)
//   :focus-visible          ← focused via keyboard only
//   :active                 ← pointer down / pressed
//   :disabled               ← disabled attribute present
//
// CSS pseudo-elements (virtual children):
//   ::before                ← first virtual child (L indicator)
//   ::after                 ← last virtual child (R indicator)
//   Both need: content: ''  (or text) to render
//   Text content IS read by TalkBack
//   Borders/backgrounds are NOT read
//
// TEST:
//   - Tab to button → focus ring visible? (CSS :focus)
//   - Hover → highlight appears? (CSS :hover)
//   - Click → pressed state visible? (CSS :active)
//   - TalkBack focus → announces "Menu, button"

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 3. MAP (position in DOM / page)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Where it sits structurally:
//
//   <div id="mainmenu">          ← container (fixed position, top)
//     <button id="mainmenu-btn"> ← the button (this reference)
//     <ul id="mainmenulist">     ← the list (sibling, not child of btn)
//   </div>
//
// CSS positioning:
//   #mainmenu { position: fixed; top: 0; left: 0; z-index: 1; }
//   #mainmenu-btn { /* inherits container position */ }
//
// DOM order = Tab order (for tabindex="0" elements)
// Button is the ONLY tabindex="0" element in #mainmenu
// List items are tabindex="-1" (script-focusable only)
//
// TEST:
//   - Tab from page → hits button?
//   - Tab from button → goes to next page element (not list)?
//   - Shift+Tab from button → goes to previous page element?

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 4. DESCRIPTION (what it does / extra info)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Tiered, like your map wiki:
//
//   Tier 1: tooltip (short)
//     aria-describedby="tip-mainmenu"
//     → <span id="tip-mainmenu" role="tooltip">Menu (M).</span>
//     TalkBack reads on focus (second announcement)
//
//   Tier 2: info (long)
//     Not exposed via ARIA on the button itself.
//     Shown visually in the list or a separate panel.
//     (Hitlist #22)
//
// TEST:
//   - TalkBack focus → announces "Menu, button" THEN
//     "Menu (M)." (the describedby text)
//   - If only "Menu, button" with no second sentence,
//     the tooltip isn't resolving.

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 5. TAGS (metadata pool)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// The full set. Test each on TalkBack + Chrome.
// Mark: ✓ works, ✗ ignored, ? inconsistent
//
// ── ARIA STATE ──────────────────────────────────────
//   aria-expanded="false"     ← "I am closed"
//   aria-disabled="false"     ← "I am not disabled"
//   aria-hidden="false"       ← "I am visible to AT"
//   aria-busy="false"         ← "I am not loading"
//
// ── ARIA RELATIONAL ─────────────────────────────────
//   aria-controls="mainmenulist"  ← "I control this element"
//   aria-haspopup="menu"         ← "A popup exists"
//   aria-describedby="tip-mainmenu" ← "Read this for more info"
//   aria-labelledby=""            ← "My name comes from this element"
//
// ── ARIA BEHAVIOUR HINTS ────────────────────────────
//   aria-keyshortcuts="M"       ← "Press M to activate me"
//   aria-roledescription=""     ← "I am a [X]" (e.g. "main menu")
//
// ── ARIA LIVE (rare on button) ──────────────────────
//   aria-live="polite"          ← "Announce changes to my content"
//   aria-atomic="true"          ← "Read all at once, not piece by piece"
//
// ── NATIVE HTML ─────────────────────────────────────
//   title=""                    ← native tooltip (browser-rendered)
//   data-*=""                   ← custom JS-readable data
//
// ── CSS (visual, not read by AT) ───────────────────
//   :focus / :focus-visible     ← focus ring
//   :hover                      ← hover highlight
//   :active                     ← pressed state
//   ::before / ::after          ← indicators (text = read, shape = not)
//
// ── JS EVENTS (on button) ───────────────────────────
//   pointerdown / pointerup     ← press detection
//   pointerenter / pointerleave ← hover detection (autohide)
//   click                        ← activation
//   keydown / keyup             ← keyboard (Enter, Escape, M)
//   focus / blur                ← tab in/out
//   contextmenu                 ← right-click (should be ignored)
//
// ── JS PROPERTIES (readable/writable) ───────────────
//   .disabled    (boolean)
//   .inert       (boolean)
//   .tabIndex    (number)
//   .textContent (string)
//   .dataset     (object, mirrors data-*)
//   .offsetWidth / .offsetHeight
//   .getBoundingClientRect()
//
// ── JS METHODS ──────────────────────────────────────
//   .focus()
//   .blur()
//   .click()
//   .setAttribute() / .getAttribute()
//   .closest()
//   .contains()
//
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 6. DS (canonical resting state)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// What the button looks like when nobody's here:
//
//   visible (parent is display:flex)
//   unfocused
//   list hidden, inert
//   aria-expanded: false
//
// const dsBtn = {
//   attr: {
//     'aria-expanded': 'false',
//     'aria-controls': 'mainmenulist',
//     'aria-haspopup': 'menu',
//     'aria-keyshortcuts': 'M',
//     'aria-describedby': 'tip-mainmenu',
//   },
//   prop: {},
//   style: {},
// };
//
// Note: NO .focus() here. Focus is a delta, not a default.
//
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 7. FOOTNOTES (transition table)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// | state           | input       | result                        |
// | --------------- | ----------- | ----------------------------- |
// | resting         | TAB in      | focused                       |
// | resting         | click       | focused, open                 |
// | resting         | M key       | focused, open                 |
// | focused         | ENTER       | open (focus stays on btn)     |
// | focused         | ArrowDown   | open, focus first item        |
// | focused         | ArrowUp     | open, focus last item         |
// | focused         | ESCAPE      | resting (unfocused)           |
// | focused         | TAB out     | resting (unfocused)           |
// | hovered, unfo   | ENTER       | nothing                       |
// | open            | click btn   | resting (close)               |
// | open            | click item  | resting + action fires        |
// | open            | ESCAPE      | focused (list closes, btn keeps focus) |
// | *               | pointerdown top 60px | resting (show bar, reset timer) |
// | *               | autohide timer | absent (bar hidden)         |

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 8. TEST CHECKLIST
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Run on: TalkBack + Chrome desktop, TalkBack + Chrome mobile
//
// [ ] Tab in → "Menu, button" announced
// [ ] Tab in → "Menu (M)." announced (describedby)
// [ ] Tab out → no announcement, focus leaves cleanly
// [ ] Click → list appears, TalkBack announces list
// [ ] Click again → list disappears, back to resting
// [ ] M key → same as click
// [ ] ENTER while focused → list opens, focus stays on btn
// [ ] ArrowDown while focused → list opens, focus moves to item
// [ ] ESCAPE while open → list closes, focus returns to btn
// [ ] ESCAPE while focused (closed) → blurs btn
// [ ] Hover → tooltip visible (visual), TalkBack reads it
// [ ] Icon-only variant → aria-label read correctly
// [ ] ::after with text → TalkBack reads the text
// [ ] ::after with border only → TalkBack reads nothing
// [ ] Autohide → bar disappears after 34s, no AT announcement
// [ ] Click top bar area → bar reappears   
```
## OSAKA78 says


ok that is good (previous answer below)

but what i mean is everything

that is particular to the button in one place


obviously once you have that then you decide next step


but at the moment it is snails pace


takes 5 days to discover

after, before

id


title


focus

hover

just give me the lot


ill fill it out and then go from there

## ASK BRAVE says
```js
// === MAIN MENU: BUTTON — COMPLETE REFERENCE ===

// ─── HTML ───────────────────────────────────────────────
// <button
//   id=""
//   type="button"
//   class=""
//   tabindex="0"              // (default for <button>, explicit if overriding)
//   title=""                  // native tooltip fallback
//   data-*=""                 // custom data for JS
//   aria-expanded=""          // "true" | "false"
//   aria-controls=""          // ID of controlled element
//   aria-haspopup=""          // "menu" | "dialog" | "true"
//   aria-keyshortcuts=""      // e.g. "M"
//   aria-describedby=""       // ID of tooltip/description
//   aria-label=""             // accessible name (if text content isn't enough)
//   aria-labelledby=""        // ID of element that names this button
//   aria-hidden=""            // "true" = remove from AT entirely
//   aria-disabled=""          // "true" = looks disabled, still focusable
//   aria-live=""              // "polite" | "assertive" (rare on button)
//   aria-atomic=""            // (only with aria-live)
//   disabled                  // boolean — removes from tab order, no events
// >
//   text content
// </button>

// ─── CSS PSEUDO-CLASSES (states) ────────────────────────
// :hover          pointer over
// :focus          focused (any method: tab, click, script)
// :focus-visible  focused via keyboard (not mouse)
// :active         pointer down / pressed
// :disabled       disabled attribute set
// :focus:not(:focus-visible)  // mouse-focus only (suppress ring)

// ─── CSS PSEUDO-ELEMENTS ────────────────────────────────
// ::before        first virtual child (L indicator: icon, checkmark)
// ::after         last virtual child  (R indicator: chevron, shortcut)

// ─── CSS PROPERTIES ─────────────────────────────────────
// layout
//   display, position, top, left, right, bottom, z-index
//   width, height, min-width, max-width, min-height, max-height
//   padding, margin, gap
//   flex, flex-direction, align-items, justify-content
// paint
//   background, background-color, background-image
//   color, font-size, font-family, font-weight, text-align
//   border, border-radius, box-shadow, outline
//   opacity, visibility, transform, transition
// interaction
//   cursor, user-select, pointer-events

// ─── EVENTS ─────────────────────────────────────────────
// pointer:  pointerdown, pointerup, pointerenter, pointerleave, pointermove
// mouse:    mousedown, mouseup, mouseenter, mouseleave, click, dblclick
// keyboard: keydown, keyup, focus, blur
// other:    contextmenu, touchstart, touchend

// ─── CONCEPTUAL STATES (your footnotes) ─────────────────
// default    = resting state (edited by osaka)
// focused    = :focus, menu closed
// hovered    = :hover, tooltip visible
// active     = :active, pressed
// expanded   = aria-expanded="true", list visible
// collapsed  = aria-expanded="false", list hidden
// disabled   = disabled attribute, not focusable

// ─── JS — dsBtn (canonical: focused, collapsed) ────────
function dsBtn() {
  const btn = document.querySelector('#mainmenu-btn');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'mainmenulist');
  btn.setAttribute('aria-haspopup', 'menu');
  btn.setAttribute('aria-keyshortcuts', 'M');
  btn.setAttribute('aria-describedby', 'tip-mainmenu');
  btn.focus();
}

// ─── FOOTNOTES (transition table) ───────────────────────
// | state           | input       | result                        |
// | --------------- | ----------- | ----------------------------- |
// | focused         | ESCAPE      | unfocused                     |
// | focused         | ENTER       | open menu, nothing selected   |
// | focused         | ArrowDown   | open menu, focus first item   |
// | focused         | ArrowUp     | open menu, focus last item    |
// | hovered, unfo   | ENTER       | nothing, tooltip              |
// | *               | TAB         | return to tab system          |
// | *               | hotkey (M)  | open menu, nothing selected   |
// | *               | click       | toggle (open if closed, etc)  |
```

That's the full surface. Fill in the blanks, cross out what doesn't apply, and you have the complete spec for that one element in one place. No more 5-day discovery.

## ASK BRAVE previous answer
No web search needed — this is a formatting question on what we've already established.

```js
// === MAIN MENU: BUTTON ===
// HTML
// <button id="mainmenu-btn" type="button"
//   aria-expanded="false"
//   aria-controls="mainmenulist"
//   aria-haspopup="menu"
//   aria-keyshortcuts="M"
//   aria-describedby="tip-mainmenu">
//   Menu
// </button>

// JS — dsBtn (canonical: focused, menu closed)
function dsBtn() {
  const btn = document.querySelector('#mainmenu-btn');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'mainmenulist');
  btn.setAttribute('aria-haspopup', 'menu');
  btn.setAttribute('aria-keyshortcuts', 'M');
  btn.setAttribute('aria-describedby', 'tip-mainmenu');
  btn.focus();
}

// CSS
// #mainmenu-btn:focus    { /* focus ring */ }
// #mainmenu-btn:hover    { /* highlight + tooltip */ }
// #mainmenu-btn::before  { /* L indicator: icon */ }
// #mainmenu-btn::after   { /* R indicator: chevron or shortcut */ }
```

That's the whole button. Three sections, one block. When you're ready for the list and the container, they get their own blocks in the same format:

```js
// === MAIN MENU: LIST ===
// HTML
// <ul id="mainmenulist" role="menu"
//   aria-orientation="vertical"
//   aria-labelledby="mainmenu-btn"
//   tabindex="-1">
//   <li role="menuitem" tabindex="-1" data-action="SIPxXXD"
//       aria-describedby="tip-SIPxXXD">SIPxXXD</li>
// </ul>

// JS — dsList (canonical: hidden, inert)
function dsList() {
  const list = document.querySelector('#mainmenulist');
  list.style.display = 'none';
  list.inert = true;
}

// CSS
// #mainmenulist          { /* position, bg, border */ }
// #mainmenulist li       { /* item padding, font */ }
// #mainmenulist li:focus { /* focus highlight */ }
// #mainmenulist li::before { /* L indicator */ }
// #mainmenulist li::after  { /* R indicator: shortcut, > */ }
```

```js
// === MAIN MENU: CONTAINER ===
// HTML
// <div id="mainmenu">
//   <button ...>Menu</button>
//   <ul ...>...</ul>
// </div>

// JS — ds (canonical: bar visible, menu closed)
function ds() {
  dsBtn();
  dsList();
  document.getElementById('mainmenu').style.display = 'flex';
  activeMenu = null;
  clearTimeout(mnMenuAutohide);
}

// CSS
// #mainmenu { /* position: fixed, top, display: flex */ }
```

**Rules for the format:**

- HTML comment shows the **tag as it appears in the DOM** — attributes in their final state
- JS function is the **only writer** for that element's state
- CSS is **stubs** until you implement them — but the selectors are pinned so you know where they go
- One block per element. `ds()` calls the sub-functions. No duplication.

When you add the context menu later, it gets its own set of blocks. The node LUT stays separate — it drives *content*, these blocks drive *state and appearance*.


## ANALYSIS OF VIVALDI MAIN MENU BUTTON

| State                       | Behaviour or Result           |
| --------------------------- | ----------------------------- |
| focused > ESCAPE            | unfocused                     |
| focused                     | highlighted & focus ring      |
| hovered                     | highlighted & tooltip*1       |
| hovered & unfocused > ENTER | nothing & tooltip             |
| focused > ENTER             | open menu, nothing selected*2 |
| Main Menu HOTKEY            | open menu, nothing selected   |
| TAB/SHIFT+TAB               | return focus to TAB system    |

Note: *1. Tooltip format is: 'Menu(Main Menu HOTKEY).' eg. Menu(F6).

Note: *2.a Vivaldi Main Menu Button stays focused.

Note: *2.b Ask Brave Button ENTER toggles menu or opens item.

## VIVALDI MAIN MENU DROPDOWN
| KEY           | Behaviour or Result    |
| :------------ | :----------------------|
| ENTER         | open menu or open item |
| LOOKAHEAD     | open item              |
| HOME/END      | first/last item        |
| PAGE UP/DOWN  | cycle current menu*2   |
| ARROW UP/DOWN | cycle current menu*3   |
| ARROW RIGHT   | open menu              |
| ARROW LEFT    | shut menu              |
| ESCAPE        | shut menu              |

Note: *1. PAGE UP/DOWN won't enter dropdown.

Note: *2. ARROW UP/DOWN will enter dropdown.

## VIVALDI MAIN MENU DROPDOWN FORMATTING
| Indicator         | Definition           | Justify |
| ----------------- | -------------------- | ------- |
| Letter underlined | Lookahead KEY        | Inline  |
| `...`             | Related dialog       | Inline  |
| `>`               | Related menu         | R       |
| `Ctrl+X`          | Keyboard Shortcut(s) | R       |
| `CHECK MARK`      | Switch ON (config)   | L       |
| `CHECK CIRCLE`    | Switch ON (context)  | L       |
| `ICON`            | Highlight            | L       |
| `FAVICON`         | Website              | L       |


## ASK BRAVE MENUS
### OSAKA says
its a common pattern on your website for your buttons to do this

are you aria complient


tab to button

enter

opens menu

enter

closes menu

so here ENTER is treated like a switch

im guessing until user moves to something that can open


that is very nice

ENTER behaves the same if you click the button to open the menu
### ASK BRAVE says
Yes. That's the standard APG Menu Button pattern. Fully compliant.

| State                             | `aria-expanded` | Enter does                   |
| --------------------------------- | --------------- | ---------------------------- |
| Button focused, menu closed       | `"false"`       | Opens. Becomes `"true"`      |
| Button focused, menu open         | `"true"`        | Closes. Becomes `"false"`    |
| Item focused (you ArrowDown'd in) | `"true"`        | Activates item. Not a toggle |

Enter is a switch **only while the button is focused.** The moment focus moves into the menu (ArrowDown), Enter becomes "activate this item." The button's toggle behaviour is scoped to the button's focus state.

That's exactly what Vivaldi does. That's exactly what your spec says. That's what the APG describes. One pattern. Three sources. All agreeing.

Your button should work the same way. Enter on the button = toggle. Enter on an item = activate. The switch only exists at the door.

### OSAKA says
can you please link me to the aria spec where it talks about all this?
### BRAVE
**The pattern:**

- [W3C APG Menu Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) — the full spec: `aria-haspopup`, `aria-expanded`, keyboard interactions, focus management
- [APG Menu Button Example (links)](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/examples/menu-button-links/) — working code + attribute table
- [APG Menu Button Example (actions)](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/examples/menu-button-actions/) — same but using `element.focus()`

**The roles/attributes:**

- [MDN: menu role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/menu_role)
- [MDN: button role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/button_role)
- [MDN: aria-expanded](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded)
- [W3C ARIA in HTML](https://www.w3.org/TR/html-aria/) — which ARIA attributes are allowed on which HTML elements

**WCAG criteria:**

- [WCAG 2.1.1 Keyboard (Level A)](https://www.w3.org/WAI/WCAG21/Understanding/keyboard.html) — "all functionality operable via keyboard"
- [WCAG 2.4.3 Focus Order (Level A)](https://www.w3.org/WAI/WCAG21/Understanding/focus-order.html) — "navigation order preserves meaning"
- [WCAG 2.4.7 Focus Visible (Level AA)](https://www.w3.org/WAI/WCAG21/Understanding/focus-visible.html) — "focus indicator is visible"

**The one that matters for your Vivaldi pattern:**

The APG spec says "Enter: opens the menu and places focus on the first menu item." Your Vivaldi pattern (button stays focused, ArrowDown enters) is **not** the APG-recommended focus behaviour. It's a valid UX choice that still satisfies WCAG 2.1.1 (keyboard operable) and 2.4.3 (focus order meaningful). It just deviates from the APG's *suggested* implementation. The APG is guidance, not a WCAG requirement.





