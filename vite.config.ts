import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build`        -> normal build (dist/)
// `npm run build:single` -> one self-contained index.html (for sharing a demo)
// In development, `/api` is proxied to the Django backend, so the app can use the
// relative base URL `/api/v1` without any CORS setup on the backend.
const BACKEND_URL = 'http://127.0.0.1:8000';

export default defineConfig(({ mode }) => ({
  plugins: mode === 'single' ? [react(), viteSingleFile()] : [react()],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
  server: {
    proxy: {
      '/api': { target: BACKEND_URL, changeOrigin: true },
    },
  },
  preview: {
    proxy: {
      '/api': { target: BACKEND_URL, changeOrigin: true },
    },
  },
}));
