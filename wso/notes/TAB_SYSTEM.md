<!--version:20261224_1-->
<!--codename:thereandback-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/new/main/wso/notes/TAB_SYSTEM.md-->
<!--ref:-->
# TAB SYSTEM
codename:thereandback

definition: TAB SYSTEM "there and back" system. 

TAB SYSTEM is a navigation system, aka way to get there and back, which is:
- basicly free
- built in
- defualt
- practically universal
- extremely useful

TAB SYSTEM is SIPxGT7's fundamental way to understand:
- heirachy
- order
- stops
- sequence
- priority
- acting accordingly
- sync to user

I am treating TAB SYSTEM as the foundation for every other UI.
For the simple reason that if TAB SYSTEM works perfect,
it is probably a simple step to translate that perfection into the next UI.

TAB SYSTEM is critical to this project.

## OSAKA says
ok please tell me breifly. what do you need to know about the tab system machine states in order to write perfect code
## BRAVE says
Five things:

| # | What | In your table |
|---|------|--------------|
| 1 | **The pool** — which elements are in, which are out, and why | `tabindex` value + native focusability + `inert` + `display` |
| 2 | **The track** — DOM order of the pool | HTML structure, not JS |
| 3 | **The starting point** — where the pointer is at rest | `prevFocus` on open, native on load |
| 4 | **The transitions** — every input that moves the pointer | your `From | Input | Result` rows |
| 5 | **The pass target** — where the pointer goes after a shut | `prevFocus.focus()` — restore, don't decide |

If those five are unambiguous, the code is deterministic. If any one is vague, you get the button-vanishing-after-3-clicks bug again.

That's it. Five things. The table is where they live.

## Relevant Specifications
| Layer | Spec | What it defines |
|-------|------|----------------|
| **HTML** | [WHATWG — User Interaction](https://html.spec.whatwg.org/multipage/interaction.html) | `tabindex` attribute, sequential focus navigation order, focusable area definition, `focus()` algorithm, focusing steps |
| **DOM** | [WHATWG — DOM Standard](https://dom.spec.whatwg.org/) | `Element.focus()`, `Element.blur()`, `document.activeElement`, focus events (`focusin`/`focusout`) |
| **ARIA** | [W3C APG — Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/) | Tab/Shift+Tab convention, arrow keys inside components, `tabindex` usage rules, roving tabindex pattern |
| **ARIA** | [W3C APG — Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) | `aria-haspopup`, `aria-expanded`, focus management on open/close |
| **ARIA** | [W3C ARIA in HTML](https://www.w3.org/TR/html-aria/) | Which ARIA attributes are valid on which elements |
| **WCAG** | [WCAG 2.1.1 Keyboard](https://www.w3.org/WAI/WCAG21/Understanding/keyboard.html) | All functionality operable via keyboard |
| **WCAG** | [WCAG 2.4.3 Focus Order](https://www.w3.org/WAI/WCAG21/Understanding/focus-order.html) | Navigation order preserves meaning |
| **WCAG** | [WCAG 2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) | Focus indicator is visible |
| **Chrome** | [Chrome for Developers — Focus Start Point](https://developers.google.com/web/updates/2016/03/focus-start-point) | Sequential focus navigation starting point, how Chrome resolves "where to start" |
| **JS API** | [MDN — HTMLElement.focus()](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) | `focus({ preventScroll })`, `blur()`, `tabIndex` property |
| **JS API** | [MDN — tabindex attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/tabindex) | Gate semantics: 0, -1, positive, null |
| **WHATWG blog** | [Focusing on focus](https://blog.whatwg.org/focusing-on-focus) | The three focusability classes: programmatically, click, sequentially. Shadow DOM focus navigation scopes. |
