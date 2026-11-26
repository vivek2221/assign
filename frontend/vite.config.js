import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Output the production build directly into the backend's public directory
    outDir: '../backend/public',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    // Keep the dev-server proxy so `npm run dev` still works without a running backend
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
