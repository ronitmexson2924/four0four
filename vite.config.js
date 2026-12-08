import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Two pages: the landing page and the theme page
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        themes: fileURLToPath(new URL('./themes.html', import.meta.url))
      }
    }
  }
});
