# Halftone meadow motion

**Goal:** Make the CMYK meadow visibly more alive, with moving sunlight, cloud drift, grass sway, pointer depth, and a short entrance.

**Purpose and timing:** Environmental motion communicates depth and changing light. Keep it in the existing 30fps renderer, with slow autonomous movement and damped pointer response. Prepare the shaders alongside the primary image loading and reveal only the completed filtered frame with a 180ms opacity transition. Keep raw fallback layers hidden during normal loading and defer the optional grass-detail material until after first paint. Reduced motion shows the completed scene immediately and freezes environmental movement.

**Files:** Adjust `src/hero/shaders.ts`, `src/hero/sceneRenderer.ts`, and `src/hero/meadow.css`. Preserve Paper's CMYK filter, hero copy, page sections, images, and responsive dimensions. No new libraries or animation loops.

- [x] Add slow sky drift and strengthen existing wind, moving cloud shadows, sunlight, and pointer depth without moving the foreground silhouette.
- [x] Animate the image layers themselves with a slow 2.4% camera move, cloud travel, and independent hill/foreground depth movement, keeping the CMYK dot grid stationary.
- [x] Show the completed filtered scene directly, with a short opacity transition and an instant reduced-motion path. Reserve raw image fallback for rendering failures.
- [x] Make halftone spacing track CSS pixels, reduce the ink blend on compact viewports, and verify live width/height/orientation changes without reloading.
- [x] Remove the 1280x800 moire/checker patches by supersampling the rotated CMYK screens at up to 2x resolution within the existing GPU budget.
- [x] Supersede the photo-to-filter entrance: keep raw fallback images hidden during normal loading, compile shaders alongside primary image loading, defer the optional 1 MB detail material, and reveal only a complete filtered frame with a short opacity transition.
- [x] Keep hero copy legible with opaque ivory and a light one-pixel shadow, retaining normal font weights and omitting a text veil.
- [x] Inspect desktop/phone renders and entrance frames. Compare the existing six-second pixel-lighting measurements, verify context recovery and reduced motion, and run lint. No server, browser tools, or typecheck.
