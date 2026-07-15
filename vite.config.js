import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        mehendi: resolve(import.meta.dirname, 'mehendi/index.html'),
        nikkah: resolve(import.meta.dirname, 'nikkah/index.html'),
        reception: resolve(import.meta.dirname, 'reception/index.html')
      }
    }
  }
});
