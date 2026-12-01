import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs'

export default defineConfig(({ command }) => {
  const isDev = command === 'serve'

  const keyPath = 'certs/localhost-key.pem'
  const certPath = 'certs/localhost.pem'

  const hasCerts =
    fs.existsSync(keyPath) &&
    fs.existsSync(certPath)

  const https = isDev && hasCerts
    ? {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
      }
    : undefined

  const target =
    process.env.API_PROXY_TARGET || 'http://localhost:8089'

  return {
    plugins: [react(), tailwindcss()],

    server: {
      host: true,
      port: 5173,
      strictPort: true,
      https,

      proxy: {
        '/api': {
          target,
          changeOrigin: true,
        },
        '/dispatcher': {
          target,
          changeOrigin: true,
        },
      },
    },
  }
})