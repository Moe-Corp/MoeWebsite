import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import remarkMermaid from './src/lib/remark-mermaid.mjs';
import moelogDark from './src/themes/moelog-dark.json' with { type: 'json' };

// https://astro.build/config
export default defineConfig({
  // Absolute URLs for canonical links, Open Graph, the RSS feed and the sitemap.
  site: 'https://moelog.moecorp.org',
  markdown: {
    // The MoeLog code colors, from the brand manual. The same file is the base
    // for the VS Code and Zed themes.
    shikiConfig: { theme: moelogDark },
    // ```mermaid fences become inline SVG before Shiki sees them.
    remarkPlugins: [remarkMermaid],
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
