import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: {
    port: 5173,
    // During development, forward /api calls to the Express server
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
