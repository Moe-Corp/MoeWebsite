import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import remarkMermaid from './src/lib/remark-mermaid.mjs';

// https://astro.build/config
export default defineConfig({
  // Absolute URLs for canonical links, Open Graph, the RSS feed and the sitemap.
  site: 'https://moelog.moecorp.org',
  markdown: {
    // Its comments stay readable on the charcoal code panels (github-dark's do not).
    shikiConfig: { theme: 'github-dark-default' },
    // ```mermaid fences become inline SVG before Shiki sees them.
    remarkPlugins: [remarkMermaid],
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
