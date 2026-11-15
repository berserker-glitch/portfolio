# Meadow hero liveliness refinement

**Goal:** Remove the visible name from the header, center the navigation in the viewport, replace the awkward headline, and make the scene feel alive while keeping motion restrained.
**Scope:** Hero only. Preserve the logo, project images, scene composition, and existing destinations. Use unslop for copy. No server, browser tools, or typechecks for this localized revision.
**Approach:** A three-column header grid keeps the nav centered independently of the logo. The headline becomes "I design & build / for the web." A single short entrance applies to the copy, and the decorative line fades in. Existing WebGL lighting gains clearer cloud-shadow movement and a small grass warp that keeps the hill alpha silhouette fixed. Reduced motion freezes scene motion and disables CSS entrances.

- [x] Remove the header name, center the navigation, and rewrite the heading and supporting copy.
- [x] Add limited entrance/hover feedback and gentle ambient wind with clearer cloud shadows.
- [x] Verify viewport centering, small-screen clearance, About interactions, six-second shader pixel changes, reduced motion, and fallback. All 15 cases pass. Desktop, retina phone and short-landscape renders were inspected. Lint passes. Reduced motion disables both CSS entrances and all shader pixel movement. No server, browser tools, or typechecks were used.
- [x] Explain the actual shader effects and distinguish image-based shading from a geometric light simulation. Much of the original light comes from the photos; the custom WebGL shader adds surface shading, sun shafts, cloud shadows, grass sway, and pointer parallax.
