import { createServer } from 'node:http'
import express from 'express'
import { Server } from 'socket.io'
import { registerChatHandlers } from './chatHandlers.js'
import { createMessageStore } from './messageStore.js'

/**
 * Builds the Express app, HTTP server and Socket.IO server without listening,
 * so tests can start it on a random port.
 */
export function createChatServer({
  clientOrigins = ['http://localhost:5173'],
  historyLimit = 200,
  ...handlerOptions
} = {}) {
  const app = express()
  app.disable('x-powered-by')

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', uptime: Math.round(process.uptime()) })
  })

  const httpServer = createServer(app)
  const io = new Server(httpServer, {
    cors: { origin: clientOrigins },
    // Chat payloads are tiny — reject anything unreasonably large.
    maxHttpBufferSize: 16 * 1024,
  })

  const store = createMessageStore({ limit: historyLimit })
  registerChatHandlers(io, { store, ...handlerOptions })

  return { app, httpServer, io, store }
}
