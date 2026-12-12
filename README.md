# Yasser Mbarek’s portfolio

A single-page React portfolio with a typographic introduction, eleven projects, an About section, and contact links. The photograph in the headline links to About. Visitors can switch between a gallery and a compact list without losing access to any projects.

## Development

Use Node.js 20.19 or newer and install dependencies with `npm install`. The development command is `npm run dev`. The production command is `npm run build`, which runs TypeScript and Vite. Use `npm run lint` for ESLint.

## Editing the portfolio

- `src/hero` contains the navigation, resume link and introduction.
- `src/projects/projectData.ts` holds project names, preview paths, notes, technologies and public links. The matching 1280 × 800 WebP images are in `public/projects`.
- `src/projects/Projects.tsx` controls the two layouts and native project dialogs. Press Escape, click the backdrop or use Close to return to the project.
- `src/about` and `src/tech-stack` contain the profile and tools.
- `src/contact` contains the email link, clipboard action, GitHub link and return navigation.
- `src/index.css` sets typography, shared layout, colours and reduced-motion behaviour.

## Local verification

The verification scripts use local files and do not start a server.

```sh
npm run verify:preview -- --stage=page --width=1440 --height=900
npm run verify:hero
npm run verify:projects
```

The preview command creates an HTML file with embedded CSS, JavaScript, fonts and images. The hero and project checks run in isolated headless Chrome. Set `CHROME_PATH` if Chrome is outside the default Windows installation directory. Screenshots and JSON reports go to `output/implementation`.

The hero suite checks headline wrapping, navigation, fonts, photographs and reduced motion. The project suite checks layout bounds, both views, dialog behaviour, keyboard focus, anchor navigation and contact destinations.

## Credits

The [photograph of Tangier](https://unsplash.com/photos/white-buildings-overlook-a-blue-ocean-and-harbor-sjniJT-EOiQ) is by Othmane Ferrah on Unsplash. Onest and Instrument Serif are self-hosted with their SIL Open Font License files in `public/fonts`.
