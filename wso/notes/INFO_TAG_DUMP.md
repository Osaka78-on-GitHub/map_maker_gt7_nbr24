# INFO TAG DUMP
## OSAKA what id like to test today

is info system which is useful on all, mobile, desktop and talkback

the idea is simple

just a list item in the main menu which says "Info"

and that toggles "i" info symbol button in the right justified side of every other list item where info is available

and if you click the button you get the info in the exact same format as tooltip uses

## BRAVE No search needed. Here's the minimal implementation based on your existing architecture:

**State** (top level scope):
```js
let infoVisible = false;
```

**Node** (add to `nodes`):
```js
{ ID: 5, funcname: "toggleInfo",
  tags: {
    label: "Info",
    tooltip: "Toggle info buttons.",
  }
},
```

**Function** (xDO or xMENU):
```js
function toggleInfo() {
  infoVisible = !infoVisible;
  // re-render open menu if visible
  if (mxlist.style.display === "block") {
    mxlist.innerHTML = makeItems('mainmenu');
    mxbar.querySelectorAll('.tooltip').forEach(t => t.remove());
    mxbar.insertAdjacentHTML('beforeend', TTmake('mainmenu'));
  }
}
```

**`makeItems` change** — append the button when info is available:
```js
function makeItems(cx) {
  return getItems(cx)
    .map(fn => {
      const t = nodeIndex[fn].tags;
      const describedBy = t.tooltip ? ` aria-describedby="TT-${fn}"` : '';
      const infoBtn = (infoVisible && t.info)
        ? `<button type="button" class="info-btn" aria-label="Info">i</button>`
        : '';
      return `<li role="menuitem" tabindex="0" data-action="${fn}"${describedBy}>${getLabel(fn)}${infoBtn}</li>`;
    })
    .join('');
}
```

**Click handler** — in `clickrunner`, intercept the info button before dispatch:
```js
function clickrunner(e) { 
  const infoBtn = e.target.closest('.info-btn');
  if (infoBtn) {
    e.stopPropagation();
    const li = infoBtn.closest('[data-action]');
    const fn = li.dataset.action;
    const t = nodeIndex[fn].tags;
    showInfo(infoBtn, t.info);
    return;
  }
  const DA = findDA(e);
  if (!DA) return;
  const fn = DA.dataset.action;
  dispatch(fn, {});
  anchor.focus();
  close();
}
```

**`showInfo`** — same format as tooltip:
```js
function showInfo(btn, text) {
  const span = document.createElement('span');
  span.setAttribute('role', 'tooltip');
  span.className = 'tooltip';
  span.textContent = text;
  document.body.appendChild(span);
  const r = btn.getBoundingClientRect();
  fit(span, r.right, r.top);
  span.style.visibility = 'visible';
  setTimeout(() => {
    span.remove();
  }, 5000);
}
```

**CSS** (one rule):
```css
.info-btn {
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  font-size: 11px;
  margin-left: auto;
  padding: 0 4px;
}
```

**nodepool** — add `toggleInfo`:
```js
const nodepool = { 
  toggleOSM,
  getAltitude,
  SIPxXXD,
  toggleInfo,
  ...tracks.trackpool, 
};
```

**noderelations** — add to mainmenu:
```js
{ type: "fn", ref: 5, role: "item" },
```

That's the whole thing. One state variable. One node. One function. One line in `makeItems`. One intercept in `clickrunner`. One `showInfo` function. One CSS rule.

**TalkBack:** the button is a native `<button>` with `aria-label="Info"`. TalkBack announces "Info, button." Tap it, the tooltip span appears with `role="tooltip"` and the info text. TalkBack reads it. No extra work.

**Mobile:** native `<button>`. One tap. No two-tap bug. Same reason NBR24 works.

Test it. Tell me what happens.

## OSAKA yeah i see

is there a standard unicode character for the info symbol??

```
`<button type="button" class="info-btn" aria-label="Info">i</button>`
        : '';
```
## BRAVE Two options:

| Char | Codepoint | Name | Look |
|------|-----------|------|------|
| `ℹ` | U+2139 | INFORMATION SOURCE | i in a circle, semantically "info" |
| `ⓘ` | U+24D8 | CIRCLED LATIN SMALL LETTER I | i in a circle, literally "circled i" |

`ℹ` is the semantic one. Use that:

```js
`<button type="button" class="info-btn" aria-label="Info">ℹ</button>`
```

`aria-label="Info"` is still there so TalkBack says "Info, button" not "Information source, button." The character is visual. The label is for the screen reader.

## OSAKA how to use U+24D8 here in the place of x:
```
`<button type="button" class="info-btn" aria-label="Info">x</button>`
        : '';
```
and what happens if Ubuntumono doesnt have that symbol or the user overrides ubuntumono

somehow

I am hosting feeding ubuntumono font from the repo

## BRAVE **How to use it in the template literal:**

```js
`<button type="button" class="info-btn" aria-label="Info">\u24D8</button>`
```

Or just paste the character directly: `ⓘ`. Both are identical in output.

**What happens if Ubuntu Mono doesn't have it:**

It doesn't. U+24D8 is in the "Enclosed Alphanumerics" block (U+2460–U+24FF). Ubuntu Mono's coverage is Latin, Latin Extended, Greek, Cyrillic, and a handful of punctuation/symbols. That block is not in the font.

The browser does **font fallback**. It walks your `font-family` list looking for the next font that has the glyph. If your CSS is:

```css
font-family: 'Ubuntu Mono', monospace;
```

The browser tries Ubuntu Mono → no glyph → tries `monospace` (the system default, e.g. DejaVu Sans Mono on Linux, Menlo on Mac, Consolas on Windows). Most system monospace fonts DO have U+24D8. So it'll probably render, just in a slightly different visual weight/width than the surrounding text.

**If the user overrides Ubuntu Mono** (custom `@font-face` pointing to a stripped subset, or a browser font blocker): same fallback chain applies. As long as *some* font in the stack has the glyph, it renders. If literally no font on the system has it, you get a **tofu box** (□).

**The safe option for your use case:**

Just use `i`. It's in Basic Latin. Guaranteed in Ubuntu Mono. Guaranteed in every font on earth. Style it with CSS if you want the circle:

```css
.info-btn {
  /* ... */
  border: 1px solid currentColor;
  border-radius: 50%;
  width: 1.2em;
  height: 1.2em;
  line-height: 1.2em;
  text-align: center;
}
```

That gives you a circled `i` that renders identically in every font, on every device, with zero fallback risk. And `aria-label="Info"` handles TalkBack regardless of what the visual character is.



## OSAKA i can see a problem with adding a line to click runner for everything

you constantly make click runner slower for every new xDO function

there should be some natural way to isolate the slow lane ones

so the fast ones stay fast

is there a not not optimal way to do that

## BRAVE ...

## OSAKA that sounds better but still it is not generic

the info button will end up being everywhere

not just main, context

but also every where on everything in the future

any item that has the tag


im not saying to design the entire system now

im just saying adding a new do dad for mxlist is a redo for later

## BRAVE Document level. One listener. Covers everything, forever.

```js
// xEVENT — sits with the other document listeners:
document.addEventListener('click', (e) => {
  const ib = e.target.closest('[data-info]');
  if (ib) {
    e.stopPropagation();
    showInfo(ib, nodeIndex[ib.dataset.info].tags.info);
  }
});
```

| | mxlist handler (what I said before) | Document level |
|---|---|---|
| Main menu | Works | Works |
| Context menu | Breaks. Need another copy. | Works. |
| Future panel | Breaks. Need another copy. | Works. |
| Overlay footer | Breaks. Need another copy. | Works. |
| Add a new container | New listener. New copy. | Nothing. |

The button is the unit. `data-info` is the trigger. The document listener is the lane. It doesn't know or care which container the button lives in. `stopPropagation` keeps it out of every container's handler.

You never touch mxlist again for this. You never touch cxdiv. You never touch the next thing you build. One line. Document level. Done.



