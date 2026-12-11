# nickslugg.github.io

Source for the academic website of Nicholas Slugg, a PhD student in Computational Mathematics.

**Live site:** <https://nickslugg.github.io>

## Stack

| Concern       | Choice                                                                 |
| ------------- | ---------------------------------------------------------------------- |
| Framework     | [Astro](https://astro.build) 7, static output                          |
| Interactivity | React 19 islands, used only where a component is genuinely interactive |
| Language      | TypeScript (strict)                                                    |
| Styling       | Tailwind CSS 4 (configured in CSS via `@theme`)                        |
| Hosting       | GitHub Pages, deployed by GitHub Actions                               |

Planned additions: content collections for publications, research themes and
projects; MDX; KaTeX math rendered at build time; a YAML-driven CV.

## Requirements

- Node.js **22.23.4 or newer** (CI builds with Node 24)
- npm

## Development

```sh
npm install           # install dependencies
npm run dev           # start the dev server at http://localhost:4321
npm run check         # type-check .astro, .ts and .tsx files (astro check)
npm run build         # build the static site into ./dist
npm run preview       # serve ./dist locally to verify the production build
```

To run the dev server in the background (useful for agents and long sessions):

```sh
npx astro dev --background
npx astro dev status | logs | stop
```

## Project structure

```text
.github/workflows/deploy.yml   GitHub Pages deployment
public/                        files served as-is (favicons, PDFs)
src/pages/                     routes; each file becomes a page
src/styles/global.css          Tailwind entry point and design tokens
astro.config.mjs               Astro configuration
```

The structure will grow as later phases add `src/content`, `src/components`
and `src/layouts`.

## Deployment

Every push to `main` triggers `.github/workflows/deploy.yml`, which:

1. installs dependencies with npm (detected from `package-lock.json`),
2. runs `npm run check`; **type errors fail the deployment**,
3. runs `npm run build` and uploads `dist/` as a Pages artifact,
4. deploys the artifact to GitHub Pages.

The workflow can also be started manually from the **Actions** tab
(*Deploy to GitHub Pages → Run workflow*).

Because this is a user site (`<user>.github.io`), it is served from the domain
root and the Astro config sets no `base` path.

### One-time repository setup

In **Settings → Pages**, set **Build and deployment → Source** to
**GitHub Actions**.
