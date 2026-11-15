# Meadow hero implementation plan

**Goal:** Replace the portfolio with only the approved Meadow contour hero, preserving all existing project PNGs.
**Architecture:** React and TypeScript; separately generated aligned sky, distant terrain and foreground alpha layers; a native WebGL compositor applies restrained directional sunlight and moving cloud shadows. HTML supplies the real copy and navigation. SVG supplies the exact reference curve and handles.
**Reference:** output/hero-concepts-v4-landscape/01-meadow-contour.png
**Scope:** Hero only. No server start. No additional site sections. Preserve public/*.png byte-for-byte. Keep the design explorations.

## Reference measurements
Reference canvas: 1672 by 941. Logo group begins at 7% horizontal and 4.2% vertical. Navigation ends at 94.5% horizontal.
Headline block begins near 12% horizontal and 27% vertical. Two lines, approximately 56px at reference size, book weight, warm ivory.
Copy: A developer. / With a design habit.
Supporting copy: Full-stack development with an eye for the details.
CTA: See what I build, with a pale-lime north-east arrow and a fine ivory underline.
Lower-left text: Websites / Applications / Experiments, near 7% horizontal and 90% vertical.
Foreground rises from 82% vertical at the left edge to 44% at the right. Thin curve follows this slope then loops in the upper-right; tiny outlined handles at 7.4%,78.1% and 96.5%,36%.

## Tasks and verification
- [x] Create aligned independent sky, distant-hill and transparent foreground textures. Compare their composited contours with the reference before adding copy.
- [x] Remove the old src implementation and unused starter/config code. Preserve and hash-check project images.
- [x] Create src/hero/MeadowScene.tsx and src/hero/shaders.ts. Compositor uses three textures, restrained cloud-shadow modulation, screen-space grass normals, broad sunlight and very small pointer response. Provide an image-layer fallback, context-loss handling, resize cleanup, reduced-motion support and visibility pausing.
- [x] Build the real header, hero copy, CTA, exact SVG artwork and lower-left category text. Use an open-license matching sans font. Hero links use known GitHub and email destinations; About is a small accessible in-hero disclosure.
- [x] Build a serverless verification bundle from the actual source. Render and inspect at the background checkpoint, finished desktop checkpoint, and phone size. Check scene readiness, WebGL errors, missing assets and horizontal overflow.
- [x] Tune against the 1672x941 reference. Keep the diagonal hill geometry and UI positions faithful; do not redesign.
- [x] Run the production build and lint after the rewrite. This substantial shader rebuild warrants the TypeScript build. Verify original project image hashes are unchanged.

