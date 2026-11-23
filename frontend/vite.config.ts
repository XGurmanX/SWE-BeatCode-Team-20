import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs'

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const isDev = command === "serve"
  const https = isDev ? { 
    key: fs.readFileSync('certs/RootCA-key.pem'),
    cert: fs.readFileSync('certs/RootCA.pem')
  } : {}
  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      https,
      proxy: {
        '/api': {
          target: 'http://gateway',
          changeOrigin: true,
        },
      },
    },
  }
})
