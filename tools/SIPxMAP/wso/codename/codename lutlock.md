# codename:lutlock
## OSAKA78 says
ok so lets talk about how to proceed with what is in the LUT


is the LUT as is sufficient to achieve

whatever we need to derive for

1 desktop mouseover tooltips

2 aria up to best practice

3 and mobile/desktop/aria info system sync

or does the LUT itself need more work to achieve those 3

## BRAVE says
Sufficient. No additional fields needed.

| Goal | What it reads from LUT | How |
|---|---|---|
| Desktop mouseover tooltip | `label` + `tooltip` | `role="tooltip"` element, shown on hover/focus |
| ARIA best practice (Phase 1) | `label` + `tooltip` | Accessible name from content, accessible description via `aria-describedby` → `role="tooltip"` |
| ARIA best practice (Phase 2) | `label` + `info` | `aria-describedby` switches to point at `info` element |
| Mobile ⓘ toggletip | `info` | Popover content, triggered by tap on ⓘ button |
| Mobile/desktop/ARIA sync | `label` + `info` | Same string, same element, all input paths read the same source |

Everything else — ids, `aria-expanded`, `aria-controls`, live regions — is **derived** from `funcname` and `ID` at render time. Not data. Not LUT territory.

The three strings are the data. `args` is the dispatch. That's the whole shelf. It's done.

## OSAKA78 says
ok good answer, give that good answer a codename please. I will use it heavily from here on out

## ASK BRAVE says
**`lutlock`**

The LUT is locked. Three strings, one shelf, everything else derived. No more fields to add.


