// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// Dominio ufficiale del sito (si può cambiare con la variabile SITE_URL su Vercel).
const site = process.env.SITE_URL || 'https://www.intreccidessenze.com';

export default defineConfig({
  site,
  output: 'static',
  adapter: vercel(),
  build: { format: 'directory' },
  prefetch: { defaultStrategy: 'hover' },
  compressHTML: true,
});
