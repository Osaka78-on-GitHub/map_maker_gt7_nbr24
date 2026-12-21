What's left:

**Interaction:**
- Typeahead (O, A, S)
- Escape (closes, returns focus to button)
- Outside click (closes)
- Auto-hide timer (34s)
- M key (shows bar, focuses button)
- Enter/Space on focused item (activates)
- Click on item (activates + closes)
- Rapid click (double, triple, fast)
- Drag on map while menu open (suppressNextClick)

**State:**
- Open → close → reopen (clean?)
- Open context while main is open
- Open main while context is open
- Two overlays + menu open simultaneously
- Resize viewport with menu open
- Scroll with menu open

**Performance:**
- Menu open + datachannel at 60Hz (stutter?)
- First open vs subsequent opens (same speed?)
- 10-year-old hardware feel (your gut test)

**Edge cases:**
- Menu at exact viewport corner
- Long label (does it break the 21ch width?)
- Empty LUT entry (node with no tooltip, no info)
- Map not loaded (does menu still work?)

That's the full surface. Pick an order that makes sense to you. I'm ready.

