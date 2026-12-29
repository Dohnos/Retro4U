import { defineConfig } from 'astro/config';

// GitHub Pages serves the site from a sub-path; the deploy workflow sets both values.
// For retro4u.eu set SITE_URL=https://retro4u.eu and leave BASE_PATH empty.
export default defineConfig({
  site: process.env.SITE_URL || 'https://retro4u.eu',
  base: process.env.BASE_PATH || '/',
  output: 'static',
  trailingSlash: 'always',
  // The background removal worker brings its own WebAssembly file
  vite: { worker: { format: 'es' }, optimizeDeps: { exclude: ['onnxruntime-web'] } },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
