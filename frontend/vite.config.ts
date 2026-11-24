import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    allowedHosts: [
      'dev-beatcode.gurmanpannu.dev',
      'dev-beatcode.homelab',
    ],
    proxy: {
      '/api': {
        target: 'http://gateway:80',
        changeOrigin: true,
      },
    },
  },
})