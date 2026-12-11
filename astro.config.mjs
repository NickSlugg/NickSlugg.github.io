// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // User site (<user>.github.io) is served from the domain root, so no `base` is needed.
  site: 'https://nickslugg.github.io',
  // GitHub Pages only serves static files. This is Astro's default; stated explicitly
  // so that adding an adapter later doesn't silently change the deployment model.
  output: 'static',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()]
  }
});
