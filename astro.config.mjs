// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';
import { mathml } from './src/plugins/mathml.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://cosys.work',
  trailingSlash: 'never',
  // 'file' emits /clinic-app.html, which Netlify serves at /clinic-app with no
  // trailing-slash redirect. Matches trailingSlash: 'never' above.
  build: { format: 'file' },
  // The form confirmations are reached by posting a form, never by search. Blog posts name
  // risav.dev as their canonical address, so only the /blog list belongs in the sitemap.
  integrations: [
    sitemap({ filter: (page) => !page.includes('/thanks-') && !page.includes('/blog/') }),
  ],
  // Markdown is used by the blog alone.
  markdown: {
    processor: satteri({ features: { math: true }, mdastPlugins: [mathml] }),
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
