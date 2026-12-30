<!--version:20261230_1-->
<!--bugnum:2-->
<!--codename:talkthattalk-->
<!--changelog:Filed bug report officially, this is becoming a joke-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/BUG%20FIX/TALKBACK_BOOTING_ME.md-->
<!--rel:?-->
<!--rel:?-->
<!--rel:?-->
# bugnum:2
## Bug Description: TALKBACK LZ Talkback boots me on toggle OSM

## Bug Affects:Mobile, Talkback

## POTENTIAL FIX 1
### Title:anchor
codename:anchor
Tested: undecided

Suggested by:Brave

Details: try make safe LZ for the page at all times which is logical to the user
Anchor is an Event Listener on focusin, which updates the anchor variable on every focus in that is not a menu or menu item

```js
// TOP LEVEL SCOPE =====
let anchor;
//...
  // LAST KNOWN FOCUS ANCHOR
  requestAnimationFrame(() => {
    anchor.focus();
  });
//...
// FOCUS ANCHOR
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('[role="menu"]'))
    anchor = e.target;
}); 
```


Relevant files:
xMENU.js https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/tools/SIPxMAP/xMENU.js

Relevant specifications:?
## POTENTIAL FIX 2
### Title: Autohide something
codename:

Suggested by:

Details: 


Relevant files:

Relevant specifications:?

## POTENTIAL FIX 2
### Title: Anchor overwriting itself
codename: dumbanchor

Suggested by: OSAKA

Details: Maybe the anchor is a good idea but fails at it one job. Maybe its getting
overwritten so the page still has nothing when it needs it


Relevant files:

Relevant specifications:?
## POTENTIAL FIX 3
### Title: Anchor overwriting itself
codename: LZRHONAVU

Suggested by: OSAKA

Details: Set a conditional logic onto the ds, so its not playing guessing games about the LZ


Relevant files:

Relevant specifications:?
## BUG HUNTING NOTES
## BRAVE Here's the list, compiled from this session:

## TALKBACK LZ — ATTEMPTS LOG

**Problem:** TalkBack boots user to browser chrome ("site information" / address bar) when focus is orphaned (element hidden/removed while focused).

| # | Attempt | Result |
|---|---|---|
| 1 | `anchor = document.activeElement` saved in keydown listener | ✓ anchor is set correctly (verified: `.ol-viewport`) |
| 2 | `anchor.focus()` in `get_ds()` | ✓ works on desktop, TalkBack still boots on layout shift |
| 3 | `requestAnimationFrame(() => anchor.focus())` in `get_ds()` | ✓ in progress — gives browser one frame to settle reflow before focus lands |
| 4 | `focusin` listener on `document` to continuously update `anchor` | ✓ working — `if (!e.target.closest('[role="menu"]')) anchor = e.target` |
| 5 | `rAF` in `show_mxbar` (pre-existing) | ✓ button focus after unhide was already using this pattern |
| 6 | `toggleOSM` — focus surviving map after hide | Identified, not yet implemented |
| 7 | CSS `*:focus { outline: auto !important }` | ✓ ring visible on desktop, not the TalkBack issue |
| 8 | `tabindex="0"` on `.ol-viewport` | ✓ maps are tab stops, not the cause |
| 9 | `set_ds()` restoring `tabIndex`, `inert`, `disabled` on all elements | ✓ elements are focusable in ds, not the cause |
| 10 | DOM order fix (hitlist 37) — `#main-menu-bar` first in body | ✓ tab order fixed, not the TalkBack boot issue |

**Root cause identified:** Layout shift (element hidden → reflow → accessibility tree rebuild) happens *before* `anchor.focus()` runs. TalkBack's virtual cursor loses the focused element during the rebuild and falls back to browser chrome.

**Current best candidate (3):** `rAF` delays focus to after the paint, so the accessibility tree is stable when TalkBack queries it. Awaiting TalkBack test.

**Not yet tried:**
- `setTimeout(() => anchor.focus(), 0)` as alternative to `rAF` (macro task vs micro task timing)
- Focusing the anchor *before* hiding the element (pre-emptive)
- A permanent visible LZ element that never hides (the "permanent LZ" idea from hitlist 20)
- `inert` on the dying element *before* hiding it (keeps it in the a11y tree as non-interactive)

That's the full list from this session. Want me to format it for the hitlist or a separate doc?


## FOOTNOTES
?
### ABBREVIATIONS
?
### DEFINITIONS
?
### SHORTHAND
?
