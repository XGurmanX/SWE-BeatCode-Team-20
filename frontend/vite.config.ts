
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs'

export default defineConfig(({ command }) => {
  const isDev = command === 'serve'

  const hasCerts =
    fs.existsSync('certs/RootCA-key.pem') &&
    fs.existsSync('certs/RootCA.pem')

  const https = isDev && hasCerts
    ? {
        key: fs.readFileSync('certs/RootCA-key.pem'),
        cert: fs.readFileSync('certs/RootCA.pem')
      }
    : undefined

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      allowedHosts: [
        'dev-beatcode.gurmanpannu.dev',
        'beatcode.gurmanpannu.dev',
      ],
      https,
      proxy: {
        '/api': {
          target: process.env.API_PROXY_TARGET || 'http://localhost:80',
          changeOrigin: true,
        },
        '/dispatcher': {
          target: process.env.API_PROXY_TARGET || 'http://localhost:80',
          changeOrigin: true,
        },
      },
    },
  }
})
