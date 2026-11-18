# Cinematic work section implementation plan

**Goal:** Implement the approved first concept as a spacious, responsive work section.

**Architecture:** Keep the existing React project data and native project dialog. Replace the featured/two-column gallery with five expanded rows. Use native CSS, the installed Basteleur Moonlight and Onest fonts, and the existing meadow layers for the forest transition.

**Tech stack:** React 19, TypeScript, CSS, esbuild for serverless render artifacts.

**Reference:** `output/concepts/work-section-six-styles/01-cinematic-forest.png`, 724 by 2172 pixels.

## Constraints and reference measurements

- Preserve the hero, About, Contact, section anchors, project notes, and five existing projects.
- No server, browser tools, typecheck, new dependencies, or project screenshots.
- Use placeholders exactly as shown in the reference.
- Reference content runs from x=48 to x=678, with previews starting at x=233.
- Previews have approximately 2:1 proportions and 14px corner radii at the reference scale.
- Heading starts around y=201; first preview starts around y=310. Five rows remain expanded.
- Deep forest background is approximately #1c2b14; matte olive previews are approximately #53632f; type and hairlines use warm ivory.
- Preserve the requested Basteleur Moonlight display font and Onest body font.

## Task 1: Recompose the work section

**Files:** `src/projects/Projects.tsx`, `src/projects/projects.css`, `src/projects/projectData.ts`.

- [x] Move each project title/category into the narrow left column, with a short underline and inline arrow button.
- [x] Place a large olive placeholder in the right column, followed by description and plain technology list.
- [x] Remove preview numbering, project count, featured styling, and compact grid.
- [x] Keep native dialog, Escape, backdrop close, focus return, and document scroll restoration.
- [x] Match reference categories: Legal research, Learning platform, Business website, Rental assistant, Windows app.

## Task 2: Join the meadow and forest

**Files:** `src/projects/projects.css`, `src/index.css`.

- [x] Match the forest base and olive surfaces with static procedural grain.
- [x] Blend into the existing hero's lower meadow, preserving its shader and text.
- [x] Reuse masked foreground grass at the section's lower edges and fade into About.
- [x] Collapse rows cleanly on phones, maintain readable type, and retain visible keyboard focus.

## Task 3: Verify without a server

**Files:** generated artifacts under `output/implementation/`.

- [x] Bundle the actual app with esbuild, without running TypeScript checks.
- [x] Render at 1440 by 900, 1280 by 800, and narrow phone widths using self-contained HTML previews.
- [x] Check all five expanded rows, placeholder count, horizontal overflow, desktop alignment, mobile order, dialog close, scroll restoration, and focus return.
- [x] Visually compare the implementation with the approved concept; adjust only measurable mismatches.
- [x] Run the existing lint command for edited source.

## Execution

Proceed inline under the user's existing implementation request. User authorization already covers creating the approved design, so no execution handoff is needed.

## Final user corrections

- Generate a new two-hillside image, with both left and right hills visible. The hero photograph is not reused as work terrain.
- Reuse mountMeadowRenderer and its original animation and CMYK passes, with transparent grass output only.
- Preserve the generated 2172 by 724 composition at a responsive 3:1 ratio. No CSS scaling or duplicated mirrored hills.
- New runtime asset: public/scene/work-hillsides.webp. Transparent alpha verified unchanged after lossless encoding.
- Keep shader effects off the section text, placeholders, and forest background.
- No T3 screenshots after the user prohibited them. Final asset validation used direct image inspection, alpha checks, lint, and an esbuild bundle.
- Before the final asset swap, all six responsive and project interaction checks passed; GPU checks confirmed three animation frames, preserved transparency, reduced-motion freeze, and no WebGL errors.
