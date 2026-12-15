import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  // Absolute so the page also works when served at the root of mafia.vanshul.com.
  base: '/mafia/',
  // The dev entry / build template is template.html so the built document can be
  // promoted to <game>/index.html (served at the clean /<game>/ URL).
  build: {
    rollupOptions: {
      input: fileURLToPath(new URL('template.html', import.meta.url)),
    },
  },
});
