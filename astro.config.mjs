// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// Dominio definitivo: variabile SITE_URL su Vercel (https://www.intreccidessenze.com).
// Finché non è impostata si usa l'URL di produzione di Vercel o localhost.
const site =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:4321');

export default defineConfig({
  site,
  output: 'static',
  adapter: vercel(),
  build: { format: 'directory' },
  prefetch: { defaultStrategy: 'hover' },
  compressHTML: true,
});
