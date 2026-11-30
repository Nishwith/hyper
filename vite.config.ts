import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { createEnquiryHandler } from './server/handler.ts'

const demo = createEnquiryHandler({})

function localEnquiry(): Plugin {
  const middleware = async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (!req.url || req.url.split('?')[0] !== '/api/enquiry') return next()
    // Netlify Dev owns the API on its public proxy. The standalone Vite server uses the same handler in demo mode.
    try {
      const origin = 'http://' + (req.headers.host || '127.0.0.1')
      const request = new Request(origin + req.url, {
        method: req.method,
        headers: req.headers as Record<string, string>,
        body: req.method === 'POST' ? req as unknown as ReadableStream : undefined,
        ...(req.method === 'POST' ? { duplex: 'half' } : {}),
      })
      const response = await demo(request)
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(await response.text())
    } catch {
      res.writeHead(500, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ message: 'Demo server unavailable.' }))
    }
  }

  return { name: 'local-enquiry', configureServer(server) { server.middlewares.use(middleware) }, configurePreviewServer(server) { server.middlewares.use(middleware) } }
}

export default defineConfig({
  plugins: [react(), localEnquiry()],
  build: { rollupOptions: { input: { home: resolve('index.html'), enquire: resolve('enquire/index.html') } } },
})
