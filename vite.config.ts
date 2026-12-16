import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// In cloud previews, pass the exact preview hostname through
// __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS (Vite's built-in per-process setting).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
});
