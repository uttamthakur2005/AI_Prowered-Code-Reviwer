import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/ai': {
        target: process.env.BACKEND_URL || 'https://ai-prowered-code-reviwer-backend.onrender.com',
        changeOrigin: true,
      },
    },
  },
})
