import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Semua aset dibundel ke dist/ (tanpa CDN): server melayani folder ini.
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist', emptyOutDir: true, assetsInlineLimit: 0 },
  server: { fs: { allow: ['..'] } },
});
