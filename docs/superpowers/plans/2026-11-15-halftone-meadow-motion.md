# Halftone meadow motion

**Goal:** Make the CMYK meadow visibly more alive, with moving sunlight, cloud drift, grass sway, pointer depth, and a short entrance.

**Purpose and timing:** Environmental motion communicates depth and changing light. Keep it in the existing 30fps renderer, with slow autonomous movement and damped pointer response. Use a single 1.2-second opacity/transform entrance as the shader becomes ready, retaining the fallback layers underneath until the handoff finishes. Reduced motion shows the completed scene immediately and freezes environmental movement.

**Files:** Adjust `src/hero/shaders.ts`, `src/hero/sceneRenderer.ts`, and `src/hero/meadow.css`. Preserve Paper's CMYK filter, hero copy, page sections, images, and responsive dimensions. No new libraries or animation loops.

- [ ] Add slow sky drift and strengthen existing wind, moving cloud shadows, sunlight, and pointer depth without moving the foreground silhouette.
- [ ] Animate the image layers themselves with a slow 2.4% camera move, cloud travel, and independent hill/foreground depth movement, keeping the CMYK dot grid stationary.
- [ ] Add a brief shader entrance with a complete fallback image underneath, and an instant reduced-motion path.
- [ ] Make halftone spacing track CSS pixels, reduce the ink blend on compact viewports, and verify live width/height/orientation changes without reloading.
- [ ] Remove the 1280x800 moire/checker patches by supersampling the rotated CMYK screens at up to 2x resolution within the existing GPU budget.
- [ ] Supersede the photo-to-filter entrance: keep raw fallback images hidden during normal loading, compile shaders alongside primary image loading, defer the optional 1 MB detail material, and reveal only a complete filtered frame with a short opacity transition.
- [ ] Inspect desktop/phone renders and entrance frames. Compare the existing six-second pixel-lighting measurements, verify context recovery and reduced motion, and run lint. No server, browser tools, or typecheck.
