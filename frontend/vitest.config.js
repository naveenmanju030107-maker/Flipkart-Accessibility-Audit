import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

// Use ESM resolution (import.meta.resolve) so packages with dual CJS/ESM exports
// (such as @testing-library/jest-dom/vitest and @testing-library/user-event)
// resolve to their ESM entrypoints instead of CommonJS files that call require('vitest').
const resolveEsmPackage = (specifier) => fileURLToPath(import.meta.resolve(specifier));
const resolvePackageDir = (packageName) =>
  path.dirname(require.resolve(`${packageName}/package.json`, { paths: [__dirname] }));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^react$/, replacement: resolvePackageDir('react') },
      { find: /^react-dom$/, replacement: resolvePackageDir('react-dom') },
      { find: /^react\/jsx-runtime$/, replacement: resolveEsmPackage('react/jsx-runtime') },
      { find: /^react\/jsx-dev-runtime$/, replacement: resolveEsmPackage('react/jsx-dev-runtime') },
      { find: /^@testing-library\/react$/, replacement: resolveEsmPackage('@testing-library/react') },
      {
        find: /^@testing-library\/jest-dom\/vitest$/,
        replacement: resolveEsmPackage('@testing-library/jest-dom/vitest'),
      },
      { find: /^@testing-library\/jest-dom$/, replacement: resolveEsmPackage('@testing-library/jest-dom') },
      { find: /^@testing-library\/user-event$/, replacement: resolveEsmPackage('@testing-library/user-event') },
      { find: /^axe-core$/, replacement: resolveEsmPackage('axe-core') },
    ],
  },
  server: {
    fs: {
      allow: [path.resolve(__dirname, '..')],
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    testTimeout: 15000,
    setupFiles: [path.resolve(__dirname, '../tests/frontend/setup.js')],
    include: ['../tests/frontend/**/*.test.{js,jsx}'],
    css: false,
  },
});
