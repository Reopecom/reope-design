// Component tests for @reopecom/design/preact: jsdom, Preact JSX. Run with `npm run test:web` or `npx vitest run`.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  test: {
    environment: 'jsdom',
    include: ['packages/web/test/**/*.test.tsx'],
    setupFiles: ['packages/web/test/setup.ts'],
  },
});
