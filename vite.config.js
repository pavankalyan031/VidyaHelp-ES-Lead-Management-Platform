import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      external: ['core-js/modules/web.dom-collections.iterator.js'],
    },
  },
  optimizeDeps: {
    exclude: ['core-js/modules/web.dom-collections.iterator.js'],
  },
})