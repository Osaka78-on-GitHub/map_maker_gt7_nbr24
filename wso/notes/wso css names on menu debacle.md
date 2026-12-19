# CSS NAMES ON MENU DEBACLE
## OSAKA78 says
no what im telling you is the names of things are absolutely f####d



previously you said oyeah menu means dropdown


that is dogs##t


we need to rectify that immediately


it is having daily knock on dog s##t effects on every aspect of the code


## ASK BRAVE says

You're right. Here's the collision map:

| Name | What it actually is | Problem |
|------|-------------------|---------|
| `.menu` (CSS class) | The `<ul>` dropdown inside `#mainmenu` | "Menu" also means the ARIA role |
| `role="menu"` (ARIA) | The ARIA role on the `<ul>` (both menus) | Same word as the CSS class, different concept |
| `.contextmenu` (CSS class) | The portal div (`menuEl`) | Also on the overlay result element |
| `.contextmenu` (CSS class) | The overlay result element | Same class, two different elements |
| `menuEl` (JS variable) | The portal div | "Menu element" — but it's a container, not a menu |
| `#mainmenu` (id) | The fixed bar | "Main menu" — but it's a bar, not a menu |

Three words doing four jobs. That's why the CSS is unreadable — you can't tell if `.menu` is the class or the role, and `.contextmenu` is on two unrelated elements.

Before I rename anything: what do you want to call them? I'll execute whatever you decide. My suggestion only:

| Current | Propose | Why |
|---------|---------|-----|
| `.menu` (class on `<ul>`) | `.dropdown` or `.items` | It's a list of items, not "a menu" |
| `role="menu"` | stays (ARIA standard, can't change) | — |
| `.contextmenu` (on portal) | `.portal` or `.ctx-portal` | It's a positioning container |
| `.contextmenu` (on overlay) | `.result` or `.altitude-result` | It's the result display |
| `menuEl` (variable) | `portalEl` | Matches the new class |
| `#mainmenu` | stays (it's an id, external, in HTML) | Renaming touches the HTML |

Your call on the names. I'll do the rename across JS + CSS in one pass when you say go.

## OSAKA says

my question is what does the relevant specification say about what those things are called??


## BRAVE says

Here's what the spec actually names, and what it doesn't:

| Element | Spec name | Source |
|---------|-----------|--------|
| The button | **disclosure button** | APG Disclosure (Show/Hide) Pattern |
| The `<ul>` | **menu** (role) | ARIA spec, `role="menu"` |
| Each `<li>` | **menu item** (role) | ARIA spec, `role="menuitem"` |
| The portal div | **No spec name** | — |
| The overlay result | **No spec name** | — |
| `#mainmenu` container | **No spec name** | — |

The spec names the **roles** and the **pattern**. It does not name the containers, the positioning wrappers, or the implementation details. The APG disclosure pattern says:

> "It has two elements: a **disclosure button** and a **section of content** whose visibility is controlled by the button."

That's it. "A section of content." The spec doesn't call it a "dropdown," a "bar," a "portal," or a "menu container." It just says "the content the button controls."

So the spec gives you three names:
- `disclosure button` → your `<button>`
- `menu` → your `<ul role="menu">`
- `menu item` → your `<li role="menuitem">`

The other three (portal div, overlay result, `#mainmenu` container) are **your** naming problem. The spec is silent on them. You get to decide what they're called, and the only constraint is: **don't use a word that's already a spec term for something else.**

That's the rule that kills the collision: `.menu` as a CSS class is dogshit because "menu" is a spec term for the `<ul>`. `.portal` or `.ctx-portal` is fine because "portal" is not a spec term. `.result` is fine because "result" is not a spec term. `#mainmenu` is fine as an id because ids are outside the ARIA namespace.

So the rename table becomes:

| Current | Rename to | Why |
|---------|-----------|-----|
| `.menu` (class) | **delete** | `[role="menu"]` already targets it. The class is redundant. |
| `.contextmenu` (on portal) | `.portal` | Not a spec term. Describes what it is. |
| `.contextmenu` (on overlay) | `.result` | Not a spec term. Describes what it is. |
| `menuEl` (variable) | `portalEl` | Matches `.portal`. |
| `#mainmenu` (id) | stays | It's an id in HTML. External. |
| `role="menu"` | stays | Spec term. |
| `role="menuitem"` | stays | Spec term. |
| `disclosure button` | stays (no class needed) | It's a `<button>`. The spec term is for documentation, not CSS. |

The `.menu` class gets **deleted entirely**, not renamed. `[role="menu"]` in the CSS already does its job. The class was the collision. Remove it and the collision is gone.

That's the spec answer. The spec names three things. You name the other three. No collisions.

