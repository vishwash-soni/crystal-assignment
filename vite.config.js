import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import handler from './api/ai.js'

// Serves /api/ai during `npm run dev`; Vercel serves it in production.
const localApi = {
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use('/api/ai', (req, res) => {
      let raw = ''
      req.on('data', (c) => (raw += c))
      req.on('end', () => {
        req.body = raw
        res.status = (code) => ((res.statusCode = code), res)
        res.json = (data) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)) }
        handler(req, res)
      })
    })
  },
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), 'GROQ_'))
  return { plugins: [react(), localApi] }
})
