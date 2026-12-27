<!--version:20261227_1-->
<!--codename:perfectselection-->
<!--changelog:added State Tables folder to relevant, modified links, edit to blob-->
<!--file:https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/CLICK%20=%20ENTER%20=%20TAP.md-->
<!--relevant:STATE TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES/-->
<!--relevant:MAIN MENU BUTTON.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/MAIN%20MENU%20BUTTON.md-->
<!--relevant:STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md-->
# STATE TABLE
## CLICK = ENTER = TAP
This document is a simple, canonical state to state table for 
'CLICK = ENTER = TAP' on SIPxGT7. 
It touches everything where the user makes a selection.

## State Table for Main Menu List Item
| Key   | Description             |
| ----- | ----------------------- |
| CLICK | CLICK === ENTER === TAP |
| focus | focus on element        |
| show  | show element            |

| State | Input | State   |
| ----- | ----- | ------- |
| focus | CLICK | execute |
| show  | CLICK | execute |

## NOTE COMMON SENSE
Common sense assumes you do the above in all cases where 
the user expects some element to execute some thing.
For example a context menu list item.
So the above State Table has practical applications
for much of SIPxGT7 code if considered canonical for every executable element.
Common sense says take it as GOSPEL.

## NOTE CRITICAL
'CLICK = ENTER = TAP' is a fundamental premise of SIPxGT7.

This is because syncronization of funtionality for 
standard desktop and mobile browsers is only achievable when:

| From the user's perspective   |
| ----------------------------- |
| `CLICK` === `ENTER` === `TAP` |

Any variation from this ethos will probably result in fatal bugs, such as:

'CLICK = ENTER' but 'TAP = SELECT'

Bugs of this nature are catastrophic to this endeavour.

## CRITICAL DISTINCTION
The critical distinction is **natively interactive** vs **programmatically focusable**.
| Natively Interactive (NI) (definition below) |
| -------------------------------------------- |
| `<button>`, `<a href>`, `<input>`, etc       |

| Programmatically Focusable (PF)               |
| --------------------------------------------- |
| anything with `tabindex="0"`                  |

| Distinction | First TAP     | Second TAP    |
| ----------- | ------------- | ------------- |
| NI          | `click` fires | N/A           |
| PF          | `focus` fires | `click` fires |

## SOLUTION
Anything you want to be single TAP to execute MUST be
one of the Natively Interactive elements.

### EXAMPLE:
#### List Item as Button Container
```js
return `<li><button 
  role="menuitem" 
  tabindex="0" 
  data-action="${fn}"${describedBy}>${getLabel(fn)}
</button></li>`;
// tabindex may be considered redundandant,
// but for the sake of avoiding PITFALLS...
// maybe keep it :)
```

## PITFALLS
```
┌─────────────────────────────────┐
│  Programmatically focusable     │
│  ┌───────────────────────────┐  │
│  │ Natively interactive      |  |
|  | button, a, input, select, │  │
│  │ textarea, summary, label, │  │
│  │ contenteditable           │  │
│  └───────────────────────────┘  │
│  <li tabindex="0"> lives here.  │
│  Focusable. Not interactive.    │
└─────────────────────────────────┘
```

## DEFINITION: Natively Interactive (NI)

| Element           | Default on 1st JS `click`   |
| ----------------- | --------------------------- |
| `<button>`        | click                       |
| `<a href>`        | click (navigate)            |
| `<input>`*        | click                       |
| `<select>`        | click (open dropdown)       |
| `<textarea>`      | click                       |
| `<summary>`*      | click (toggle)              |
| `contenteditable` | click (place cursor)        |
| `<label>`         | click (activates a control) |

- NI is default `tabindex=0` (except <label> — interactive but not focusable)
- `<input>`*    (except `type="hidden"`)
- `<summary>`*  (first child of `<details>`)

## FOOTNOTES
### RELEVANT
STATE TABLES https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATE_TABLES

MAIN MENU BUTTON.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/MAIN%20MENU%20BUTTON.md

STATES.md https://github.com/Osaka78-on-GitHub/map_maker_gt7_nbr24/blob/main/wso/notes/STATES.md

## SPECIFICATIONS
WHATWG HTML — User Interaction https://html.spec.whatwg.org/multipage/interaction.html

WHATWG Blog — Focusing on focus https://blog.whatwg.org/focusing-on-focus

MDN — tabindex global attribute https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/tabindex

web.dev — Focus https://web.dev/learn/html/focus

MDN — HTMLElement.tabIndex property https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/tabIndex


