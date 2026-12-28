// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://pythagorasequationsolver.com',
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'always',
  },
  adapter: vercel(),
  integrations: [
    react(),
    mdx(),
    sitemap({
      // Locale blog posts are verbatim English duplicates (301 to English via
      // vercel.json) and locale legal pages are noindex boilerplate: keep both
      // out of the sitemap so crawl budget goes to real pages.
      filter: (page) => {
        const path = new URL(page).pathname;
        const localeBlog = /^\/(hi|es|ru|fr|de|it|pt|bn|ja|ko|ms|pl|id|ar|bg|tr|sv)\/blog\//.test(path);
        const localeLegal = /^\/(hi|es|ru|fr|de|it|pt|bn|ja|ko|ms|pl|id|ar|bg|tr|sv)\/(about-us|contact-us|privacy|terms|sitemap)\/$/.test(path);
        return !localeBlog && !localeLegal;
      },
      serialize: (item) => {
        const path = new URL(item.url).pathname;
        const englishOnly =
          path.startsWith('/blog/') ||
          ['/tools/', '/guides/', '/calculators/', '/about-us/', '/contact-us/', '/privacy/', '/terms/', '/sitemap/', '/30-60-90-triangle-calculator/', '/45-45-90-triangle-calculator/', '/hypotenuse-calculator/'].includes(path);
        if (englishOnly) {
          item.links = [
            { url: item.url, lang: 'en' },
            { url: item.url, lang: 'x-default' },
          ];
        }
        // Per-page lastmod: structural/content edits landed 2026-12-28 on the
        // homepage, hubs, blog and English spokes; untouched pages keep the
        // 2026-11-10 launch date. No uniform build timestamp.
        const edited20261228 =
          path === '/' ||
          path.startsWith('/blog/') ||
          ['/tools/', '/guides/', '/calculators/', '/30-60-90-triangle-calculator/', '/45-45-90-triangle-calculator/', '/hypotenuse-calculator/'].includes(path) ||
          /^\/(tools|guides|calculators)\/[^/]+\/$/.test(path);
        item.lastmod = edited20261228 ? '2026-12-28' : '2026-11-10';
        return item;
      },
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          hi: 'hi',
          es: 'es',
          ru: 'ru',
          fr: 'fr',
          de: 'de',
          it: 'it',
          pt: 'pt',
          bn: 'bn',
          ja: 'ja',
          ko: 'ko',
          ms: 'ms',
          pl: 'pl',
          id: 'id',
          ar: 'ar',
          bg: 'bg',
          tr: 'tr',
          sv: 'sv',
        },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
