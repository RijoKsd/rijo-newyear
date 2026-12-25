import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2020', // older phones too
    cssTarget: ['chrome87', 'safari14', 'firefox78'],
    chunkSizeWarningLimit: 800, // Three.js is one big file
    rolldownOptions: {
      input: { main: 'index.html', count: 'count-2e69027f12.html' },
    },
  },
});
