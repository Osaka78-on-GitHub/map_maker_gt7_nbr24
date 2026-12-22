<!--version:20261223_1-->
<!--codename:ds-->
# STATES.md
## DEFAULT STATES
defintion:'Default State' aka 'ds' should match resting state. As in, ON is FOCUSED. Light is switched on, light is drawing power. Every Dad loves switching lights back to default state.
|KEYWORD|MEANING|
|---|---|
|ds|Default state|
|show|centre stage|
|hide|hidden|
|CAPS|User input|
|focus|in focus|

Focus follows TAB, ENTER, CLICK, TAP, HOTZONE, HOTKEY, TALKBACK SWIPE etc.
If a user touches it, it's in focus

CSS Highlight follows focus.


| From         | Input                   | To                         |
| ------------ | ----------------------- | -------------------------- |
| ds           | tab / M / hotzone       | focused                    |
| focused      | ENTER                   | open (focus stays on btn)  |
| focused      | ArrowDown               | open (focus on first item) |
| focused      | ArrowUp                 | open (focus on last item)  |
| focused      | ESCAPE                  | ds                         |
| focused      | tab away                | ds (timer starts)          |
| open         | ESCAPE                  | focused                    |
| open         | click item              | ds + action fires          |
| open         | click btn               | ds                         |
| *            | click away              | ds (immediate hide)        |
| *            | hotzone                 | focused                    |
| focused/open | timer fires (defocused) | absent                     |
| absent       | M / hotzone             | focused                    |
