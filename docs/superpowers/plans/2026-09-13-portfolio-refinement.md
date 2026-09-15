# Portfolio refinement implementation plan

**Goal:** Present Yasser Mbarek's real work through a professional visual system and working demonstrations of interface engineering.

**Architecture:** Keep the existing React, TypeScript, Vite, Tailwind, GSAP, and Motion stack. Give each section its own stylesheet. Use native scrolling, scoped animation lifecycles, and real project screenshots.

**Design read:** A developer portfolio for clients and hiring teams, with dark editorial typography, restrained sage accents, image-led projects, and interactive code-native artwork.

**Constraints:** Do not start a server or use browser tools. Preserve existing project links and personal facts. Do not invent performance metrics, employment history, or availability. Respect reduced motion, keyboard navigation, and mobile layouts.

## Implementation

- [ ] Replace the global custom cursor and smooth-scroll loop in `src/App.tsx` with a semantic shell and native scrolling. Establish shared type, spacing, focus, and button rules in `src/index.css`.
- [ ] Refine `src/components/Hero.tsx` and add `Hero.css`, `GenerativeSculpture.tsx`, and `src/lib/sculpture.ts`. Render a real mathematical mesh with pointer rotation, shape controls, pause, reduced motion, and offscreen suspension.
- [ ] Replace repeating project mockups with existing screenshots in `Projects.tsx` and `Projects.css`. Retain all seven destinations and make the lead project's technical description expandable.
- [ ] Replace generic skills tiles with a capability summary and a working spring motion study in `SkillsConstellation.tsx` and its stylesheet.
- [ ] Refine navigation, contact, and command palette. Add active-section indication, keyboard-safe mobile navigation, a focus-managed dialog, and honest email-copy feedback.
- [ ] Update metadata and README to match the finished portfolio. Remove unused starter/mockup components.

## Validation

- Run `npm run lint` and `npm run build` once integration is ready. This is a substantial change with new typed geometry and multiple interactive components.
- Validate geometry for finite coordinates, closed seams, and distinct shape endpoints using Node assertions against the bundled math module.
- Inspect responsive CSS, motion cleanup, reduced-motion branches, disclosures, links, and keyboard control code. No server or browser will be started; record the limit on visual verification.
