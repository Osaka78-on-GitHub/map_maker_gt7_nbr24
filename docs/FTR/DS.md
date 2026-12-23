**ds() — idempotent reset to canonical state**
*— Ask Brave, 2026-12-23*

One function. Three consts. Two shared resets.

```js
function ds() {
  apply(document.getElementById("main-menu-button"), dsBtn);
  apply(document.getElementById("main-menu-list"), dsList);
  apply(document.getElementById("main-menu-bar"), dsBar);
  activeMenu = null;
  clearTimeout(mnMenuAutohide);
}
```

**The rule:** every handler calls `ds()` first, then applies one delta. No handler ever assumes a prior state. No handler ever "closes" or "resets" manually. `ds()` is the only writer of the resting state.

**The consts are the spec.** Change a value in `dsBtn`, the button's default follows. The code doesn't change.

**The deltas:**

| State | ds() + |
|---|---|
| focused | `btn.focus()` |
| open | `btn.focus()` + list visible + `aria-expanded: "true"` |
| absent | `bar.style.display = "none"` |

**Why it works:** the dad switches the light off. Every path arrives at the same place. The number of possible states collapses from "everything that could have happened before this click" to "default + one thing."

That's the whole system. Three consts, one function, one rule.

