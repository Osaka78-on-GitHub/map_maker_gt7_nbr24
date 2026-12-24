# TAB SYSTEM
## OSAKA
ok good

so how does the tab system know if something is available as a next stop or not??

The browser walks the DOM in tree order and checks each element against a gate. An element is **sequentially focusable** (i.e. a Tab stop) if **all** of these are true:

1. **Natively focusable** or has `tabindex` ≥ 0
2. **Not** `disabled`
3. **Not** `inert`
4. **Being rendered** (not `display: none`, not `visibility: hidden`)
5. Not a shadow host with `delegatesfocus`

The natively focusable list (no `tabindex` needed):

- `<a href>`
- `<button>`
- `<input>` (except `type="hidden"`)
- `<select>`
- `<textarea>`
- `<summary>` (first child of `<details>`)
- `<iframe>` / navigable containers
- `contenteditable` elements

Everything else (your `<div>` basemaps, your `<ul>`) needs `tabindex="0"` to be a tab stop. `tabindex="-1"` passes gate 1 for *click/programmatic* focus but fails the *sequential* check — that's the distinction.

So your Tab order right now (after the HTML fix) is:

```
button (native) → mapAerial (tabindex=0) → mapOSM (tabindex=0) → list (tabindex=0)
```

The `li` items fail gate 1 for sequential (they're `-1`), so Tab skips them. Only `.focus()` can reach them.

