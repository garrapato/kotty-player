import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { fileURLToPath } from 'node:url';

// Builds one self-contained ES module at the site root, next to index.html.
// The site stays static: the server only serves the generated file.
export default defineConfig({
  plugins: [svelte({ compilerOptions: { css: 'injected' } })],
  build: {
    outDir: fileURLToPath(new URL('..', import.meta.url)),
    emptyOutDir: false,
    copyPublicDir: false,
    minify: false,
    target: 'es2022',
    lib: {
      entry: fileURLToPath(new URL('src/main.js', import.meta.url)),
      formats: ['es'],
      fileName: () => 'kotty-player.js',
    },
  },
});
