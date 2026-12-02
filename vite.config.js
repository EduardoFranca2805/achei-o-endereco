import { defineConfig } from 'vite';

// O index.html mora em src/, como pede a prova. O build vai para dist/, que é a pasta que o Capacitor usa.
export default defineConfig({
  root: 'src',
  build: { outDir: '../dist', emptyOutDir: true },
  server: { host: true }
});
