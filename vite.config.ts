import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', 'zustand'],
          motion: ['motion'],
          utils: ['date-fns', 'diff', 'papaparse', 'dompurify', 'zod', 'idb'],
          format: ['js-beautify', 'qrcode'],
        },
      },
    },
  },
  test: {
    environment: 'node',
    globals: true,
  },
});
