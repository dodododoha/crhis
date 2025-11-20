import build from '@hono/vite-build/cloudflare-pages'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    build()
  ],
  server: {
    port: 5202,
    fs: {
      allow: ['..']
    },
    hmr: {
      overlay: false
    }
  },
  publicDir: 'public',
  build: {
    copyPublicDir: true
  }
})
