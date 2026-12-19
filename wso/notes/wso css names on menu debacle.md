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

