# Talkback says "list" on basemap
## Ask Brave says
If TalkBack is announcing "list" specifically **on the basemap layer itself** (not the controls), it's because TalkBack is treating the layer container (`.ol-layers` or the individual `.ol-layer` div) as a list — likely because it has multiple child elements and no explicit role to override that interpretation.

**Quick fix — tell TalkBack the map is a single region, not a list of items:**

On your map container div, add:

```html
<div id="map" class="map" role="region" aria-label="Map" tabindex="0"></div>
```

This is the pattern from [OpenLayers' own accessibility example](https://openlayers.org/en/latest/examples/accessible.html). The `role="region"` + `aria-label` makes TalkBack announce the whole map as one named region and prevents it from drilling into the internal layer divs and announcing list semantics.

**If that alone doesn't stop it**, the `.ol-layers` wrapper div (OpenLayers auto-creates this inside the viewport) may need:

```css
/* or via JS after map init */
document.querySelector('.ol-layers').setAttribute('role', 'presentation');
```

`role="presentation"` strips the implicit list semantics from the container without hiding it visually.

**To confirm the source**, inspect the DOM in Chrome DevTools while TalkBack focus is on the basemap — look at the `.ol-layer` div and its parent for any `role` attribute or unexpected `<ul>`/`<li>` structure. If you see a `role="list"` inherited from a framework or wrapper, that's your culprit.

3. TB TTS: TalkBack says "list" on basemap

The .ol-viewport has tabindex="0" but no aria-label. TalkBack has nothing to announce so it's grabbing a nearby role. Add a label where you set the tabindex:

const vp = document.getElementById('mapAerial').querySelector('.ol-viewport');
vp.tabIndex = 0;
vp.setAttribute('aria-label', 'Aerial map');

Same for OSM. One line each. TalkBack now says "Aerial map, button" instead of "list."
