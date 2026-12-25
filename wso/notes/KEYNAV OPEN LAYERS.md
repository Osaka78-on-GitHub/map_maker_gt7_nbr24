# KEYNAV OPEN LAYERS
Map — keyboardEventTarget https://openlayers.org/en/latest/apidoc/module-ol_Map-Map.html

KeyboardPan https://openlayers.org/en/latest/apidoc/module-ol_interaction_KeyboardPan-KeyboardPan.html

KeyboardZoom https://openlayers.org/en/latest/apidoc/module-ol_interaction_KeyboardZoom-KeyboardZoom.html

interaction/defaults https://openlayers.org/en/latest/apidoc/module-ol_interaction_defaults.html

Accessible Map example https://openlayers.org/en/latest/examples/accessible.html

GitHub Discussion #15406 https://github.com/openlayers/openlayers/discussions/15406

| Approach | How |
|----------|-----|
| Two interactions | `KeyboardPan({pixelDelta: 128})` + `KeyboardPan({pixelDelta: 1})`. Toggle `map.removeInteraction()` / `map.addInteraction()` on modifier keydown/keyup |
| Custom interaction | Extend `KeyboardPan`, read `e.shiftKey` in the handler, pick the delta per press |

| Modifier | Blender | CAD (AutoCAD etc.) | Meaning |
|----------|---------|-------------------|---------|
| **Shift** | 1/10th speed (fine) | small step size | **precision / smaller steps** |
| **Ctrl** | snap to increments | grid snap | **discrete / locked steps** |
| **Shift+Ctrl** | fine snap (0.1 unit) | — | **fine + locked** |

## OSAKA says
im talking about a different subject now

mouse contraint is useful in map editing when you need to touch a single pixel, but not the pixel next to it
## BRAVE says
Yeah. That's a different problem. Not "move the camera slowly." It's "pick the right pixel."

You can't slow the cursor. It's OS-level. 1:1 with the physical mouse. No browser API touches that.

What you **can** do is constrain what the cursor *does*:

| Approach | How | Standard? |
|----------|-----|-----------|
| Zoom in | make the target pixel bigger | yes, universal |
| Snap to vertex | pick point locks to nearest existing node | yes, all GIS/CAD |
| Crosshair + nudge | cursor shows a crosshair, arrows nudge it 1px before click commits | CAD (AutoCAD "precise input") |
| Coordinate entry | type the exact lon/lat instead of clicking | GIS (QGIS, ArcGIS) |
| Two-click confirm | first click previews, second click commits, arrows adjust between | some CAD |

The crosshair + nudge is the closest to what you're describing. Cursor moves freely, crosshair follows, arrows shift the crosshair 1px at a time, click commits. You're not moving the mouse slowly. You're moving the *pick point* slowly.

In OL terms: a custom interaction that tracks the pointer, shows a preview overlay at the snapped position, and only fires the actual pick on click. Arrow keys adjust the snap offset by 1px.

Down the track. Not a spec question. A design decision.

