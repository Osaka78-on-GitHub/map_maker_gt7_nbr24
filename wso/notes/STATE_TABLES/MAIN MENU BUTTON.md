| From      | Mechanism            | Current Behaviour                                 | correct? |
| --------- | -------------------- | ------------------------------------------------- | -------- |
| ds        | F5                   | bar show, startAutohide, no autofocus             | y        |
| ds        | HOTZONE              | bar show, btn focus, cancelAutohide               | y        |
| ds        | M key                | bar show, btn focus, cancelAutohide               |          |
| show      | focusin (bar)        | cancelAutohide                                    |          |
| show      | focusout (bar)       | startAutohide                                     |          |
| show      | autohide timeout     | bar hide                                          |          |
| show      | CLICK                | shut everything else & open main menu list        |          |
| show      | TAB to button        | btn focus, cancelAutohide                         |
| show      | btn focus, ENTER     | shut everything else & open main menu list        |
| show      | btn focus, ARROWDN   | btn.click() → row 7, then items[0].focus()        |
| show      | btn focus, ARROWUP   | btn.click() → row 7, then items[last].focus()     |
| open      | CLICK                | shut everything else & focus button               |
| show/open | TAB                  | pointer advances, no handler fires                |
| show/open | SHIFT+TAB            | pointer retreats, no handler fires                |
| show/open | CLICK NOT HOTZONE    | ds, bar hide                                      |
| open      | ESCAPE               | ds, btn.focus()                                   |
| open      | ENTER on ul (cur=-1) | closeAllMenus, btn.focus()                        |
| open      | ENTER on li (cur≥0)  | li.click() → dispatch, close (ds + startAutohide) |
| open      | ARROWDN              | cur=-1 → items[0].focus(); else next(1)           |
| open      | ARROWUP              | cur=-1 → items[last].focus(); else next(-1)       |
| open      | HOME                 | items[0].focus()                                  |
| open      | END                  | items[last].focus()                               |
| open      | TYPEAHEAD            | nothing                                           |
| open      | CLICK line           | dispatch, close (ds + startAutohide)              |
