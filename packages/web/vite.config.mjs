// Builds dist/previews.js: one classic script (no modules, so pages work opened from disk) with Preact, the
// components and the preview pages in packages/web/previews/. Run by `npm run build`.
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  logLevel: 'warn',
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    minify: false,
    lib: { entry: 'previews/main.tsx', formats: ['iife'], name: 'ReopePreviews', fileName: () => 'previews.js' },
  },
});
