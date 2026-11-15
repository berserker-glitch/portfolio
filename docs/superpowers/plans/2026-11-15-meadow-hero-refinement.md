# Meadow hero refinement plan

**Goal:** Correct the oversized navigation, dated YM mark, soft imagery, imperceptible lighting, and inconsistent layout reported by master.
**Architecture:** Keep the existing React hero and three independent image layers. Use a new vector monogram, bounded type sizes and container-aware composition. Increase source detail and native canvas resolution, then add readable terrain lighting and soft atmospheric rays in the existing WebGL renderer.
**Reference:** `output/hero-concepts-v4-landscape/01-meadow-contour.png`, with master's latest corrections taking precedence.

## Constraints

- Hero only. Preserve all seven original project screenshots.
- Do not start a server or use browser tools.
- Use serverless actual-source HTML renders for visual checks.
- Keep copy, scene direction, restrained motion, and accessible fallback.
- This shader and layout revision is substantial; run the production build once after completing it.

## Tasks

- [x] Replace the typed `ym/` with a compact custom vector mark. Set navigation to 13–15px, maintain 44px touch targets, and update the favicon to match.
- [x] Replace percentage-only placement and stretched text with bounded spacing, fluid type, portrait composition and short-landscape rules. Load global CSS before component CSS so it cannot override responsive custom properties and heights. Keep the intro, CTA and footer clear at 320px through ultrawide desktop widths.
- [x] Regenerate the foreground with crisp grass detail. Preserve its alpha cutout in lossless WebP and add a separate grass-detail material sampled at a finer scale.
- [x] Remove the two-million-pixel canvas cap. Render at native desktop resolution and appropriate mobile DPR, respecting hardware limits.
- [x] Add directional grass highlights, soft moving cloud shadows and warm sun shafts visible on the first frame. Keep reduced-motion rendering static and preserve context recovery.
- [x] Extend the self-contained verification harness to check viewport matrices, element collisions, canvas resolution and actual shader pixel changes. Use true iframe viewports and deterministic animation frames, with local file-based headless checks that await completion.
- [x] Inspect desktop, tablet, phone, short landscape and wide-screen composition. All 15 viewport/behavior cases passed, including native 3840x2160 rendering and 780x1688 retina canvas rendering. Shader pixel comparisons changed with time and pointer input, and stayed identical with reduced motion. No-WebGL fallback, About interactions, and context restoration passed. Production build and lint passed; all seven original project PNG hashes are unchanged. Documentation is updated.
