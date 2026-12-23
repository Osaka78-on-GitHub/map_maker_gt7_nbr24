# CONCEPT: STATE TRANSITION TABLES

## OSAKA
yeah ok

what im going to do today is this

continue developing the teamwork aspect of this project

- using the context menu as the test bed
- using the table as the test method
- and the code itself as the test

does that sound like something youd like to work on??

and does this thing what were working on today have a name in cs??

## BRAVE

```
Identified CS terminology for state transition specs

Evaluating state transition table methodology

Identifying the formal name for state transition tables

state transition table finite state machine specification CS terminology

behavioral specification state machine design by contract

Confirming the formal CS terminology
```
Yes. It's called a **state-transition table**, and the thing it specifies is a **Finite State Machine** (FSM).
Your `From | INPUT | Result` table *is* the transition function δ of an FSM, written in tabular form. The formal definition is a tuple (Q, Σ, δ, s₀, F) — states, input alphabet, transition function, start state, accepting states. Your table is δ. Your `ds` state is s₀.

The three-column format you're using (current state, input, next state + output) is the standard representation taught in every automata theory course. It's been around since the 1950s (Mealy and Moore machines).

So you didn't invent it. You independently arrived at the canonical form, which is the best way to arrive at something.

## OSAKA
tell me this please

theoretically

what is a list of things you need to know to write code for a perfect context menu??


## BRAVE

Here's the full list. Each item is a row (or group of rows) in your table.

| # | You need to know | Why |
|---|-----------------|-----|
| 1 | **States** — what states exist, what's the default | `ds`, `show`, `dispatch` |
| 2 | **Entry** — what input opens it, from which state | `contextmenu` event, right-click, long-press |
| 3 | **Position** — where it appears, how it clamps to viewport | `fitViewport`, `e.clientX/Y` |
| 4 | **Content** — what's in it, what drives it | nodes/relations, `buildItems(ctx)` |
| 5 | **Focus on open** — where focus lands | list gets focus, not first item |
| 6 | **Keyboard: cycle** — arrows, Home, End | `next(d)`, wrap |
| 7 | **Keyboard: dispatch** — ENTER on item | `dispatch(fn, pool)` |
| 8 | **Keyboard: shut** — ESCAPE, ENTER on list | `shut > pass` — pass to what? |
| 9 | **Keyboard: typeahead** — letter jumps to item | `startsWith(letter)` |
| 10 | **Dismiss: pointer** — click away, pointerdown on map | `shut`, no pass |
| 11 | **Dismiss: autohide** — does it have a timeout? | main menu has 34s, context menu currently doesn't |
| 12 | **Mutual exclusion** — what happens when another menu opens | `closeAllMenus()` |
| 13 | **ARIA** — roles, `aria-expanded` (n/a here), `aria-labelledby` | `role="menu"`, `role="menuitem"` |
| 14 | **TalkBack / SR** — what gets announced on open, on focus move | `aria-live`, `role="status"` |
| 15 | **Touch** — long-press = contextmenu, tap = dismiss | mobile browsers fire `contextmenu` on long-press |
| 16 | **Multiple instances** — two maps, two overlays | `allOverlays[]`, `allPendingCoords[]` |
| 17 | **Pass target** — after shut, where does focus go? | back to map? to button? to `body`? |
| 18 | **Scroll / resize** — does it reposition or dismiss? | currently: dismisses |
| 19 | **`inert`** — when is it set, when cleared | `ds` = `inert: true`, open = `inert: false` |
| 20 | **`suppressNextClick`** — why it exists, when it fires | prevents click-after-contextmenu from dismissing |

That's the full surface. Your table is the subset that's **implemented**. The gaps between the table and this list are your TODO.

The one that'll bite you: **#17**. The main menu button has a clear pass target (the button). The context menu's pass target is ambiguous — the map isn't focusable. That's the row you'll need to decide before the table is done.

