import { defineConfig } from 'vite'

// No framework plugin on purpose: Vite transforms .jsx files with its built-in
// JSX support, which is enough for this prototype. The React plugin mainly adds
// Fast Refresh and is not required for the app to run.
export default defineConfig(({ command }) => ({
  // GitHub Pages serves the site from a repository subpath, so production
  // builds use relative asset URLs. The dev server still lives at '/'.
  base: command === 'build' ? './' : '/',
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    pool: 'threads',
  },
}))
