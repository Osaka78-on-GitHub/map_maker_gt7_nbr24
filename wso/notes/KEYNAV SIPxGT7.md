# KEYNAV SIPxGT7
## NOTES
### Conditional Logic
While working on the logic for keynav, 
I really started to notice Ask Brave loves adding s##t.
I kept telling him to stop it 
and told him to use what is already in the code for logical pivots.
He gave me this beautiful table.
I wrote at the top what to do with it.

The reason why its 1 is it went straight to the top of the HITLIST
and soon after KEYNAV was pretty much done.

1. utilise this idea for keynav logic

| Signal         | Already in your HTML     |
| -------------- | ------------------------ |
| What's focused | `document.activeElement` |
| Container      | `[role="menu"]`          |
| Items          | `[role="menuitem"]`      |
| Open/closed    | `.inert`                 |
| Focusable      | `tabindex="0"`           |
