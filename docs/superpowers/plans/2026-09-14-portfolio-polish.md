# Portfolio polish implementation plan

> **For agentic workers:** Execute this plan inline in the current portfolio workspace.

**Goal:** Make the portfolio feel more intentional and easier to scan while keeping motion restrained, purposeful, and accessible.

**Architecture:** Keep the current React/Vite/Tailwind/GSAP/Framer Motion stack. Reduce animation ownership so each section has one clear entrance pattern, then add small stateful transitions for navigation, project media, and the motion study. Preserve existing content, URLs, assets, and native scrolling.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS, GSAP, Framer Motion, CSS transitions, Canvas 2D.

**Spec:** `docs/superpowers/specs/portfolio-upgrade.md` and the existing portfolio refinement plan.

## Global Constraints

- Do not start a server or use browser tools.
- Do not migrate frameworks, add dependencies, or replace existing project assets.
- Keep motion on `transform`, `opacity`, and color where possible; do not use `transition: all`.
- Respect `prefers-reduced-motion` for CSS, GSAP, Framer Motion, and Canvas behavior.
- Keep all navigation targets and external project destinations working.
- Preserve the existing off-black, muted sage visual system and sentence-case copy.

### Task 1: Establish restrained motion tokens and page texture

**Files:**
- Modify: `src/index.css`
- Modify: `src/App.css`

- [x] Remove unused Vite starter styles from `App.css` and make the root layout full-width.
- [x] Add shared motion variables, a subtle grain/texture layer, and consistent interactive states.
- [x] Ensure focus-visible states remain obvious and reduced motion disables texture animation/transitions.

### Task 2: Make section reveals deliberate

**Files:**
- Modify: `src/components/Hero.tsx`
- Modify: `src/components/Projects.tsx`
- Modify: `src/components/SkillsConstellation.tsx`
- Modify: `src/components/SkillsConstellation.css`

- [x] Use one scoped hero entrance with a shorter, calmer stagger.
- [x] Reduce project reveal distance and stagger so the gallery does not feel like a sequence of presentations.
- [x] Replace the full skills layout entrance with a simple opacity/translate reveal and add static number markers to capability rows for stronger scanning.

### Task 3: Refine interactive motion and feedback

**Files:**
- Modify: `src/components/Navigation.css`
- Modify: `src/components/Projects.css`
- Modify: `src/components/GenerativeSculpture.tsx`
- Modify: `src/components/Hero.css`
- Modify: `src/components/Footer.css`

- [x] Keep hover feedback small and fast, especially on project screenshots and the footer CTA.
- [x] Make the sculpture's idle rotation slower and pause the canvas when it is not visible or when the user prefers reduced motion.
- [x] Add an intentional active/pressed state to controls without introducing looping or decorative motion.

### Task 4: Verify the focused pass

**Files:**
- Inspect: all modified files and `package.json`

- [x] Search for `transition: all`, layout-property transitions, and unscoped GSAP selectors.
- [x] Run `npm run lint` because this pass changes multiple React/CSS files and interaction code.
- [x] Do not run a server or browser; record that visual verification remains unavailable in the handoff.
