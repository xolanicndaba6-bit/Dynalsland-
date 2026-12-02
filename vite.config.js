import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: resolve(projectRoot, 'index.html'),
        lockscreen: resolve(projectRoot, 'lockscreen.html'),
        customize: resolve(projectRoot, 'customize.html'),
        modules: resolve(projectRoot, 'modules.html'),
      },
    },
  },
});
