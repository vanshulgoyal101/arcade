import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { AVATAR_ORDER, avatarName } from './src/avatars';

export default defineConfig({
  plugins: [{
    name: 'avatar-analytics-catalog',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'assets/avatars.json',
        source: JSON.stringify([{ id: 0, name: 'Initial' }, ...AVATAR_ORDER.map(id => ({ id, name: avatarName(id) }))]),
      });
    },
  }],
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
