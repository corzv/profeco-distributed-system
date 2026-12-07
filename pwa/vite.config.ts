import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The browser always talks to the same origin. The gateway owns API routing.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8000',
      '/notificaciones': 'http://localhost:8000',
    },
  },
  preview: { port: 4173 },
});
