import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api/worldbank': {
        target: 'https://api.worldbank.org',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/worldbank/, ''),
      },
    },
  },
});
