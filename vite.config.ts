import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/documents': {
        target: 'https://accepts-traditions-equity-knowledge.trycloudflare.com',
        changeOrigin: true,
      },
      '/rag': {
        target: 'https://accepts-traditions-equity-knowledge.trycloudflare.com',
        changeOrigin: true,
      },
    },
  },
})
