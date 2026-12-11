// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';

import tailwindcss from '@tailwindcss/vite';

import { fontsourceVariants } from './config/fonts.mjs';
import { sitemap } from './config/sitemap.mjs';
import { katexPlugin } from './src/lib/math/katex.ts';

// https://astro.build/config
export default defineConfig({
  // User site (<user>.github.io) is served from the domain root, so no `base` is needed.
  site: 'https://nickslugg.github.io',
  // GitHub Pages only serves static files. This is Astro's default; stated explicitly
  // so that adding an adapter later doesn't silently change the deployment model.
  output: 'static',
  // GitHub Pages serves each page as `<route>/index.html` at `/<route>/`. Matching that
  // here keeps dev behaviour, internal links and canonical URLs consistent.
  trailingSlash: 'always',
  // Self-hosted Inter and Source Serif 4 from local Fontsource packages (see
  // config/fonts.mjs). Astro hashes and serves the files and generates
  // metric-matched fallbacks to limit layout shift while they load.
  fonts: [
    {
      name: 'Inter',
      cssVariable: '--font-inter',
      provider: fontProviders.local(),
      options: { variants: fontsourceVariants('@fontsource-variable/inter', 'inter', '100 900') },
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    },
    {
      name: 'Source Serif 4',
      cssVariable: '--font-source-serif',
      provider: fontProviders.local(),
      options: {
        variants: fontsourceVariants('@fontsource-variable/source-serif-4', 'source-serif-4', '200 900'),
      },
      fallbacks: ['ui-serif', 'Georgia', 'serif'],
    },
  ],
  // Astro's default Markdown processor (Sätteri), with math enabled: `$...$` and
  // `$$...$$` are typeset by KaTeX at build time (src/lib/math/katex.ts). MDX
  // inherits this processor, so .md and .mdx render math identically.
  markdown: {
    // Light code-block theme to match the paper background; the default
    // (github-dark) would put near-black blocks in an otherwise light page.
    // github-light-default rather than github-light: every token colour meets
    // WCAG AA (4.5:1) on its background; github-light's orange is 3.5:1.
    shikiConfig: { theme: 'github-light-default' },
    processor: satteri({
      features: { math: true },
      mdastPlugins: [katexPlugin],
    }),
  },
  // MDX for research themes and projects. It uses the same Markdown processor
  // (Astro's default, Sätteri) as .md files.
  // sitemap: writes dist/sitemap.xml from the pages each build generates.
  integrations: [mdx(), react(), sitemap()],
  vite: {
    plugins: [tailwindcss()]
  }
});
