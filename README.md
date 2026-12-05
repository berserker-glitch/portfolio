# Yasser Mbarek's portfolio
The meadow portfolio, with a centered introduction, eleven selected projects, an editorial About section, and a pale sage Contact section. Self-hosted Basteleur Moonlight gives headings their character, with Onest for body copy and navigation.

The landscape has three independent image layers: sky, distant hills, and a transparent foreground meadow. The foreground is a compressed WebP with its original alpha mask and a separate luminance texture for surface detail. Shared color matrices soften the yellow grass, warm the blue/cyan hills, and align all layers to a warm sage/olive palette. The same matrices generate the WebGL grade and the SVG filters used in fallback mode. A native WebGL shader adds image-relief shading, passing cloud shadows, soft sun shafts, stronger grass sway, cloud travel, and independent layer drift. A slow camera move also animates the image layers without pointer input. Much of the lighting detail comes from the photographs. The shader applies additional lighting and motion over those images; it has no geometric terrain or ray-traced light simulation. Paper's [Halftone CMYK](https://shaders.paper.design/halftone-cmyk) filter runs as a second GPU pass over the composited scene. The official shader comes from the pinned `@paper-design/shaders` 0.0.82 package, with a GLSL interface adapter for the existing WebGL 1 context. The scene stays layered and animated. Both shader programs prepare while the three primary images load. All primary layers are preloaded, and the optional grass micro-detail texture starts after the first filtered frame, rather than delaying it. Failure of that optional material leaves the scene running. Its output is sampled directly from a framebuffer texture, with no flattened background image or CPU readback. The CMYK screen uses CSS-pixel dot spacing and a responsive ink blend, from 28% on compact screens to 70% on spacious ones. It renders at up to 2x resolution within the pixel budget to prevent moire/checker patches on 1x screens, including 1280 by 800. A forest-tinted overlay maintains text contrast. Unsupported filter hardware keeps the original lit meadow, and a total WebGL failure keeps the layered image fallback. Copy and navigation are real HTML. The monogram, decorative contour, selection handles, and code symbol have been removed.

The header contains centered Work, About, and Contact section links, between 13 and 15px with 44px touch targets. The centered introduction starts with a small role/location label, followed by "I make websites / and web apps.", a personal introduction that fits on one desktop line and wraps naturally on small screens, and one ivory work button. The redundant bottom category labels are removed. The introduction has one short entrance; hover feedback stays on the links. The first visible background frame already includes the final CMYK filter, with a short 180ms opacity transition. Raw image layers stay hidden during normal loading and appear only if rendering fails. Reduced motion reveals the completed scene immediately. The text uses opaque ivory and a light one-pixel shadow, with the original font weights. Container queries adapt the composition to portrait screens, and short landscape screens use their own spacing. Global styles load before component styles so they cannot override the responsive rules. The canvas preserves at least native CSS resolution, including 3840 by 2160, with up to 2x pixel density where the rendering budget allows.

The meadow fades into an olive ground color sampled from its lower edge. Selected work opens with 9anon AI and includes eleven projects. The cards slide sideways as you scroll past a CSS sticky track. They display in a regular list when the stack cannot fit or reduced motion is enabled. Project screenshots use native lazy loading. Cards open native dialogs with a short overview, implemented features, and technologies. Escape, the Close button, and backdrop clicks dismiss them; focus returns to the project trigger. The Work navigation and hero button scroll to this section.

About continues the olive ground with an open two-column editorial layout and two capability rows, rather than project cards. Contact changes to a pale sage background with rounded upper corners, a direct email link, GitHub, and a keyboard-accessible return-to-top link. Both collapse to one column on phones. A translucent scrollbar uses an ivory highlight, rounded thumb, and transparent track, with a thin scrollbar fallback for Firefox and native colors in forced-color mode.

## Development
```sh
npm install
npm run dev
```

## Production
```sh
npm run build
npm run lint
```

## Visual verification without starting a server
```sh
npm run verify:preview -- --width=1600 --height=900
npm run verify:preview -- --width=390 --height=844
npm run verify:preview -- --width=1600 --height=900 --fallback
npm run verify:preview -- --width=1600 --height=900 --interactions --context-loss
npm run verify:preview -- --width=390 --height=844 --reduced-motion
npm run verify:preview -- --width=3840 --height=2160 --display-width=1600
npm run verify:hero
npm run verify:projects
npm run verify:preview -- --stage=page --width=1440 --height=900
```

The preview command bundles the actual source and local assets into self-contained HTML files under output/implementation. Each uses an iframe with the requested viewport width and height, so orientation and height queries behave correctly. Larger viewports scale to fit the preview without changing the app's internal layout.

The hero check uses an isolated, headless local Chrome over an OS pipe and starts no server. It checks 18 configurations across phones, retina screens, tablets, laptops, short landscape screens, ultrawide and 4K displays. It checks viewport-centered navigation, element bounds, headline wrapping, native canvas resolution, shader animation, actual six-second ambient pixel changes, reduced motion in both CSS and WebGL, fallback, header link destinations, CMYK initialization and pixel changes, a missing-derivatives fallback, 1280 by 800 supersampling, and context restoration for both render passes. Live resize checks additionally cover phone, landscape, tablet, and desktop sizes without reloading. PNGs and JSON reports are saved under output/implementation. Set CHROME_PATH if Chrome is installed somewhere other than the default Windows path. Run selected cases with `npm run verify:hero -- retina-phone 4k lighting-recovery`.

The projects check covers seven desktop, tablet, phone, landscape, and reduced-motion configurations. It checks all eleven projects and their screenshots, keyboard navigation through the project stack, layout overflow, continuity across all four sections, all header links, About and Contact content bounds, keyboard focus, the email destination, return-to-top navigation, display font loading, desktop description wrapping, all project dialogs, and scroll locking. It saves full-page, project, About, Contact, and dialog PNGs with JSON reports, including the styled scrollbar. The page preview mode renders the full document directly; the default hero preview retains an iframe viewport.

## Source
- src/App.tsx: the single main landmark and Hero, Projects, About, and Contact sections.
- src/hero/Hero.tsx: hero structure and visible copy.
- src/hero/HeroHeader.tsx: native Work, About, and Contact section anchors.
- src/hero/MeadowScene.tsx: independent image layers and the color-matched fallback.
- src/hero/sceneRenderer.ts: WebGL lifecycle, resizing, texture setup, and frame scheduling.
- src/hero/cmykPass.ts: Paper's CMYK filter, GPU framebuffer, deterministic noise, and resource cleanup.
- src/hero/shaders.ts: layer composition, sunlight, grass motion, and cloud shadows.
- src/hero/sceneColor.ts: shared white balance, saturation, contrast, and color matrices for WebGL and fallback.
- src/projects/Projects.tsx: project screenshots and accessible native project dialogs.
- src/projects/projectData.ts: the eleven projects and their descriptions.
- src/projects/projects.css: the continuous olive section and responsive showcase layout.
- public/scene: three landscape layers and one grass-detail material, approximately 1.14 MB combined. The foreground is 1672 by 941 pixels; the detail material is 1254 by 1254 and is sampled at a finer scale in the shader.
- src/about/About.tsx and about.css: the editorial introduction and practical capability rows.
- src/contact/Contact.tsx and contact.css: pale sage closing section, email, GitHub, and return navigation.
- public/fonts: self-hosted Basteleur Moonlight by Keussel and Onest, with their SIL Open Font License notices.

Reduced-motion preference stops continuous rendering, wind, pointer response, and CSS entrances. Rendering pauses when the page or scene is hidden. If WebGL is unavailable or its context is lost, the three image layers stay visible; the shader renderer recovers when the context is restored.

The seven original project screenshots in public are preserved unchanged and unused. The header links scroll to Work, About, and Contact; the contact address opens email. Screny's project notes link to its public Windows release; no private source links are exposed.
