import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import app from './src/index.tsx'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// 정적 파일 서빙
app.use('/static/*', serveStatic({
  root: join(__dirname, 'public'),
  rewriteRequestPath: (path) => path.replace(/^\/static/, '/static')
}))

const port = 5200
console.log(`Server is running on port ${port}`)

serve({
  fetch: app.fetch,
  port
})

