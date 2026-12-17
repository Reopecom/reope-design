// Component tests for @reopecom/design/preact and /revit: jsdom, Preact JSX. Run with `npm run test:web` or `npx vitest run`.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  test: {
    environment: 'jsdom',
    include: ['packages/web/test/**/*.test.{ts,tsx}'],
    setupFiles: ['packages/web/test/setup.ts'],
    // Inlined so vi.resetModules gives each test a fresh WebViewCore dispatcher, as a page load does.
    server: { deps: { inline: ['@reopecom/web-view-core'] } },
  },
});
