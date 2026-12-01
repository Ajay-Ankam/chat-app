import { config } from './config.js'
import { createChatServer } from './createChatServer.js'

const { httpServer, io } = createChatServer(config)

httpServer.listen(config.port, () => {
  console.log(`Chat server listening on http://localhost:${config.port}`)
  console.log(`Allowed client origins: ${config.clientOrigins.join(', ')}`)
})

const shutdown = (signal) => {
  console.log(`${signal} received, shutting down…`)
  // Closes all socket connections and the underlying HTTP server.
  io.close(() => process.exit(0))
  setTimeout(() => process.exit(1), 5000).unref()
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
