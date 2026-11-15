# Selected projects section

**Goal:** Extend the existing meadow portfolio with 9anon AI, Mohibi Maths, El Patio Cultural, Reservo, and Screny, using placeholders instead of project images.
**Design:** Keep Onest, ivory text, olive/forest tones, restrained motion, and the existing page gutters. Fade the bottom of the meadow into a matching forest background. Use one featured project followed by four projects in a two-column layout, with a single column on phones. Keep headings modest and project copy factual.
**Architecture:** Extract the existing hero into its own section, keep one main landmark, and add a focused projects component with typed project data. Use native dialogs for short project notes. The hero CTA and Work navigation target the new section. No project screenshots, generated images, fake links, user counts, or business metrics.
**Constraints:** Do not start a server or use browser tools. Preserve all existing project PNGs. Use the current serverless rendering harness and local headless file checks. Do not run a typecheck for this section addition.

- [x] Build the hero-to-projects transition and shared layout tokens.
- [x] Build all five placeholder cards and accessible project dialogs.
- [x] Wire local Work navigation and verify keyboard/focus/scroll behavior.
- [x] Inspect full-page desktop and phone renders, check for overflow and project images, run lint, and update documentation.
