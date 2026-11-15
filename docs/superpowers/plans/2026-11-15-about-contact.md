# About and contact implementation plan

**Goal:** Finish the portfolio with About and Contact sections that share the meadow's colors and typography while using different compositions from the project grid.

**Design:** Keep self-hosted Onest for body copy and navigation, with Basteleur Moonlight for headings following master's font choice. Preserve ivory, olive, and forest. About is an open editorial layout with a narrow introduction column, a larger personal statement, and two practical capability rows. Contact is a full-width pale sage closing section with a modest heading, an email link, GitHub, and a return-to-top link. No portraits, new image assets, repeated project cards, invented experience, availability claims, or heavy motion.

**Architecture:** Add `src/about/About.tsx` and `src/contact/Contact.tsx`, each with its own CSS. Render both after Projects in `src/App.tsx`. Change `src/hero/HeroHeader.tsx` to three native Work, About, and Contact anchors. Remove obsolete disclosure code and styles. Use current React and native CSS without new dependencies.

**Constraints:** Do not start a server, use browser tools, run a typecheck, or change project images. Use the existing self-contained file rendering harness for visual and interaction checks. Execute inline.

- [x] Add semantic About content at `#about`, with `aria-labelledby="about-heading"` and a focusable section anchor.
- [x] Add Contact at `#contact`, with a working `mailto:yassermbarek25@gmail.com`, public GitHub link, and `#home` return link. Give email sufficient room and safe wrapping at 320px.
- [x] Render Hero, Projects, About, and Contact in order, retaining one main landmark and the existing project dialogs.
- [x] Replace the About disclosure with `href="#about"`, point Contact to `#contact`, and simplify the obsolete disclosure styles and preview interaction checks.
- [x] Self-host the original Basteleur Moonlight WOFF2 and its OFL notice, apply it to display headings, and verify font loading and wrapping throughout the page.
- [x] Keep the hero supporting text on one desktop line, allow natural wrapping on small screens, and style a translucent scrollbar with a transparent track and Firefox fallback.
- [x] Render desktop, tablet, phone, narrow phone, landscape, and reduced-motion cases without a server. Check continuity, overflow, email bounds, hash navigation, focus, and retained project dialogs. Inspect the resulting desktop and phone PNGs.
- [x] Run ESLint and diff whitespace checks. Update README and mark this plan complete.

## Validation

Extend the existing serverless checks to assert the four section anchors occur in order, adjacent section edges touch, and About/Contact have different layouts and backgrounds without horizontal overflow. Activate all three header links and the return link, verify their hash and scroll destinations, and check the email and GitHub destinations. Reuse the five-project dialog checks. Render the real source with esbuild and local headless Chrome over an OS pipe, opening only self-contained `file://` documents. No new unit tests are needed for static copy or styling.
